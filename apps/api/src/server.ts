import Fastify from "fastify";
import cors from "@fastify/cors";
import {
  createMemoryRepository,
  createPrismaRepository,
  OperationsRepository
} from "./repository.js";
import { registerAccountRoutes } from "./routes/accounts.js";
import { registerExecutionJobRoutes } from "./routes/execution-jobs.js";
import { registerDailyRunRoutes } from "./routes/daily-run.js";
import { registerMatrixRoutes } from "./routes/matrices.js";
import { registerPersonaRoutes } from "./routes/personas.js";
import { registerPolicyRoutes } from "./routes/policies.js";
import { registerReviewTaskRoutes } from "./routes/review-tasks.js";
import { registerRiskEventRoutes } from "./routes/risk-events.js";

export interface CreateServerOptions {
  repository?: OperationsRepository;
}

export function createServer(options: CreateServerOptions = {}) {
  const app = Fastify({ logger: false });
  const repository = options.repository ?? createPrismaRepository();

  void app.register(cors);
  void app.register(async (instance) => {
    await registerMatrixRoutes(instance, repository);
    await registerPersonaRoutes(instance, repository);
    await registerAccountRoutes(instance, repository);
    await registerPolicyRoutes(instance, repository);
    await registerReviewTaskRoutes(instance, repository);
    await registerExecutionJobRoutes(instance, repository);
    await registerRiskEventRoutes(instance, repository);
    await registerDailyRunRoutes(instance);
  });

  app.get("/health", async () => ({ status: "ok" }));

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createServer();
  const port = Number(process.env.PORT ?? 3001);
  await app.listen({ port, host: "0.0.0.0" });
}
