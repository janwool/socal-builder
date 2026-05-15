import { FastifyInstance } from "fastify";
import { OperationsRepository } from "../repository.js";

export async function registerReviewTaskRoutes(
  app: FastifyInstance,
  repository: OperationsRepository
) {
  app.get("/review-tasks", async () => repository.listReviewTasks());

  app.patch("/review-tasks/:id", async (request, reply) => {
    const params = request.params as { id: string };
    const record = await repository.updateReviewTask(
      params.id,
      request.body as Record<string, unknown>
    );
    if (!record) {
      return reply.code(404).send({ error: "review task not found" });
    }
    return record;
  });
}
