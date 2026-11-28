import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readDb, writeDb } from '../config/db';
import { profileSchema } from '../validators/schemas';
import { calculateBmi } from '../services/bmiService';

export function getProfile(req: AuthRequest, res: Response): void {
  const db = readDb();
  const profile = db.profiles.find((p) => p.userId === req.userId) || null;
  res.json({ success: true, data: profile });
}

export function updateProfile(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const parsed = profileSchema.parse(req.body);
    const db = readDb();
    const { bmi, category } = calculateBmi(parsed.weightKg, parsed.heightCm);

    const now = new Date().toISOString();
    const updated = {
      userId: req.userId!,
      ...parsed,
      bmi,
      bmiCategory: category,
      updatedAt: now,
    };

    const idx = db.profiles.findIndex((p) => p.userId === req.userId);
    if (idx >= 0) {
      db.profiles[idx] = updated;
    } else {
      db.profiles.push(updated);
    }

    // Also log a tracking snapshot for today if weight changed or no entry today
    const today = now.slice(0, 10);
    const existingToday = db.tracking.find(
      (t) => t.userId === req.userId && t.date === today
    );
    if (existingToday) {
      existingToday.weightKg = parsed.weightKg;
      existingToday.bmi = bmi;
      existingToday.bmiCategory = category;
    } else {
      db.tracking.push({
        id: `trk_${Date.now()}`,
        userId: req.userId!,
        date: today,
        weightKg: parsed.weightKg,
        bmi,
        bmiCategory: category,
        notes: 'Profile update',
      });
    }

    writeDb(db);
    res.json({
      success: true,
      message: 'Health profile saved.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
