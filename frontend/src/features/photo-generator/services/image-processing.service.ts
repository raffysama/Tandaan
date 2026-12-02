import { api } from "@/lib/api/axios";

import type { ImageProcessingPayload } from "@/features/photo-generator/types/image-processing.types";

export const imageProcessingService = {
  async processImage(payload: ImageProcessingPayload): Promise<Blob> {
    const formData = new FormData();

    formData.append("file", payload.file);
    formData.append("target_width", String(payload.targetWidth));
    formData.append("target_height", String(payload.targetHeight));
    formData.append("background_color", payload.backgroundColor);

    const { data } = await api.post<Blob>("/api/images/process", formData, {
      responseType: "blob",
    });

    return data;
  },
};
