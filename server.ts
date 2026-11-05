import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

import { authContext } from './server/middleware/authMiddleware';
import systemRoutes from './server/routes/systemRoutes';
import eventRoutes from './server/routes/eventRoutes';
import attendeeRoutes from './server/routes/attendeeRoutes';
import venueVendorRoutes from './server/routes/venueVendorRoutes';
import taskRoutes from './server/routes/taskRoutes';
import documentRoutes from './server/routes/documentRoutes';
import budgetRoutes from './server/routes/budgetRoutes';
import vehicleRoutes from './server/routes/vehicleRoutes';
import projectRoutes from './server/routes/projectRoutes';
import authRoutes from './server/routes/authRoutes';

const PORT = 3000;

async function startServer() {
  const app = express();

  // Basic security configurations
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json());

  // Mount global authentication context middleware
  app.use(authContext as express.RequestHandler);

  // Mount API routers
  app.use('/api', systemRoutes);
  app.use('/api', authRoutes);
  app.use('/api', projectRoutes);
  app.use('/api', eventRoutes);
  app.use('/api', attendeeRoutes);
  app.use('/api', vehicleRoutes);
  app.use('/api', venueVendorRoutes);
  app.use('/api', taskRoutes);
  app.use('/api', documentRoutes);
  app.use('/api', budgetRoutes);

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
