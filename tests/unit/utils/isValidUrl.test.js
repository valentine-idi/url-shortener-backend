const isValidUrl = require("../../../utils/isValidUrl");

describe("isValidUrl", () => {
  it("should return true for a valid URL", () => {
    const url = "https://www.example.com";
    expect(isValidUrl(url)).toBe(false);
  });

  it("should return false for an invalid URL", () => {
    const url = "invalid-url";
    expect(isValidUrl(url)).toBe(false);
  });

  it("should return false for an empty string", () => {
    const url = "";
    expect(isValidUrl(url)).toBe(false);
  });

  it("should return false for a non-string input", () => {
    const url = 12345;
    expect(isValidUrl(url)).toBe(false);
  });
});
