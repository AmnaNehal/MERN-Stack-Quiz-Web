import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pathToFileURL } from 'node:url';
import { connectDB } from './config/db.js';
import userRouter from './routes/userRoutes.js';
import resultRouter from './routes/resultRoutes.js';

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function requireDatabase(req, res, next) {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing');
    await connectDB();
  } catch (error) {
    console.error('API initialization failed:', error.name);
    return res.status(503).json({
      success: false,
      message: 'The service is temporarily unavailable. Please try again shortly.',
    });
  }
  next();
}

app.get('/', (req, res) => res.json({ success: true, message: 'Quiz API is running' }));
app.get('/api/health', requireDatabase, (req, res) => res.json({ success: true }));
app.use('/api/auth', requireDatabase, userRouter);
app.use('/api/results', requireDatabase, resultRouter);

if (!process.env.VERCEL && process.argv[1] &&
    import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`Quiz API listening on port ${port}`));
}

export default app;
