"use client";

import { useEffect, useState } from "react";

import { photoSizes } from "@/features/photo-generator/constants/photo-sizes";

import type { PhotoSettings } from "./select-photo-size-step";
import type { PhotoCopies } from "./select-copies-step";
import type { PaperSize } from "@/features/photo-generator/types/print-layout";

type GeneratePrintLayoutStepProps = {
  photo: File;
  photoSettings: PhotoSettings;
  photoCopies: PhotoCopies;
  zoomFactor: number;
  onBack: () => void;
  onGenerate: (paperSize: PaperSize) => void;
};

export function GeneratePrintLayoutStep({
  photo,
  photoSettings,
  photoCopies,
  zoomFactor,
  onBack,
  onGenerate,
}: GeneratePrintLayoutStepProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [paperSize, setPaperSize] = useState<PaperSize>("a4");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const totalCopies = Object.values(photoCopies).reduce(
    (total, quantity) => total + quantity,
    0,
  );

  useEffect(() => {
    const objectUrl = URL.createObjectURL(photo);

    setPhotoUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  async function handleGenerate() {
    try {
      setIsGenerating(true);
      await onGenerate(paperSize);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-[#12263A]">
          Review Your Photo Settings
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Review your selections before generating the print layout.
        </p>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row">
          <div className="sm:w-48">
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {photoUrl && (
                <img
                  src={photoUrl}
                  alt="Uploaded photo"
                  className="h-full w-full object-contain transition-transform duration-150"
                  style={{
                    transform: `scale(${zoomFactor})`,
                  }}
                />
              )}
            </div>

            <p className="mt-2 text-xs font-medium text-[#0B5A7F]">
              Zoom: {Math.round(zoomFactor * 100)}%
            </p>

            <p className="mt-2 break-all text-xs text-slate-500">
              {photo.name}
            </p>
          </div>

          <div className="flex-1 space-y-4">
            {/* Selected Background */}
            <div>
              <h3 className="text-sm font-semibold text-[#12263A]">
                Selected Background
              </h3>

              <p className="mt-1 text-sm capitalize text-slate-500">
                {photoSettings.background.replace("-", " ")}
              </p>
            </div>

            {/* Paper Size */}
            <div>
              <h3 className="text-sm font-semibold text-[#12263A]">
                Select Paper Size
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Choose the paper size for all your selected photo sizes.
              </p>

              <div className="mt-3 grid grid-cols-2 gap-3">
                {(
                  [
                    {
                      id: "a4",
                      name: "A4",
                      dimensions: "210 × 297 mm",
                    },
                    {
                      id: "4r",
                      name: "4R",
                      dimensions: "102 × 152 mm",
                    },
                  ] satisfies {
                    id: PaperSize;
                    name: string;
                    dimensions: string;
                  }[]
                ).map((paper) => {
                  const isSelected = paperSize === paper.id;

                  return (
                    <button
                      key={paper.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setPaperSize(paper.id)}
                      className={`rounded-lg border p-4 text-left transition ${
                        isSelected
                          ? "border-[#0B5A7F] bg-sky-50 ring-1 ring-[#0B5A7F]"
                          : "border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#12263A]">
                        {paper.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {paper.dimensions}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Photo Sizes */}
            <div>
              <h3 className="text-sm font-semibold text-[#12263A]">
                Selected Photo Sizes
              </h3>

              <div className="mt-3 space-y-3">
                {photoSettings.selectedSizes.map((sizeId) => {
                  const size = photoSizes.find((item) => item.id === sizeId);

                  return (
                    <div
                      key={sizeId}
                      className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#12263A]">
                          {size?.name ?? sizeId}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {size?.dimensions ?? "Custom size"}
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-[#0B5A7F]">
                        {photoCopies[sizeId] ?? 0} copies
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Total Copies */}
        <div className="mt-6 rounded-lg bg-sky-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-sky-800">
              Total Copies
            </span>

            <span className="text-lg font-bold text-[#0B5A7F]">
              {totalCopies}
            </span>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-500">
          Each selected photo size will have its own separate print page. Your
          selected quantity applies only to that size.
        </p>
      </section>

      {/* Actions */}
      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isGenerating}
          className="w-full rounded-lg border border-[#0B5A7F] px-5 py-3 text-sm font-medium text-[#0B5A7F] transition hover:bg-sky-50 disabled:opacity-50 sm:w-auto"
        >
          ← Back to Copies
        </button>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full rounded-lg bg-[#0B5A7F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#084765] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isGenerating ? "Generating..." : "Generate Print Layout →"}
        </button>
      </div>
    </div>
  );
}
