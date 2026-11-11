import type { PhotoPosition } from "./calculate-photo-positions";

type BuildPagePositionsParams = {
  positions: PhotoPosition[];
  photosOnPage: number;
};

export function buildPagePositions({
  positions,
  photosOnPage,
}: BuildPagePositionsParams): PhotoPosition[] {
  return positions.slice(0, photosOnPage);
}
