import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/validate';
import { analyticsRouter } from './routes/analytics';
import { donorsRouter } from './routes/donors';
import { emergenciesRouter } from './routes/emergencies';
import { inventoryRouter } from './routes/inventory';
import { organsRouter } from './routes/organs';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'LIFE_LINK API', timestamp: new Date().toISOString() });
});

app.use('/api/inventory', inventoryRouter);
app.use('/api/emergencies', emergenciesRouter);
app.use('/api/donors', donorsRouter);
app.use('/api/organs', organsRouter);
app.use('/api/analytics', analyticsRouter);

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`LIFE_LINK API running on http://localhost:${PORT}`);
  });
}

export { app };
