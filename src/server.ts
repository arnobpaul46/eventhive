import app from "./app";
import { getPort } from "./config/env";
import { pool } from "./config/db";

async function startServer(): Promise<void> {
  const port = getPort();
  await pool.query("SELECT 1");

  app.listen(port, () => {
    console.log(`EventHive server listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to initialize EventHive server", error);
  process.exitCode = 1;
});
