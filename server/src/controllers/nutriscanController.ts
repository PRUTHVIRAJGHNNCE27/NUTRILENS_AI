import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readDb, writeDb } from '../config/db';
import { compareScansSchema, confirmScanSchema } from '../validators/schemas';
import { calculateNutritionScore } from '../services/nutritionScoreService';
import { simulateFoodLabelExtraction } from '../services/mockAiService';

export function listScans(req: AuthRequest, res: Response): void {
  const db = readDb();
  const scans = db.scans
    .filter((s) => s.userId === req.userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ success: true, data: scans });
}

export function createScan(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'Food-label image file is required.' });
      return;
    }

    const db = readDb();
    const profile = db.profiles.find((p) => p.userId === req.userId);
    const { extracted, confidence, warnings } = simulateFoodLabelExtraction(
      req.file.originalname
    );
    const scoreBreakdown = calculateNutritionScore(extracted, profile?.allergies || []);

    const now = new Date().toISOString();
    const scan = {
      id: `scan_${Date.now()}`,
      userId: req.userId!,
      fileName: req.file.originalname,
      imageUrl: `/uploads/${req.file.filename}`,
      extracted,
      confidence,
      warnings,
      confirmed: false,
      scoreBreakdown,
      createdAt: now,
      updatedAt: now,
    };

    db.scans.push(scan);
    writeDb(db);

    res.status(201).json({
      success: true,
      message: 'Food label scanned. Please review and confirm extracted values.',
      data: scan,
    });
  } catch (err) {
    next(err);
  }
}

export function getScanById(req: AuthRequest, res: Response): void {
  const db = readDb();
  const scan = db.scans.find(
    (s) => s.id === req.params.id && s.userId === req.userId
  );
  if (!scan) {
    res.status(404).json({ success: false, message: 'Scan record not found.' });
    return;
  }
  res.json({ success: true, data: scan });
}

export function confirmScan(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const parsed = confirmScanSchema.parse(req.body);
    const db = readDb();
    const scan = db.scans.find(
      (s) => s.id === req.params.id && s.userId === req.userId
    );
    if (!scan) {
      res.status(404).json({ success: false, message: 'Scan record not found.' });
      return;
    }

    const profile = db.profiles.find((p) => p.userId === req.userId);
    scan.extracted = parsed;
    scan.confirmed = true;
    scan.scoreBreakdown = calculateNutritionScore(parsed, profile?.allergies || []);
    scan.updatedAt = new Date().toISOString();

    writeDb(db);
    res.json({
      success: true,
      message: 'Nutrition values confirmed and score recalculated.',
      data: scan,
    });
  } catch (err) {
    next(err);
  }
}

export function compareScans(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const parsed = compareScansSchema.parse(req.body);
    const db = readDb();
    const selected = db.scans.filter(
      (s) => parsed.scanIds.includes(s.id) && s.userId === req.userId
    );

    if (selected.length < 2) {
      res.status(400).json({
        success: false,
        message: 'At least two valid scans owned by your account are required.',
      });
      return;
    }

    const sorted = [...selected].sort(
      (a, b) => b.scoreBreakdown.score - a.scoreBreakdown.score
    );

    res.json({
      success: true,
      data: {
        winnerId: sorted[0].id,
        winnerName: sorted[0].extracted.productName,
        products: sorted,
      },
    });
  } catch (err) {
    next(err);
  }
}
