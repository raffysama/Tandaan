import { useMutation } from "@tanstack/react-query";

import { imageProcessingService } from "@/features/photo-generator/services/image-processing.service";

import type { ImageProcessingPayload } from "@/features/photo-generator/types/image-processing.types";

export function useProcessImage() {
  return useMutation({
    mutationFn: (payload: ImageProcessingPayload) =>
      imageProcessingService.processImage(payload),
  });
}
