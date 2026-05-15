import { FastifyInstance } from "fastify";
import { OperationsRepository } from "../repository.js";

export async function registerPolicyRoutes(
  app: FastifyInstance,
  repository: OperationsRepository
) {
  app.get("/policies", async () => repository.listPolicies());

  app.put("/policies/:id", async (request, reply) => {
    const params = request.params as { id: string };
    const record = await repository.upsertPolicy(
      params.id,
      request.body as Record<string, unknown>
    );
    return reply.code(200).send(record);
  });
}
