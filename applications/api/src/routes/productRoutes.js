import { Router } from 'express';
import {
  getProducts,
  getProductBySlug,
  getFeatured,
  getFreshBatch,
} from '../controllers/productController.js';

const router = Router();

router.get('/', getProducts);
router.get('/featured', getFeatured);
router.get('/new-arrivals', getFreshBatch);
router.get('/fresh-batch', getFreshBatch);
router.get('/:slug', getProductBySlug);

export default router;
