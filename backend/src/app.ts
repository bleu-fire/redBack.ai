import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import productRoutes from './modules/products/product.routes';
import { registerProductHandlers } from './modules/products/product.events';
import { errorHandler } from './middlewares/error.middleware';

const app: Application = express();

// 1. Middlewares global
app.use(express.json());

// 2. Routes
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'redBack.ai API khddama bikhir!',
    timestamp: new Date().toISOString(),
  });
});

// Routes API  Auth
app.use('/api/auth', authRoutes);


registerProductHandlers();
app.use('/api/v1/products', productRoutes);

// 4. Global Error Handler (huwa l-kher ga3)
app.use(errorHandler);

export default app;
