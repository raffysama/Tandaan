import { photoSizes } from "@/features/photo-generator/constants/photo-sizes";
import { paperSizes } from "@/features/photo-generator/constants/paper-sizes";
import { printLayoutSettings } from "@/features/photo-generator/constants/print-layout-settings";

import type { PhotoSettings } from "@/features/photo-generator/components/select-photo-size-step";
import type { PhotoCopies } from "@/features/photo-generator/components/select-copies-step";

import type {
  PaperSize,
  PrintLayout,
} from "@/features/photo-generator/types/print-layout";

import { calculateUsablePaperArea } from "./calculate-usable-paper-area";
import { calculatePhotosPerRow } from "./calculate-photos-per-row";
import { calculateRowsPerPage } from "./calculate-rows-per-page";
import { calculatePhotosPerPage } from "./calculate-photos-per-page";
import { calculatePhotoPositions } from "./calculate-photo-positions";
import { buildPhysicalPages } from "./build-physical-pages";
import { validatePhotoPositions } from "./validate-photo-positions";

type BuildPrintLayoutParams = {
  photoSettings: PhotoSettings;
  photoCopies: PhotoCopies;
  paperSize: PaperSize;
};

export function buildPrintLayout({
  photoSettings,
  photoCopies,
  paperSize,
}: BuildPrintLayoutParams): PrintLayout {
  const selectedPaper = paperSizes.find((paper) => paper.id === paperSize);

  if (!selectedPaper) {
    throw new Error(`Unsupported paper size: ${paperSize}`);
  }

  const { usableWidthMm, usableHeightMm } = calculateUsablePaperArea({
    paperWidthMm: selectedPaper.widthMm,
    paperHeightMm: selectedPaper.heightMm,
    marginMm: printLayoutSettings.marginMm,
  });

  const pages = photoSettings.selectedSizes.flatMap((sizeId) => {
    const photoSize = photoSizes.find((size) => size.id === sizeId);

    if (!photoSize) {
      throw new Error(`Unsupported photo size: ${sizeId}`);
    }

    const quantity = photoCopies[sizeId] ?? 0;

    const photosPerRow = calculatePhotosPerRow({
      usableWidthMm,
      photoWidthMm: photoSize.widthMm,
      spacingMm: printLayoutSettings.spacingMm,
    });

    const rowsPerPage = calculateRowsPerPage({
      usableHeightMm,
      photoHeightMm: photoSize.heightMm,
      spacingMm: printLayoutSettings.spacingMm,
    });

    const photosPerPage = calculatePhotosPerPage({
      photosPerRow,
      rowsPerPage,
    });

    if (quantity > 0 && photosPerPage <= 0) {
      throw new Error(
        `Photo size ${sizeId} does not fit on the selected paper.`,
      );
    }

    const positions = calculatePhotoPositions({
      photosPerRow,
      rowsPerPage,
      photoWidthMm: photoSize.widthMm,
      photoHeightMm: photoSize.heightMm,
      spacingMm: printLayoutSettings.spacingMm,
      marginMm: printLayoutSettings.marginMm,
    });

    const isValid = validatePhotoPositions({
      positions,
      photoWidthMm: photoSize.widthMm,
      photoHeightMm: photoSize.heightMm,
      paperWidthMm: selectedPaper.widthMm,
      paperHeightMm: selectedPaper.heightMm,
      marginMm: printLayoutSettings.marginMm,
    });

    if (!isValid) {
      throw new Error(`Invalid photo positions for size: ${sizeId}`);
    }

    return buildPhysicalPages({
      photoSizeId: photoSize.id,
      photoWidthMm: photoSize.widthMm,
      photoHeightMm: photoSize.heightMm,
      background: photoSettings.background,
      paperSize,
      quantity,
      photosPerPage,
      positions,
    });
  });

  return { pages };
}
