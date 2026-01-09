// backend/src/server.ts
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/error.middleware';
import { authRouter } from './routes/auth.routes';
import { tasksRouter } from './routes/tasks.routes';
import { branchesRouter } from './routes/branches.routes';
import { escalationsRouter } from './routes/escalations.routes';
import { checklistsRouter } from './routes/checklists.routes';
import { usersRouter } from './routes/users.routes';
import { analyticsRouter } from './routes/analytics.routes';



const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/branches', branchesRouter);
app.use('/api/escalations', escalationsRouter);
app.use('/api/checklists', checklistsRouter);
app.use('/api/users', usersRouter);
app.use('/api/analytics', analyticsRouter);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 TaskSwift API Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}/api`);
});