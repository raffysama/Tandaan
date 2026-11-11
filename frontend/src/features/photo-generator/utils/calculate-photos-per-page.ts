type CalculatePhotosPerPageParams = {
  photosPerRow: number;
  rowsPerPage: number;
};

export function calculatePhotosPerPage({
  photosPerRow,
  rowsPerPage,
}: CalculatePhotosPerPageParams): number {
  return photosPerRow * rowsPerPage;
}
