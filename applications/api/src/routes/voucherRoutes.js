import { Router } from 'express';
import { applyVoucher } from '../controllers/voucherController.js';

const router = Router();

router.post('/apply', applyVoucher);

export default router;
