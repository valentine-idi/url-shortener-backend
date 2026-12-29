const request = require("supertest");
const mongoose = require("mongoose");
const Link = require("../../../models/Link");
const { User } = require("../../../models/User");
let server;

describe("/api/links", () => {
  beforeAll(() => {
    server = require("../../../index");
  });

  afterAll(async () => {
    await Link.collection.drop();
    await User.collection.drop();
    await server.close();
    await mongoose.connection.close();
  });

  describe("GET /", () => {
    it("should return 401 if user is not logged in", async () => {
      const res = await request(server).get("/api/links");
      expect(res.status).toBe(401);
    });

    it("should return 200 and the user's links if user is logged in", async () => {
      // Create a user and generate a token
      const user = new User({
        name: "testuser",
        email: "something@test.com",
        password: "password",
      });
      await user.save();
      const token = user.generateToken();

      //populate the database with some links for the user
      Link.collection.insertMany([
        {
          shortCode: "abc123",
          originalUrl: "https://www.example.com",
          userId: user._id,
        },
        {
          shortCode: "def456",
          originalUrl: "https://www.example2.com",
          userId: user._id,
        },
      ]);

      const res = await request(server)
        .get("/api/links")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(
        res.body.some((link) => link.originalUrl === "https://www.example.com"),
      ).toBe(true);
      expect(
        res.body.some(
          (link) => link.originalUrl === "https://www.example2.com",
        ),
      ).toBe(true);
    });
  });

  describe("POST /", () => {
    const data = {
      link: "not a link",
    };

    it("should return 400 if link is not valid", async () => {
      const res = await request(server).post("/api/links").send(data);
      expect(res.status).toBe(400);
    });

    it("should return 200 and the created link if link is valid", async () => {
      const data = {
        link: "https://www.example.com",
      };
      const res = await request(server).post("/api/links").send(data);
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("shortCode");
      expect(res.body).toHaveProperty("shortUrl");
      expect(res.body.originalUrl).toBe(data.link);

      //Check if the link is saved in the database
      const linkInDb = await Link.findOne({ shortCode: res.body.shortCode });
      expect(linkInDb).not.toBeNull();
      expect(linkInDb.originalUrl).toBe(data.link);
    });
  });

  describe("DELETE /:id", () => {
    it("should return 401 if user is not logged in", async () => {
      const res = await request(server).delete("/api/links/123");
      expect(res.status).toBe(401);
    });

    it("should return 200 and delete the link if user is logged in and link exists", async () => {
      // Create a user and generate a token
      const user = new User({
        name: "testuser",
        email: "testuser@test.com",
        password: "password",
      });
      await user.save();
      const token = user.generateToken();

      // Create a link for the user
      const link = new Link({
        shortCode: "xyz789",
        originalUrl: "https://www.example.com",
        userId: user._id,
      });
      await link.save();

      const res = await request(server)
        .delete(`/api/links/${link._id}`)
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(200);

      // Check if the link is deleted from the database
      const deletedLink = await Link.findById(link._id);
      expect(deletedLink).toBeNull();
    });

    it("should return 404 if link does not exist", async () => {
      // Create a user and generate a token
      const token = new User({}).generateToken();

      const res = await request(server)
        .delete(`/api/links/123`)
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(404);
    });
  });
});
