import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import * as authController from '../controllers/auth.js';

const router = express.Router();

router.post('/signup', authController.signup);
router.post('/login', authController.login);

export default router;
