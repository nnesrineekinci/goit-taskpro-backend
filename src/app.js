import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import router from './routes/index.js';
import { openapi } from './docs/openapi.js';
import { errorHandler, notFoundHandler } from './middlewares/errors.js';

export const createApp = () => {
  const app = express();

  const origins = (process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
  app.use(cors({ origin: origins.length ? origins : true }));
  app.use(express.json());
  if (process.env.NODE_ENV !== 'test') app.use(morgan('tiny'));

  app.get('/', (req, res) => res.json({ name: 'TaskPro API', docs: '/api-docs' }));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
  app.use('/api', router);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};
