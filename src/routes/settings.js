import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import * as settingsController from '../controllers/settings.js';

const router = express.Router();

router.get('/', authenticateToken, settingsController.getSettings);
router.put('/', authenticateToken, settingsController.updateSettings);

export default router;
