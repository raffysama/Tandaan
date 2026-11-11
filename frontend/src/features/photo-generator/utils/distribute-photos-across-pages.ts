type DistributePhotosParams = {
  quantity: number;
  photosPerPage: number;
};

export function distributePhotosAcrossPages({
  quantity,
  photosPerPage,
}: DistributePhotosParams): number[] {
  if (quantity <= 0 || photosPerPage <= 0) {
    return [];
  }

  const totalPages = Math.ceil(quantity / photosPerPage);

  return Array.from({ length: totalPages }, (_, index) => {
    const remainingPhotos = quantity - index * photosPerPage;

    return Math.min(remainingPhotos, photosPerPage);
  });
}
