import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import productRoutes from './modules/products/product.routes';
import { registerProductHandlers } from './modules/products/product.events';
import { errorHandler } from './middlewares/error.middleware';

const app: Application = express();

// Global middleware
app.use(express.json());

// Routes
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

registerProductHandlers();
app.use('/api/v1/products', productRoutes);

// Global error handler
app.use(errorHandler);

export default app;
