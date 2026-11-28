import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readDb } from '../config/db';
import { recommendationRequestSchema } from '../validators/schemas';
import { generateDeterministicRecommendations } from '../services/recommendationService';

export function generateRecommendations(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    const parsed = recommendationRequestSchema.parse(req.body || {});
    const db = readDb();
    const profile = db.profiles.find((p) => p.userId === req.userId) || null;

    const items = generateDeterministicRecommendations(
      profile,
      parsed.dietaryFilter,
      parsed.goalFilter
    );

    res.json({
      success: true,
      data: {
        appliedAllergies: profile?.allergies || [],
        appliedPreferences: parsed.dietaryFilter
          ? [parsed.dietaryFilter]
          : profile?.dietaryPreferences || ['balanced'],
        items,
      },
    });
  } catch (err) {
    next(err);
  }
}
