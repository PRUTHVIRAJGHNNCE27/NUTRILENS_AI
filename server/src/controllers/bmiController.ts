import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readDb, writeDb } from '../config/db';
import { bmiSchema } from '../validators/schemas';
import { calculateBmi } from '../services/bmiService';

export function computeBmi(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const parsed = bmiSchema.parse(req.body);
    const result = calculateBmi(parsed.weightKg, parsed.heightCm);

    if (parsed.recordEntry && req.userId) {
      const db = readDb();
      const today = new Date().toISOString().slice(0, 10);
      db.tracking.push({
        id: `trk_${Date.now()}`,
        userId: req.userId,
        date: today,
        weightKg: parsed.weightKg,
        bmi: result.bmi,
        bmiCategory: result.category,
        notes: parsed.notes || 'BMI Calculator check-in',
      });

      const profile = db.profiles.find((p) => p.userId === req.userId);
      if (profile) {
        profile.weightKg = parsed.weightKg;
        profile.heightCm = parsed.heightCm;
        profile.bmi = result.bmi;
        profile.bmiCategory = result.category;
        profile.updatedAt = new Date().toISOString();
      }
      writeDb(db);
    }

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}
