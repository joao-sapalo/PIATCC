import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';

// Rotas
import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ──────────────────────────────────────
// Segurança
// ──────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Rate limiting global
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,
  message: { success: false, message: 'Demasiadas requisições. Tente novamente mais tarde.' },
});
app.use(limiter);

// Rate limiting específico para auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Demasiadas tentativas de login. Tente novamente mais tarde.' },
});

// ──────────────────────────────────────
// Middlewares gerais
// ──────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ──────────────────────────────────────
// Rotas
// ──────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API funcionando!', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Rota 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Rota não encontrada.' });
});

// Erro global
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ success: false, message: 'Erro interno do servidor.' });
});

// ──────────────────────────────────────
// Iniciar servidor
// ──────────────────────────────────────
const start = async () => {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`\n🚀 Servidor a correr em http://localhost:${PORT}`);
    console.log(`📋 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log(`\nEndpoints disponíveis:`);
    console.log(`  GET  /api/health`);
    console.log(`  POST /api/auth/register`);
    console.log(`  POST /api/auth/login`);
    console.log(`  POST /api/auth/refresh`);
    console.log(`  POST /api/auth/logout`);
    console.log(`  GET  /api/auth/me`);
    console.log(`  GET  /api/users          (admin)`);
    console.log(`  GET  /api/users/:id`);
    console.log(`  PUT  /api/users/:id`);
    console.log(`  DEL  /api/users/:id      (admin)`);
    console.log(`  GET  /api/dashboard/stats`);
    console.log(`  GET  /api/dashboard/recent-activity`);
    console.log(`  GET  /api/dashboard/users-chart\n`);
  });
};

start();
