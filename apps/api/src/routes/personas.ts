import { FastifyInstance } from "fastify";
import { OperationsRepository } from "../repository.js";

export async function registerPersonaRoutes(
  app: FastifyInstance,
  repository: OperationsRepository
) {
  app.get("/personas", async () => repository.listPersonas());

  app.post("/personas", async (request, reply) => {
    const record = await repository.createPersona(request.body as Record<string, unknown>);
    return reply.code(201).send(record);
  });
}
