import type {
  PaperSize,
  PrintLayoutPage,
  PrintLayoutPhoto,
} from "../types/print-layout";

import { distributePhotosAcrossPages } from "./distribute-photos-across-pages";
import { buildPagePositions } from "./build-page-positions";

type BuildPhysicalPagesParams = {
  photoSizeId: string;
  photoWidthMm: number;
  photoHeightMm: number;
  background: string;
  paperSize: PaperSize;
  quantity: number;
  photosPerPage: number;
  positions: { x: number; y: number }[];
};

export function buildPhysicalPages({
  photoSizeId,
  photoWidthMm,
  photoHeightMm,
  background,
  paperSize,
  quantity,
  photosPerPage,
  positions,
}: BuildPhysicalPagesParams): PrintLayoutPage[] {
  const pageDistribution = distributePhotosAcrossPages({
    quantity,
    photosPerPage,
  });

  return pageDistribution.map((photosOnPage) => {
    const pagePositions = buildPagePositions({
      positions,
      photosOnPage,
    });

    const photos: PrintLayoutPhoto[] = pagePositions.map((position) => ({
      photoSizeId,
      photoWidthMm,
      photoHeightMm,
      background,
      position,
    }));

    return {
      paperSize,
      photos,
    };
  });
}
