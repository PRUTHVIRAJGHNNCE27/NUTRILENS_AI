import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readDb } from '../config/db';

export function getTrackingTrends(req: AuthRequest, res: Response): void {
  const db = readDb();

  const entries = db.tracking
    .filter((t) => t.userId === req.userId)
    .sort((a, b) => a.date.localeCompare(b.date));

  const scans = db.scans
    .filter((s) => s.userId === req.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const reports = db.reports
    .filter((r) => r.userId === req.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  res.json({
    success: true,
    data: {
      weightAndBmiHistory: entries,
      recentScans: scans,
      recentReports: reports,
    },
  });
}
