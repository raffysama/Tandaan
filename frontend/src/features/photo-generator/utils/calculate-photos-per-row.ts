type CalculatePhotosPerRowParams = {
  usableWidthMm: number;
  photoWidthMm: number;
  spacingMm: number;
};

export function calculatePhotosPerRow({
  usableWidthMm,
  photoWidthMm,
  spacingMm,
}: CalculatePhotosPerRowParams): number {
  return Math.floor((usableWidthMm + spacingMm) / (photoWidthMm + spacingMm));
}
