import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import * as productController from '../controllers/products.js';

const router = express.Router();

router.get('/', authenticateToken, productController.getProducts);
router.post('/', authenticateToken, productController.createProduct);
router.put('/:id', authenticateToken, productController.updateProduct);
router.delete('/:id', authenticateToken, productController.deleteProduct);

export default router;
