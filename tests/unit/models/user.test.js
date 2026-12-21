const { User } = require("../../../models/user");
const jwt = require("jsonwebtoken");

describe("generateAuthToken", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.JWT_SECRET = "testsecret";
  });

  afterAll(() => {
    if (originalSecret) {
      process.env.JWT_SECRET = originalSecret;
    } else {
      delete process.env.JWT_SECRET;
    }
  });

  it("should generate a valid JWT token", () => {
    const user = new User({
      _id: "507f1f77bcf86cd799439011",
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

    const token = user.generateToken();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    expect(decoded).toMatchObject({ id: user._id.toString() });
  });
});
