type CalculateRowsPerPageParams = {
  usableHeightMm: number;
  photoHeightMm: number;
  spacingMm: number;
};

export function calculateRowsPerPage({
  usableHeightMm,
  photoHeightMm,
  spacingMm,
}: CalculateRowsPerPageParams): number {
  return Math.floor((usableHeightMm + spacingMm) / (photoHeightMm + spacingMm));
}
