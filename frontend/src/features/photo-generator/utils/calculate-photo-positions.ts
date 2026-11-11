type CalculatePhotoPositionsParams = {
  photosPerRow: number;
  rowsPerPage: number;
  photoWidthMm: number;
  photoHeightMm: number;
  spacingMm: number;
  marginMm: number;
};

export type PhotoPosition = {
  x: number;
  y: number;
};

export function calculatePhotoPositions({
  photosPerRow,
  rowsPerPage,
  photoWidthMm,
  photoHeightMm,
  spacingMm,
  marginMm,
}: CalculatePhotoPositionsParams): PhotoPosition[] {
  const positions: PhotoPosition[] = [];

  for (let row = 0; row < rowsPerPage; row++) {
    for (let column = 0; column < photosPerRow; column++) {
      positions.push({
        x: marginMm + column * (photoWidthMm + spacingMm),
        y: marginMm + row * (photoHeightMm + spacingMm),
      });
    }
  }

  return positions;
}
