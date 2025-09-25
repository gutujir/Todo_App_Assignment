import request from "supertest";
import app from "../server.js";
import mongoose from "mongoose";

describe("Todo API", () => {
  it("should require authentication for /api/todos", async () => {
    const res = await request(app).get("/api/todos");
    expect(res.statusCode).toBe(401);
  });

  // Add more tests for creating, updating, deleting todos, etc.
});

afterAll(async () => {
  await mongoose.connection.close();
});
