import { FastifyInstance } from "fastify";
import { OperationsRepository } from "../repository.js";

export async function registerRiskEventRoutes(
  app: FastifyInstance,
  repository: OperationsRepository
) {
  app.get("/risk-events", async () => repository.listRiskEvents());
}
