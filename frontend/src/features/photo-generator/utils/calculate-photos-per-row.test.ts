import { describe, expect, it } from "vitest";

import { calculatePhotosPerRow } from "./calculate-photos-per-row";

describe("calculatePhotosPerRow", () => {
  it("should calculate how many photos fit in one row", () => {
    const result = calculatePhotosPerRow({
      usableWidthMm: 200,
      photoWidthMm: 51,
      spacingMm: 2,
    });

    expect(result).toBe(3);
  });
});
