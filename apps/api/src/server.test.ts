import { describe, expect, it } from "vitest";
import { createMemoryRepository } from "./repository.js";
import { createServer } from "./server.js";

function testServer() {
  return createServer({ repository: createMemoryRepository() });
}

describe("operations API", () => {
  it("creates a matrix", async () => {
    const app = testServer();
    const response = await app.inject({
      method: "POST",
      url: "/matrices",
      payload: {
        name: "AI Builders",
        theme: "AI automation",
        language: "en",
        targetMarkets: ["US"]
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      name: "AI Builders",
      theme: "AI automation"
    });
  });

  it("creates a persona", async () => {
    const app = testServer();
    const response = await app.inject({
      method: "POST",
      url: "/personas",
      payload: {
        matrixId: null,
        name: "Careful Builder",
        roleDescription: "Product operator",
        identityBoundary: "Virtual persona",
        voiceProfile: "Calm",
        interests: ["automation"],
        avoidTopics: [],
        stableOpinions: []
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      name: "Careful Builder"
    });
  });

  it("creates a platform account", async () => {
    const app = testServer();
    const response = await app.inject({
      method: "POST",
      url: "/accounts",
      payload: {
        personaId: "persona-1",
        matrixId: null,
        platform: "reddit",
        handle: "careful_builder"
      }
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      platform: "reddit",
      handle: "careful_builder"
    });
  });

  it("updates an automation policy", async () => {
    const app = testServer();
    const response = await app.inject({
      method: "PUT",
      url: "/policies/policy-1",
      payload: {
        accountId: "acct-1",
        matrixId: null,
        actionSettings: {
          publish_comment: "auto"
        },
        dailyLimits: {
          publish_comment: 10
        },
        hourlyLimits: {},
        activeWindow: null
      }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      id: "policy-1",
      accountId: "acct-1"
    });
  });

  it("lists review tasks and execution jobs", async () => {
    const app = testServer();

    const reviewResponse = await app.inject({
      method: "GET",
      url: "/review-tasks"
    });
    const jobResponse = await app.inject({
      method: "GET",
      url: "/execution-jobs"
    });

    expect(reviewResponse.statusCode).toBe(200);
    expect(reviewResponse.json()).toEqual([]);
    expect(jobResponse.statusCode).toBe(200);
    expect(jobResponse.json()).toEqual([]);
  });
});
