"use client";

import { useEffect, useState } from "react";
import { photoSizes } from "@/features/photo-generator/constants/photo-sizes";

const backgrounds = [
  { id: "white", name: "White", color: "#FFFFFF" },
  { id: "blue", name: "Blue", color: "#3074D5" },
  { id: "red", name: "Red", color: "#DC3838" },
  { id: "light-blue", name: "Light blue", color: "#B9DDF2" },
  { id: "gray", name: "Gray", color: "#D1D5DB" },
] as const;

export type PhotoSettings = {
  selectedSizes: string[];
  background: string;
};

type SelectPhotoSizeStepProps = {
  photo: File;
  zoomFactor: number;
  onBack: () => void;
  onContinue: (settings: PhotoSettings) => void;
};

export function SelectPhotoSizeStep({
  photo,
  zoomFactor,
  onBack,
  onContinue,
}: SelectPhotoSizeStepProps) {
  const [selectedSizes, setSelectedSizes] = useState<string[]>(["2x2"]);
  const [background, setBackground] = useState("white");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(photo);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  function handleSizeToggle(sizeId: string) {
    setSelectedSizes((currentSizes) =>
      currentSizes.includes(sizeId)
        ? currentSizes.filter((size) => size !== sizeId)
        : [...currentSizes, sizeId],
    );
  }

  function handleContinue() {
    if (selectedSizes.length === 0) return;

    onContinue({
      selectedSizes,
      background,
    });
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-5 inline-flex rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          ✓ Photo uploaded successfully!
        </div>

        <div className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
          <div className="flex h-32 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Uploaded customer photo"
                className="max-h-full max-w-full object-contain transition-transform duration-150"
                style={{
                  transform: `scale(${zoomFactor})`,
                }}
              />
            )}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#12263A]">
              Select Photo Size
            </h2>

            <p className="text-sm leading-5 text-slate-500">
              Choose one or more ID photo sizes you need.
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Background:{" "}
              {backgrounds.find((item) => item.id === background)?.name}
            </p>

            <p className="mt-1 text-xs font-medium text-[#0B5A7F]">
              Zoom: {Math.round(zoomFactor * 100)}%
            </p>
          </div>
        </div>

        {/* Photo sizes */}
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-[#12263A]">
            Available Photo Sizes
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photoSizes.map((size) => {
              const isSelected = selectedSizes.includes(size.id);

              return (
                <button
                  key={size.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSizeToggle(size.id)}
                  className={`flex min-h-28 flex-col items-center justify-center rounded-xl border p-3 text-center transition ${
                    isSelected
                      ? "border-[#0B5A7F] bg-sky-50 ring-1 ring-[#0B5A7F]"
                      : "border-slate-200 hover:border-slate-400"
                  }`}
                >
                  {previewUrl && (
                    <div className="mb-2 h-9 w-7 overflow-hidden">
                      <img
                        src={previewUrl}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-150"
                        style={{
                          transform: `scale(${zoomFactor})`,
                        }}
                      />
                    </div>
                  )}

                  <span className="text-xs font-semibold text-[#12263A]">
                    {size.name}
                  </span>

                  <span className="mt-1 text-[10px] text-slate-500">
                    {size.dimensions}
                  </span>

                  {isSelected && (
                    <span className="mt-1 text-[10px] font-medium text-[#0B5A7F]">
                      Selected
                    </span>
                  )}
                </button>
              );
            })}

            <div className="flex min-h-28 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 p-3 text-center">
              <span className="text-xl font-bold text-[#0B5A7F]">•••</span>

              <span className="mt-1 text-xs font-semibold text-[#12263A]">
                Other Sizes
              </span>

              <span className="text-[10px] text-slate-500">Coming later</span>
            </div>
          </div>
        </div>

        {/* Background */}
        <div className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="text-sm font-semibold text-[#12263A]">
            Select Background
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Choose the background color for your ID photos.
          </p>

          <div className="mt-4 flex flex-wrap gap-5">
            {backgrounds.map((item) => {
              const isSelected = background === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`${item.name} background`}
                  aria-pressed={isSelected}
                  onClick={() => setBackground(item.id)}
                  className="flex flex-col items-center gap-2"
                >
                  <span
                    className={`h-8 w-8 rounded-full border border-slate-200 ${
                      isSelected ? "ring-2 ring-[#0B5A7F] ring-offset-2" : ""
                    }`}
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-xs text-slate-500">{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selection summary */}
        <div className="mt-6 rounded-lg bg-sky-50 p-3">
          <p className="text-xs leading-5 text-sky-800">
            {selectedSizes.length} photo size
            {selectedSizes.length !== 1 ? "s" : ""} selected. Each selected size
            will have its own print page. You can set the number of copies in
            the next step.
          </p>
        </div>
      </section>

      {/* Actions */}
      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-lg border border-[#0B5A7F] px-5 py-3 text-sm font-medium text-[#0B5A7F] transition hover:bg-sky-50 sm:w-auto"
        >
          ← Upload Another Photo
        </button>

        <button
          type="button"
          disabled={selectedSizes.length === 0}
          onClick={handleContinue}
          className="w-full rounded-lg bg-[#0B5A7F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#084765] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
        >
          Continue to Select Copies →
        </button>
      </div>
    </div>
  );
}
