const config = require("config");
const { User } = require("../../../models/User");
const jwt = require("jsonwebtoken");

describe("generateAuthToken", () => {
  it("should generate a valid JWT token", () => {
    const user = new User({
      _id: "507f1f77bcf86cd799439011",
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

    const token = user.generateToken();
    const decoded = jwt.verify(token, config.get("jwtSecret"));

    expect(decoded).toMatchObject({ id: user._id.toString() });
  });
});
