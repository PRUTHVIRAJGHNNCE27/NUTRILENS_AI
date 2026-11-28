import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readDb, writeDb } from '../config/db';
import { confirmReportSchema } from '../validators/schemas';
import { simulateLabReportExtraction } from '../services/mockAiService';

export function listReports(req: AuthRequest, res: Response): void {
  const db = readDb();
  const reports = db.reports
    .filter((r) => r.userId === req.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ success: true, data: reports });
}

export function uploadReport(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'PDF or image report file is required.' });
      return;
    }

    const db = readDb();
    const simulated = simulateLabReportExtraction(req.file.originalname);
    const now = new Date().toISOString();

    const report = {
      id: `rep_${Date.now()}`,
      userId: req.userId!,
      title: simulated.title,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      reportDate: simulated.reportDate,
      confirmed: false,
      warnings: simulated.warnings,
      markers: simulated.markers,
      createdAt: now,
      updatedAt: now,
    };

    db.reports.push(report);
    writeDb(db);

    res.status(201).json({
      success: true,
      message: 'Laboratory report processed. Please review and confirm markers.',
      data: report,
    });
  } catch (err) {
    next(err);
  }
}

export function getReportById(req: AuthRequest, res: Response): void {
  const db = readDb();
  const report = db.reports.find(
    (r) => r.id === req.params.id && r.userId === req.userId
  );
  if (!report) {
    res.status(404).json({ success: false, message: 'Laboratory report not found.' });
    return;
  }
  res.json({ success: true, data: report });
}

export function confirmReport(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const parsed = confirmReportSchema.parse(req.body);
    const db = readDb();
    const report = db.reports.find(
      (r) => r.id === req.params.id && r.userId === req.userId
    );
    if (!report) {
      res.status(404).json({ success: false, message: 'Laboratory report not found.' });
      return;
    }

    report.title = parsed.title;
    report.reportDate = parsed.reportDate;
    report.markers = parsed.markers;
    report.confirmed = true;
    report.updatedAt = new Date().toISOString();

    writeDb(db);
    res.json({
      success: true,
      message: 'Laboratory report markers confirmed.',
      data: report,
    });
  } catch (err) {
    next(err);
  }
}
