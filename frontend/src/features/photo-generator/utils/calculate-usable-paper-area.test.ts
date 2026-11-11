import { describe, expect, it } from "vitest";
import { calculateUsablePaperArea } from "./calculate-usable-paper-area";

describe("calculateUsablePaperArea", () => {
  it("should calculate usable paper area after margins", () => {
    const result = calculateUsablePaperArea({
      paperWidthMm: 210,
      paperHeightMm: 297,
      marginMm: 5,
    });

    expect(result).toEqual({
      usableWidthMm: 200,
      usableHeightMm: 287,
    });
  });
});
