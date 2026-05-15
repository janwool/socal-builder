import { FastifyInstance } from "fastify";
import { OperationsRepository } from "../repository.js";

export async function registerMatrixRoutes(
  app: FastifyInstance,
  repository: OperationsRepository
) {
  app.get("/matrices", async () => repository.listMatrices());

  app.post("/matrices", async (request, reply) => {
    const record = await repository.createMatrix(request.body as Record<string, unknown>);
    return reply.code(201).send(record);
  });
}
