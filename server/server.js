import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './models/index.js';
import apiRouter from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for sandbox/docker deployment simplicity
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' })); // Support larger bulk upload sizes

// Main API Routes
app.use('/api', apiRouter);

// Basic health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'healthy', service: 'TrendHive Express API' });
});

// Database Sync and Seeding
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`[Server] Express API server running on port: ${PORT}`);
  });
}).catch(err => {
  console.error('[Server] Critical Database Initialization Error:', err);
});
