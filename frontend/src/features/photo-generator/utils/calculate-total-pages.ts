type CalculateTotalPagesParams = {
  quantity: number;
  photosPerPage: number;
};

export function calculateTotalPages({
  quantity,
  photosPerPage,
}: CalculateTotalPagesParams): number {
  if (quantity <= 0 || photosPerPage <= 0) {
    return 0;
  }

  return Math.ceil(quantity / photosPerPage);
}
