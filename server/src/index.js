import 'dotenv/config';
import app from './app.js';
import { checkDatabaseConnection } from './config/db.js';

const port = Number(process.env.PORT || 4000);

async function startServer() {
  await checkDatabaseConnection();

  app.listen(port, () => {
    console.log(`[server] ClaimLens DBMS API listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('[startup-error]', error.message);
  process.exit(1);
});
