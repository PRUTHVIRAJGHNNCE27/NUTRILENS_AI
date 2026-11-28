import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { imageUpload, reportUpload } from '../middleware/upload';
import { register, login, getMe } from '../controllers/authController';
import { getProfile, updateProfile } from '../controllers/profileController';
import { computeBmi } from '../controllers/bmiController';
import {
  listScans,
  createScan,
  getScanById,
  confirmScan,
  compareScans,
} from '../controllers/nutriscanController';
import { generateRecommendations } from '../controllers/recommendationController';
import {
  listReports,
  uploadReport,
  getReportById,
  confirmReport,
} from '../controllers/reportController';
import { getChatHistory, sendChatMessage } from '../controllers/chatController';
import { getTrackingTrends } from '../controllers/trackingController';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'nutrilens-backend',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Auth
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', requireAuth, getMe);

// Profile & BMI
router.get('/profile', requireAuth, getProfile);
router.put('/profile', requireAuth, updateProfile);
router.post('/health/bmi', requireAuth, computeBmi);

// NutriScan
router.get('/nutriscan/scans', requireAuth, listScans);
router.post('/nutriscan/scans', requireAuth, imageUpload.single('image'), createScan);
router.get('/nutriscan/scans/:id', requireAuth, getScanById);
router.post('/nutriscan/scans/:id/confirm', requireAuth, confirmScan);
router.post('/nutriscan/compare', requireAuth, compareScans);

// Recommendations
router.post('/recommendations/generate', requireAuth, generateRecommendations);

// Laboratory Reports
router.get('/reports', requireAuth, listReports);
router.post('/reports', requireAuth, reportUpload.single('report'), uploadReport);
router.get('/reports/:id', requireAuth, getReportById);
router.post('/reports/:id/confirm', requireAuth, confirmReport);

// AI Chatbot
router.get('/chat', requireAuth, getChatHistory);
router.post('/chat', requireAuth, sendChatMessage);

// Tracking
router.get('/tracking/trends', requireAuth, getTrackingTrends);

export default router;
