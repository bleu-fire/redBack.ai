import { Response, NextFunction, Request } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { AppError } from '../../middlewares/error.middleware';
import Product from './product.model';
import { recommendForUser, recommendForSpecies } from './product.service';
import { bus } from './product.events';

const NOTICE = 'Products are suggestions only. They do not replace medical care after a bite.';

class ProductController {
  createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const product = await Product.create(req.body);
      res.status(201).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  };

  getForUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = await recommendForUser(String(req.user!._id), Number(req.query.limit) || 6);
      res.status(200).json({ status: 'success', notice: NOTICE, results: data.length, data });
    } catch (err) {
      next(err);
    }
  };

  getForSpecies = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await recommendForSpecies(req.params.speciesId, Number(req.query.limit) || 4);
      if (!data) throw new AppError('Species not found', 404);
      res.status(200).json({ status: 'success', notice: NOTICE, results: data.length, data });
    } catch (err) {
      next(err);
    }
  };

  click = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) throw new AppError('Product not found', 404);
      bus.emit('product.clicked', { userId: String(req.user!._id), productId: String(product._id) });
      res.status(200).json({ status: 'success', data: { url: product.url } });
    } catch (err) {
      next(err);
    }
  };

  dismiss = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      bus.emit('product.dismissed', { userId: String(req.user!._id), productId: req.params.id });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}

export const productController = new ProductController();
export default productController;
