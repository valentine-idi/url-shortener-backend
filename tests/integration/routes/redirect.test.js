let server;
const request = require("supertest");
const mongoose = require("mongoose");
const Link = require("../../../models/Link");

describe("/redirect", () => {
  beforeAll(() => {
    server = require("../../../index");
  });

  afterAll(async () => {
    await server.close();
    await Link.collection.drop();
    await mongoose.connection.close();
  });

  describe("Get /:shortCode", () => {
    it("should return 400 if the shortCode does not exist", async () => {
      const res = await request(server).get("/invalidCode");
      expect(res.status).toBe(400);
    });

    it("should redirect if the code exists", async () => {
      const link = new Link({
        shortCode: "xyz123",
        originalUrl: "https:www.example.com",
      });

      await link.save();

      const res = await request(server).get("/xyz123");
      expect(res.status).toBe(302);
      expect(res.header.location).toBe("https:www.example.com");
    });
  });
});
