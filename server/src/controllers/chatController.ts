import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { readDb, writeDb } from '../config/db';
import { chatSchema } from '../validators/schemas';
import { generateGroundedChatReply } from '../services/mockAiService';

export function getChatHistory(req: AuthRequest, res: Response): void {
  const db = readDb();
  const session = db.chats.find((c) => c.userId === req.userId);
  res.json({
    success: true,
    data: session ? session.messages : [],
  });
}

export function sendChatMessage(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const parsed = chatSchema.parse(req.body);
    const db = readDb();
    const profile = db.profiles.find((p) => p.userId === req.userId);

    const userSummary = profile
      ? `BMI ${profile.bmi ?? 'N/A'}, preferences: ${profile.dietaryPreferences.join(', ')}, allergies: ${profile.allergies.join(', ') || 'none'}`
      : 'no profile saved yet';

    let session = db.chats.find((c) => c.userId === req.userId);
    if (!session) {
      session = {
        id: `chat_${Date.now()}`,
        userId: req.userId!,
        messages: [],
        updatedAt: new Date().toISOString(),
      };
      db.chats.push(session);
    }

    const userMsg = {
      id: `msg_${Date.now()}_u`,
      role: 'user' as const,
      content: parsed.message,
      createdAt: new Date().toISOString(),
    };

    const replyData = generateGroundedChatReply(parsed.message, userSummary);
    const assistantMsg = {
      id: `msg_${Date.now()}_a`,
      ...replyData,
      createdAt: new Date().toISOString(),
    };

    session.messages.push(userMsg, assistantMsg);
    session.updatedAt = new Date().toISOString();
    writeDb(db);

    res.json({
      success: true,
      data: {
        userMessage: userMsg,
        assistantMessage: assistantMsg,
      },
    });
  } catch (err) {
    next(err);
  }
}
