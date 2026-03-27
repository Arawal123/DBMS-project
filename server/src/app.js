import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import submitterRoutes from './routes/submitterRoutes.js';
import claimRoutes from './routes/claimRoutes.js';
import sourceRoutes from './routes/sourceRoutes.js';
import evidenceRoutes from './routes/evidenceRoutes.js';
import evidenceSnippetRoutes from './routes/evidenceSnippetRoutes.js';
import reviewRoundRoutes from './routes/reviewRoundRoutes.js';
import reviewVoteRoutes from './routes/reviewVoteRoutes.js';
import finalVerdictRoutes from './routes/finalVerdictRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import metaRoutes from './routes/metaRoutes.js';
import sqlRoutes from './routes/sqlRoutes.js';

const app = express();

const allowedOrigins = String(process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ClaimLens DBMS server is running.',
  });
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/submitters', submitterRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/sources', sourceRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/evidence-snippets', evidenceSnippetRoutes);
app.use('/api/review-rounds', reviewRoundRoutes);
app.use('/api/review-votes', reviewVoteRoutes);
app.use('/api/final-verdicts', finalVerdictRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/meta', metaRoutes);
app.use('/api/sql', sqlRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
