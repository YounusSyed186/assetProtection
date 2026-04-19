import { Router } from 'express';
import { getAlerts, getDMCA, simulatePiracy } from '../controllers/alert.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAlerts);
router.post('/simulate', simulatePiracy);
router.get('/:id/dmca', getDMCA);

export default router;
