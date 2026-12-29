let server;
const request = require("supertest");
const mongoose = require("mongoose");
const Link = require("../../../models/Link");
const { User } = require("../../../models/User");

describe("Auth middleware", () => {
  let auth;
  let token;
  beforeAll(() => {
    server = require("../../../index");
    token = new User({}).generateToken();
  });

  afterAll(async () => {
    await server.close();
    await Link.collection.drop();
    await mongoose.connection.close();
  });

  const exec = () =>
    request(server).post("/api/links").set("Authorization", auth);

  describe("Optional auth", () => {
    it("should return 401 if authorization doesn't start with Bearer ", async () => {
      auth = "A";
      const res = await exec();

      expect(res.status).toBe(401);
    });

    it("should return 401 if token is not valid", async () => {
      auth = "Bearer adfadfadfa";
      const res = await exec();
      expect(res.status).toBe(401);
    });

    it("should not return 401 if token is valid", async () => {
      auth = `Bearer ${token}`;
      const res = await exec();

      expect(res.status).not.toBe(401);
    });
  });

  describe("Require auth", () => {
    it("should return 401 if there's no auth header", async () => {
      const res = await request(server).get("/api/links");
      expect(res.status).toBe(401);
    });

    it("should return 401 if header doesn't start with Bearer", async () => {
      auth = "A";
      const res = await exec();
      expect(res.status).toBe(401);
    });

    it("should return 401 if token is not valid", async () => {
      auth = "Bearer adfadfa";
      const res = await exec();
      expect(res.status).toBe(401);
    });

    it("should not return 401 if token is valid", async () => {
      auth = `Bearer ${token}`;
      const res = await exec();
      expect(res.status).not.toBe(401);
    });
  });
});
