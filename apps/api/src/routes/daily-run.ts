import { runDailyAutomationWithPrisma } from "@social-auto/worker";
import { FastifyInstance } from "fastify";

export async function registerDailyRunRoutes(app: FastifyInstance) {
  app.post("/daily-run", async () => runDailyAutomationWithPrisma());
}

