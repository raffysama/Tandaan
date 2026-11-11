import { describe, expect, it } from "vitest";
import { calculateTotalPages } from "./calculate-total-pages";

describe("calculateTotalPages", () => {
  it("should calculate the required number of pages", () => {
    const result = calculateTotalPages({
      quantity: 40,
      photosPerPage: 15,
    });

    expect(result).toBe(3);
  });

  it("should return zero when quantity is zero", () => {
    const result = calculateTotalPages({
      quantity: 0,
      photosPerPage: 15,
    });

    expect(result).toBe(0);
  });
});
