import app from './app';
import { env } from './config/env';
import { readDb } from './config/db';

// Ensure seed DB exists on startup
readDb();

app.listen(env.port, () => {
  console.log(`NutriLens AI backend running on http://localhost:${env.port}`);
});
