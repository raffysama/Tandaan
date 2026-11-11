import { describe, expect, it } from "vitest";
import { distributePhotosAcrossPages } from "./distribute-photos-across-pages";

describe("distributePhotosAcrossPages", () => {
  it("should distribute photos across multiple pages", () => {
    const result = distributePhotosAcrossPages({
      quantity: 40,
      photosPerPage: 15,
    });

    expect(result).toEqual([15, 15, 10]);
  });

  it("should return an empty array when quantity is zero", () => {
    const result = distributePhotosAcrossPages({
      quantity: 0,
      photosPerPage: 15,
    });

    expect(result).toEqual([]);
  });
});
