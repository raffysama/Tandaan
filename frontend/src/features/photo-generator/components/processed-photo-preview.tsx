"use client";

import { useEffect, useState } from "react";

interface ProcessedPhotoPreviewProps {
  blob: Blob;
  title: string;
  widthMm: number;
  heightMm: number;
}

export function ProcessedPhotoPreview({
  blob,
  title,
  widthMm,
  heightMm,
}: ProcessedPhotoPreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);

    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3">
        <h3 className="font-semibold text-[#12263A]">{title}</h3>

        <p className="text-sm text-slate-500">
          {widthMm} × {heightMm} mm
        </p>
      </div>

      <div className="flex justify-center rounded-lg bg-slate-100 p-4">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={`Processed ${title}`}
            className="max-h-72 max-w-full object-contain"
          />
        ) : (
          <p className="text-sm text-slate-400">Loading preview...</p>
        )}
      </div>

      <p className="mt-2 text-xs text-slate-400">Processed PNG</p>
    </div>
  );
}
