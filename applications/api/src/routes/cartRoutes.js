import { Router } from 'express';
import {
  getCart,
  addItem,
  updateItem,
  removeItem,
  syncGuestCart,
} from '../controllers/cartController.js';
import { optionalAuthMiddleware, authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthMiddleware, getCart);
router.post('/add', optionalAuthMiddleware, addItem);
router.put('/item/:itemId', optionalAuthMiddleware, updateItem);
router.delete('/item/:itemId', optionalAuthMiddleware, removeItem);
router.post('/sync', authMiddleware, syncGuestCart);

export default router;
