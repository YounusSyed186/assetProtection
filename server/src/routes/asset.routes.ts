import { Router } from 'express';
import { uploadAsset, getAssets, getAssetById, viewWatermarkedAsset } from '../controllers/asset.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

router.use(authenticate);

router.post('/upload', upload.single('file'), uploadAsset);
router.get('/', getAssets);
router.get('/:id', getAssetById);
router.get('/:id/view', viewWatermarkedAsset);

export default router;
