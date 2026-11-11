export type PaperSize = "a4" | "4r";

export type PhotoPosition = {
  x: number;
  y: number;
};

export type PrintLayoutPhoto = {
  photoSizeId: string;
  photoWidthMm: number;
  photoHeightMm: number;
  background: string;
  position: PhotoPosition;
};

export type PrintLayoutPage = {
  paperSize: PaperSize;
  photos: PrintLayoutPhoto[];
};

export type PrintLayout = {
  pages: PrintLayoutPage[];
};
