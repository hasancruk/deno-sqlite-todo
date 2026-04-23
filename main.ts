import { Hono } from "hono";
import { DatabaseSync } from "node:sqlite";

import { registerRoutes } from "./routes.tsx";

let db: DatabaseSync;

function initDatabase() {
  db = new DatabaseSync("todo.db");

  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      completed BOOLEAN NOT NULL CHECK (completed in (0, 1))
    );
  `);
}

const app = new Hono();
initDatabase();

registerRoutes(app, db);

Deno.serve({ port: 3838 }, app.fetch);

// To handle closing the DB connection when you end the server process with CTRL+C or similar
function processExitHandler() {
  console.log("Process exiting. Closing database connection...");
  db.close();
  Deno.exit(0);
}

Deno.addSignalListener("SIGTERM", processExitHandler);
Deno.addSignalListener("SIGINT", processExitHandler);
