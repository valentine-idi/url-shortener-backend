let server;
const request = require("supertest");
const mongoose = require("mongoose");
const { User } = require("../../../models/User");

describe("/api/users", () => {
  beforeAll(() => {
    server = require("../../../index");
  });

  afterAll(async () => {
    await server.close();
    await User.collection.drop();
    await mongoose.connection.close();
  });

  describe("GET /me", () => {
    it("should return 401 if no token is provided", async () => {
      const res = await request(server).get("/api/users/me");
      expect(res.status).toBe(401);
    });

    it("should return 200 and the user object if a valid token is provided", async () => {
      // Create a user and generate a token for testing
      const user = new User({
        name: "Test User",
        email: "test@example.com",
        password: "password",
      });
      await user.save();
      const token = user.generateToken();

      const res = await request(server)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("name", "Test User");

      //Check if user is saved in the database
      const savedUser = await User.findOne({ email: "test@example.com" });
      expect(savedUser).toBeTruthy();
    });
  });

  describe("POST /register", () => {
    it("should return 400 if the user already exists", async () => {
      const user = new User({
        name: "Existing User",
        email: "existing@example.com",
        password: "password",
      });
      await user.save();

      const res = await request(server).post("/api/users/register").send({
        name: "New User",
        email: "existing@example.com",
        password: "password",
      });
      expect(res.status).toBe(400);
    });

    it("should return 200 and the user object if registration is successful", async () => {
      const res = await request(server).post("/api/users/register").send({
        name: "New User",
        email: "new@example.com",
        password: "password",
      });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("name", "New User");
      expect(res.body).toHaveProperty("email", "new@example.com");

      //Check if user is saved in the database
      const savedUser = await User.findOne({ email: "new@example.com" });
      expect(savedUser).toBeTruthy();
    });
  });

  describe("POST /login", () => {
    it("should return 400 if no email is provided", async () => {
      const res = await request(server).post("/api/users/login").send({
        password: "invalidpassword",
      });
      expect(res.status).toBe(400);
    });

    it("should return 400 if no password is provided", async () => {
      const res = await request(server).post("/api/users/login").send({
        email: "test@example.com",
      });
      expect(res.status).toBe(400);
    });

    it("should return 400 if the email or password is invalid", async () => {
      const user = new User({
        name: "Test User",
        email: "test2@example.com",
        password: "password",
      });
      await user.save();

      const res = await request(server).post("/api/users/login").send({
        email: "invalid@example.com",
        password: "invalidpassword",
      });
      expect(res.status).toBe(400);
    });

    it("should return 200 and the user object if login is successful", async () => {
      const user = new User({
        name: "Test User",
        email: "test3@example.com",
        password: "password",
      });
      await user.save();

      const res = await request(server).post("/api/users/login").send({
        email: "test3@example.com",
        password: "password",
      });
      expect(res.status).toBe(200);
      expect(res.body.user).toHaveProperty("id", user._id.toString());
      expect(res.body.user).toHaveProperty("email", "test3@example.com");
      expect(res.body).toHaveProperty("token");
    });
  });
});
