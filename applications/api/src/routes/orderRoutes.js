import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderByIdOrNumber,
} from '../controllers/orderController.js';
import { optionalAuthMiddleware, authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/', optionalAuthMiddleware, createOrder);
router.get('/my', authMiddleware, getMyOrders);
router.get('/:identifier', optionalAuthMiddleware, getOrderByIdOrNumber);

export default router;
