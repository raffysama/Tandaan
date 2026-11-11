import { describe, expect, it } from "vitest";
import { calculatePhotoPositions } from "./calculate-photo-positions";

describe("calculatePhotoPositions", () => {
  it("should calculate photo positions based on rows and columns", () => {
    const result = calculatePhotoPositions({
      photosPerRow: 3,
      rowsPerPage: 2,
      photoWidthMm: 51,
      photoHeightMm: 51,
      spacingMm: 2,
      marginMm: 5,
    });

    expect(result).toEqual([
      { x: 5, y: 5 },
      { x: 58, y: 5 },
      { x: 111, y: 5 },
      { x: 5, y: 58 },
      { x: 58, y: 58 },
      { x: 111, y: 58 },
    ]);
  });
});
