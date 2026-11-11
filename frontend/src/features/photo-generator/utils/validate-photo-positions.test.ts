import { describe, expect, it } from "vitest";
import { validatePhotoPositions } from "./validate-photo-positions";

describe("validatePhotoPositions", () => {
  it("should return true when all photos are within paper boundaries", () => {
    const result = validatePhotoPositions({
      positions: [
        { x: 5, y: 5 },
        { x: 58, y: 5 },
        { x: 111, y: 5 },
      ],
      photoWidthMm: 51,
      photoHeightMm: 51,
      paperWidthMm: 210,
      paperHeightMm: 297,
      marginMm: 5,
    });

    expect(result).toBe(true);
  });

  it("should return false when a photo exceeds paper boundaries", () => {
    const result = validatePhotoPositions({
      positions: [{ x: 160, y: 5 }],
      photoWidthMm: 51,
      photoHeightMm: 51,
      paperWidthMm: 210,
      paperHeightMm: 297,
      marginMm: 5,
    });

    expect(result).toBe(false);
  });
});
