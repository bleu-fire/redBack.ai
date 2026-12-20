import { Router } from 'express';
import { protect } from '../../middlewares/auth.middleware';
import productController from './product.controller';

const router = Router();

router.get('/species/:speciesId', productController.getForSpecies);
router.get('/recommendations', protect, productController.getForUser);
router.post('/:id/click', protect, productController.click);
router.post('/:id/dismiss', protect, productController.dismiss);
router.post('/', protect, productController.createProduct);

export default router;
