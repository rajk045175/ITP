import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'fs';
import path from 'path';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import alumniRoutes from './routes/alumniRoutes.js';
import skillGapRoutes from './routes/skillGapRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import superAdminRoutes from './routes/superAdminRoutes.js';
import consoleManagerRoutes from './routes/consoleManagerRoutes.js';
import featureRoutes from './routes/featureRoutes.js';
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: env.corsOrigin ? env.corsOrigin.split(',').map((s) => s.trim()) : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (!fs.existsSync(env.uploadsDir)) {
    fs.mkdirSync(env.uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(env.uploadsDir));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'ITP (Integrated Training Platform) API Server',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/alumni', alumniRoutes);
  app.use('/api/skill-gap', skillGapRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/super-admin', superAdminRoutes);
  app.use('/api/console', consoleManagerRoutes);
  app.use('/api/features', featureRoutes);

  // Serve built Vite frontend in production if dist/ exists
  const distDir = path.resolve(env.serverRoot, '../dist');
  if (env.nodeEnv === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}
