"use client";

import { useEffect, useRef, useState } from "react";

type UploadPhotoStepProps = {
  onContinue: (file: File, zoomFactor: number) => void;
};

export function UploadPhotoStep({ onContinue }: UploadPhotoStepProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [zoomFactor, setZoomFactor] = useState(1);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      setSelectedFile(null);
      setZoomFactor(1);
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedFile(file);
    setZoomFactor(1);
  }

  function handleRemovePhoto() {
    setSelectedFile(null);
    setError("");
    setZoomFactor(1);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 md:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-[#12263A]">
          Upload Customer Photo
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Upload the original photo. Adjust the zoom to your preferred framing.
        </p>

        <label
          htmlFor="customer-photo"
          className="mt-6 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center transition hover:border-[#0B5A7F] hover:bg-slate-100 sm:min-h-48"
        >
          <span className="text-3xl text-[#0B5A7F]">↑</span>

          <span className="mt-3 text-sm font-medium text-[#12263A]">
            Choose a photo
          </span>

          <span className="mt-1 text-xs text-slate-500">JPG, PNG, or WEBP</span>

          <input
            ref={fileInputRef}
            id="customer-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {selectedFile && (
          <p className="mt-3 truncate text-sm text-slate-600">
            Selected: {selectedFile.name}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-3">
          <p className="text-xs leading-5 text-blue-700">
            Adjust the photo zoom before continuing. Final photo processing will
            be handled automatically.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="text-base font-semibold text-[#12263A]">
          Photo Preview
        </h2>

        <div className="relative mt-4 flex min-h-64 items-center justify-center overflow-hidden rounded-xl bg-slate-100 sm:min-h-80">
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="Customer photo preview"
                className="max-h-72 max-w-full object-contain transition-transform duration-150 sm:max-h-96"
                style={{
                  transform: `scale(${zoomFactor})`,
                }}
              />

              <button
                type="button"
                onClick={handleRemovePhoto}
                aria-label="Remove uploaded photo"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-600 shadow-md transition hover:bg-red-50 hover:text-red-600"
              >
                ✕
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-400">No photo</p>
          )}
        </div>

        {previewUrl && (
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="photo-zoom"
                className="text-sm font-medium text-[#12263A]"
              >
                Adjust Photo Zoom
              </label>

              <span className="text-sm font-semibold text-[#0B5A7F]">
                {Math.round(zoomFactor * 100)}%
              </span>
            </div>

            <input
              id="photo-zoom"
              type="range"
              min="0.5"
              max="1.5"
              step="0.05"
              value={zoomFactor}
              onChange={(event) => setZoomFactor(Number(event.target.value))}
              className="w-full cursor-pointer accent-[#0B5A7F]"
            />

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Zoom Out</span>

              <button
                type="button"
                onClick={() => setZoomFactor(1)}
                className="text-xs font-medium text-[#0B5A7F] hover:underline"
              >
                Reset
              </button>

              <span className="text-xs text-slate-500">Zoom In</span>
            </div>
          </div>
        )}
      </section>

      <div className="flex md:col-span-2 md:justify-end">
        <button
          type="button"
          disabled={!selectedFile}
          onClick={() => selectedFile && onContinue(selectedFile, zoomFactor)}
          className="w-full rounded-lg bg-[#0B5A7F] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#084765] disabled:cursor-not-allowed disabled:opacity-40 md:w-auto"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
