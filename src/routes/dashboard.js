import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import * as dashboardController from '../controllers/dashboard.js';

const router = express.Router();

router.get('/', authenticateToken, dashboardController.getDashboard);

export default router;
