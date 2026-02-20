import app from "./app";
import { config, logger, connectDatabase, disconnectDatabase } from "./config";

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const server = app.listen(config.port, () => {
    logger.info(`${config.serviceName} running on port ${config.port}`, {
      env: config.env,
      port: config.port,
    });
    logger.info(
      `API docs available at http://localhost:${config.port}/api/docs`,
    );
  });

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received. Starting graceful shutdown...`);
    server.close(async () => {
      await disconnectDatabase();
      logger.info("Server shut down gracefully");
      process.exit(0);
    });

    setTimeout(() => {
      logger.error("Forced shutdown after timeout");
      process.exit(1);
    }, 10000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled Rejection", { reason });
  });

  process.on("uncaughtException", (error) => {
    logger.error("Uncaught Exception", { error });
    process.exit(1);
  });
}

bootstrap().catch((error) => {
  logger.error("Failed to start server", { error });
  process.exit(1);
});
