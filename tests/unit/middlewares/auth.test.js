const mongoose = require("mongoose");
const { verifyToken } = require("../../../middlewares/auth");
const { User } = require("../../../models/User");

describe("auth middleware", () => {
  it("should populate req.user with the payload of a valid JWT", () => {
    const user = { _id: new mongoose.Types.ObjectId().toHexString() };
    const token = new User(user).generateToken();
    const header = `Bearer ${token}`;
    req = jest.fn();
    res = {};
    next = jest.fn();

    verifyToken(header, req, res, next);

    expect(req.user.id).toBe(user._id);
  });
});
