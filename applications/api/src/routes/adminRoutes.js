import { Router } from 'express';
import {
  getOverview,
  getAdminProducts,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
  getAdminOrders,
  updateOrderStatus,
  getCartRules,
  updateCartRules,
  getAdminVouchers,
  createVoucher,
  deleteVoucher,
  getCartAnalytics,
} from '../controllers/adminCMSController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { rbacMiddleware } from '../middlewares/rbacMiddleware.js';
import { productUploadMiddleware } from '../middlewares/uploadMiddleware.js';

const router = Router();

// Apply RBAC guard: Admin Only
router.use(authMiddleware, rbacMiddleware(['ADMIN']));

// Overview Analytics
router.get('/overview', getOverview);

// Products CMS (Multer multiple image upload enabled)
router.get('/products', getAdminProducts);
router.post('/products', productUploadMiddleware, createProduct);
router.put('/products/:id', productUploadMiddleware, updateProduct);
router.patch('/products/:id/stock', updateStock);
router.delete('/products/:id', deleteProduct);

// Orders Fulfillment CMS
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', updateOrderStatus);

// Cart Rules & Site Settings CMS
router.get('/cart-rules', getCartRules);
router.put('/cart-rules', updateCartRules);
router.get('/cart-analytics', getCartAnalytics);

// Vouchers & Promos CMS
router.get('/vouchers', getAdminVouchers);
router.post('/vouchers', createVoucher);
router.delete('/vouchers/:id', deleteVoucher);

export default router;
