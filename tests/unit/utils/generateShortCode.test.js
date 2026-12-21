const generateShortCode = require("../../../utils/generateShortCode");

describe("generateShortCode", () => {
  it("should generate a short code of length 5", () => {
    const shortCode = generateShortCode();
    expect(shortCode).toHaveLength(5);
  });

  it("should generate a short code containing only valid characters", () => {
    const validCharacters =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    const shortCode = generateShortCode();

    for (const char of shortCode) {
      expect(validCharacters).toContain(char);
    }
  });
});
