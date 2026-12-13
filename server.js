import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, SNACKS, COUNTS } from './data/snacks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.static(PUBLIC_DIR));

  app.get('/healthz', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/get', (req, res) => {
    const requestedCategory = typeof req.query.category === 'string'
      ? req.query.category.trim()
      : '';

    if (requestedCategory && !CATEGORIES.includes(requestedCategory)) {
      return res.status(400).json({
        error: `Unknown category "${requestedCategory}". Expected one of: ${CATEGORIES.join(', ')}.`
      });
    }

    const filtered = !requestedCategory || requestedCategory === 'All'
      ? SNACKS
      : SNACKS.filter((item) => item.category === requestedCategory);

    // Return fresh shallow copies so no consumer can mutate source records
    res.set('Cache-Control', 'no-store');
    return res.json({
      categories: [...CATEGORIES],
      counts: { ...COUNTS },
      activeCategory: requestedCategory || 'All',
      items: filtered.map((item) => ({ ...item }))
    });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(port, () => {
    console.log(`Snack Quest running at http://localhost:${port}`);
  });
}
