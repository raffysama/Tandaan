type CalculateUsablePaperAreaParams = {
  paperWidthMm: number;
  paperHeightMm: number;
  marginMm: number;
};

type UsablePaperArea = {
  usableWidthMm: number;
  usableHeightMm: number;
};

export function calculateUsablePaperArea({
  paperWidthMm,
  paperHeightMm,
  marginMm,
}: CalculateUsablePaperAreaParams): UsablePaperArea {
  return {
    usableWidthMm: paperWidthMm - marginMm * 2,
    usableHeightMm: paperHeightMm - marginMm * 2,
  };
}
