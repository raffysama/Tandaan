import { describe, expect, it } from "vitest";
import { calculatePhotosPerPage } from "./calculate-photos-per-page";

describe("calculatePhotosPerPage", () => {
  it("should calculate the total photos that fit on one page", () => {
    const result = calculatePhotosPerPage({
      photosPerRow: 3,
      rowsPerPage: 5,
    });

    expect(result).toBe(15);
  });
});
