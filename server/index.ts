import { createApp } from "./app.js";

const port = Number(process.env.PORT) || 3001;
const { app, close } = createApp();

const server = app.listen(port, () => {
  console.log(
    `[parikshit-portfolio-api] listening on http://localhost:${port} (${process.env.NODE_ENV || "development"})`
  );
});

function shutdown(signal: string) {
  console.log(`[parikshit-portfolio-api] received ${signal}, shutting down...`);
  server.close(() => {
    close();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
