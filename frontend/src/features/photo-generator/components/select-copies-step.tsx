"use client";

import { useState } from "react";

const photoSizes = [
  { id: "2x2", name: "2 × 2", dimensions: "51 × 51 mm" },
  { id: "passport", name: "Passport", dimensions: "35 × 45 mm" },
  { id: "1x1", name: "1 × 1", dimensions: "25.4 × 25.4 mm" },
  { id: "sss", name: "SSS ID", dimensions: "33 × 48 mm" },
  { id: "umid", name: "UMID", dimensions: "35 × 45 mm" },
] as const;

export type PhotoCopies = Record<string, number>;

type SelectCopiesStepProps = {
  selectedSizes: string[];
  initialCopies?: PhotoCopies;
  onBack: () => void;
  onContinue: (copies: PhotoCopies) => void;
};

export function SelectCopiesStep({
  selectedSizes,
  initialCopies,
  onBack,
  onContinue,
}: SelectCopiesStepProps) {
  const [copies, setCopies] = useState<PhotoCopies>(() =>
    Object.fromEntries(
      selectedSizes.map((sizeId) => [sizeId, initialCopies?.[sizeId] ?? 8]),
    ),
  );

  function handleCopiesChange(sizeId: string, value: number) {
    setCopies((currentCopies) => ({
      ...currentCopies,
      [sizeId]: Math.max(1, Math.floor(value)),
    }));
  }

  const totalCopies = Object.values(copies).reduce(
    (total, quantity) => total + quantity,
    0,
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-[#12263A]">
          Select Number of Copies
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Set how many copies you need for each selected photo size.
        </p>

        <div className="mt-6 space-y-4">
          {selectedSizes.map((sizeId) => {
            const size = photoSizes.find((item) => item.id === sizeId);
            const quantity = copies[sizeId];

            return (
              <div
                key={sizeId}
                className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="text-sm font-semibold text-[#12263A]">
                    {size?.name ?? sizeId}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {size?.dimensions ?? "Custom size"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => handleCopiesChange(sizeId, quantity - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-lg text-[#0B5A7F] disabled:opacity-40"
                  >
                    −
                  </button>

                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(event) => {
                      const value = Number(event.target.value);

                      if (Number.isInteger(value) && value >= 1) {
                        handleCopiesChange(sizeId, value);
                      }
                    }}
                    className="h-9 w-20 rounded-lg border border-slate-200 text-center text-sm font-semibold text-[#12263A] outline-none focus:border-[#0B5A7F]"
                  />

                  <button
                    type="button"
                    onClick={() => handleCopiesChange(sizeId, quantity + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-lg text-[#0B5A7F]"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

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
          Each photo size will have its own separate print page. The quantity
          you set applies only to that photo size.
        </p>
      </section>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-full rounded-lg border border-[#0B5A7F] px-5 py-3 text-sm font-medium text-[#0B5A7F] transition hover:bg-sky-50 sm:w-auto"
        >
          ← Back to Photo Sizes
        </button>

        <button
          type="button"
          onClick={() => onContinue(copies)}
          className="w-full rounded-lg bg-[#0B5A7F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#084765] sm:w-auto"
        >
          Continue to Generate →
        </button>
      </div>
    </div>
  );
}
