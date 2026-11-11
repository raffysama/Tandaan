import { describe, expect, it } from "vitest";
import { buildPrintLayout } from "./build-print-layout";

describe("buildPrintLayout", () => {
  it("should generate 3 A4 pages for 40 pieces of 2x2 photos", () => {
    const result = buildPrintLayout({
      photoSettings: {
        selectedSizes: ["2x2"],
        background: "white",
      },
      photoCopies: {
        "2x2": 40,
      },
      paperSize: "a4",
    });

    expect(result.pages).toHaveLength(3);

    expect(result.pages.map((page) => page.photos.length)).toEqual([
      15, 15, 10,
    ]);

    const totalPhotos = result.pages.reduce(
      (total, page) => total + page.photos.length,
      0,
    );

    expect(totalPhotos).toBe(40);
  });

  it("should generate 5 4R pages for 10 pieces of 2x2 photos", () => {
    const result = buildPrintLayout({
      photoSettings: {
        selectedSizes: ["2x2"],
        background: "white",
      },
      photoCopies: {
        "2x2": 10,
      },
      paperSize: "4r",
    });

    expect(result.pages).toHaveLength(5);

    expect(result.pages.map((page) => page.photos.length)).toEqual([
      2, 2, 2, 2, 2,
    ]);

    expect(result.pages.every((page) => page.paperSize === "4r")).toBe(true);

    const totalPhotos = result.pages.reduce(
      (total, page) => total + page.photos.length,
      0,
    );

    expect(totalPhotos).toBe(10);
  });

  it("should generate 1 A4 page for 30 pieces of passport photos", () => {
    const result = buildPrintLayout({
      photoSettings: {
        selectedSizes: ["passport"],
        background: "white",
      },
      photoCopies: {
        passport: 30,
      },
      paperSize: "a4",
    });

    expect(result.pages).toHaveLength(1);

    expect(result.pages.map((page) => page.photos.length)).toEqual([30]);

    expect(result.pages.every((page) => page.paperSize === "a4")).toBe(true);

    const totalPhotos = result.pages.reduce(
      (total, page) => total + page.photos.length,
      0,
    );

    expect(totalPhotos).toBe(30);
  });

  it("should generate 1 A4 page for 20 pieces of 1x1 photos", () => {
    const result = buildPrintLayout({
      photoSettings: {
        selectedSizes: ["1x1"],
        background: "white",
      },
      photoCopies: {
        "1x1": 20,
      },
      paperSize: "a4",
    });

    expect(result.pages).toHaveLength(1);

    expect(result.pages.map((page) => page.photos.length)).toEqual([20]);

    expect(result.pages.every((page) => page.paperSize === "a4")).toBe(true);

    const totalPhotos = result.pages.reduce(
      (total, page) => total + page.photos.length,
      0,
    );

    expect(totalPhotos).toBe(20);
  });

  it("should keep different photo sizes on separate physical pages", () => {
    const result = buildPrintLayout({
      photoSettings: {
        selectedSizes: ["2x2", "passport"],
        background: "white",
      },
      photoCopies: {
        "2x2": 16,
        passport: 31,
      },
      paperSize: "a4",
    });

    expect(result.pages).toHaveLength(4);

    expect(result.pages.map((page) => page.photos.length)).toEqual([
      15, 1, 30, 1,
    ]);

    expect(
      result.pages.every((page) =>
        page.photos.every(
          (photo) => photo.photoSizeId === page.photos[0].photoSizeId,
        ),
      ),
    ).toBe(true);

    const totalPhotos = result.pages.reduce(
      (total, page) => total + page.photos.length,
      0,
    );

    expect(totalPhotos).toBe(47);
  });

  it("should keep all generated photo positions within A4 paper boundaries", () => {
    const result = buildPrintLayout({
      photoSettings: {
        selectedSizes: ["2x2", "passport"],
        background: "white",
      },
      photoCopies: {
        "2x2": 16,
        passport: 31,
      },
      paperSize: "a4",
    });

    const allPhotos = result.pages.flatMap((page) => page.photos);

    const isWithinPaper = allPhotos.every((photo) => {
      const { x, y } = photo.position;

      return (
        x >= 5 &&
        y >= 5 &&
        x + photo.photoWidthMm <= 205 &&
        y + photo.photoHeightMm <= 292
      );
    });

    expect(isWithinPaper).toBe(true);
  });
});
