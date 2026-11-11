import type { PhotoPosition } from "./calculate-photo-positions";

type ValidatePhotoPositionsParams = {
  positions: PhotoPosition[];
  photoWidthMm: number;
  photoHeightMm: number;
  paperWidthMm: number;
  paperHeightMm: number;
  marginMm: number;
};

export function validatePhotoPositions({
  positions,
  photoWidthMm,
  photoHeightMm,
  paperWidthMm,
  paperHeightMm,
  marginMm,
}: ValidatePhotoPositionsParams): boolean {
  return positions.every((position) => {
    const right = position.x + photoWidthMm;
    const bottom = position.y + photoHeightMm;

    return (
      position.x >= marginMm &&
      position.y >= marginMm &&
      right <= paperWidthMm - marginMm &&
      bottom <= paperHeightMm - marginMm
    );
  });
}
