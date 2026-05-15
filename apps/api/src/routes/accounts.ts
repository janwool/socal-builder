import { FastifyInstance } from "fastify";
import { OperationsRepository } from "../repository.js";

export async function registerAccountRoutes(
  app: FastifyInstance,
  repository: OperationsRepository
) {
  app.get("/accounts", async () => repository.listAccounts());

  app.post("/accounts", async (request, reply) => {
    const record = await repository.createAccount(request.body as Record<string, unknown>);
    return reply.code(201).send(record);
  });
}
