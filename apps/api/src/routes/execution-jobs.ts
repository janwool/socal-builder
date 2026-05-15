import { FastifyInstance } from "fastify";
import { OperationsRepository } from "../repository.js";

export async function registerExecutionJobRoutes(
  app: FastifyInstance,
  repository: OperationsRepository
) {
  app.get("/execution-jobs", async () => repository.listExecutionJobs());

  app.patch("/execution-jobs/:id", async (request, reply) => {
    const params = request.params as { id: string };
    const record = await repository.updateExecutionJob(
      params.id,
      request.body as Record<string, unknown>
    );
    if (!record) {
      return reply.code(404).send({ error: "execution job not found" });
    }
    return record;
  });
}
