"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import { useAuth } from "@/features/authentication/hooks/use-auth";
import { useProcessImage } from "@/features/photo-generator/hooks/use-process-image";

import { Stepper } from "@/features/photo-generator/components/stepper";
import { UploadPhotoStep } from "@/features/photo-generator/components/upload-photo-step";
import { GeneratePrintLayoutStep } from "@/features/photo-generator/components/generate-print-layout-step";
import { ProcessedPhotoPreview } from "@/features/photo-generator/components/processed-photo-preview";

import {
  SelectPhotoSizeStep,
  type PhotoSettings,
} from "@/features/photo-generator/components/select-photo-size-step";

import {
  SelectCopiesStep,
  type PhotoCopies,
} from "@/features/photo-generator/components/select-copies-step";

import { photoSizes } from "@/features/photo-generator/constants/photo-sizes";

import { buildPrintLayout } from "@/features/photo-generator/utils/build-print-layout";

import type { PaperSize } from "@/features/photo-generator/types/print-layout";

const PRINT_DPI = 300;

export default function DashboardPage() {
  const { user, isLoading, isError, error } = useAuth();

  const router = useRouter();
  const processImage = useProcessImage();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [zoomFactor, setZoomFactor] = useState(1);

  const [photoSettings, setPhotoSettings] = useState<PhotoSettings | null>(
    null,
  );

  const [photoCopies, setPhotoCopies] = useState<PhotoCopies>({});

  const [processedImages, setProcessedImages] = useState<Record<string, Blob>>(
    {},
  );

  const [processingError, setProcessingError] = useState<string | null>(null);

  function handleUploadContinue(file: File, zoom: number) {
    setSelectedPhoto(file);
    setZoomFactor(zoom);
    setProcessedImages({});
    setProcessingError(null);
    setCurrentStep(2);
  }

  function handlePhotoSettingsContinue(settings: PhotoSettings) {
    setPhotoSettings(settings);
    setProcessedImages({});
    setProcessingError(null);
    setCurrentStep(3);
  }

  function handleCopiesContinue(copies: PhotoCopies) {
    setPhotoCopies(copies);
    setCurrentStep(4);
  }

  function handleBackToUpload() {
    setCurrentStep(1);
  }

  function handleBackToPhotoSizes() {
    setCurrentStep(2);
  }

  function handleBackToCopies() {
    setCurrentStep(3);
  }

  async function handleGenerate(paperSize: PaperSize) {
    if (!selectedPhoto || !photoSettings) return;

    setProcessingError(null);
    setProcessedImages({});

    try {
      const results: Record<string, Blob> = {};

      for (const sizeId of photoSettings.selectedSizes) {
        const size = photoSizes.find((item) => item.id === sizeId);

        if (!size) {
          throw new Error(`Invalid photo size: ${sizeId}`);
        }

        const targetWidth = Math.round((size.widthMm / 25.4) * PRINT_DPI);

        const targetHeight = Math.round((size.heightMm / 25.4) * PRINT_DPI);

        const processedImage = await processImage.mutateAsync({
          file: selectedPhoto,
          targetWidth,
          targetHeight,
          backgroundColor: photoSettings.background,
        });

        results[sizeId] = processedImage;
      }

      setProcessedImages(results);

      const printLayout = buildPrintLayout({
        photoSettings,
        photoCopies,
        paperSize,
      });

      console.log("Generated Print Layout:", printLayout);
      console.log("Processed Images:", results);
      console.log("Zoom Factor:", zoomFactor);
    } catch (error) {
      console.error("Image processing failed:", error);

      setProcessingError(
        error instanceof Error
          ? error.message
          : "Failed to process the uploaded photo. Please try again.",
      );
    }
  }

  useEffect(() => {
    if (
      !isLoading &&
      isError &&
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      router.replace("/login");
    }
  }, [isLoading, isError, error, router]);

  if (isLoading) {
    return <p>Loading user...</p>;
  }

  if (isError) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return <p>Redirecting to login...</p>;
    }

    return <p>Failed to load user.</p>;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#12263A] sm:text-2xl">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">Welcome, {user?.name}!</p>
        </div>

        <div className="mb-8">
          <Stepper currentStep={currentStep} />
        </div>

        {/* Step 1: Upload Photo */}
        {currentStep === 1 && (
          <UploadPhotoStep onContinue={handleUploadContinue} />
        )}

        {/* Step 2: Select Photo Size and Background */}
        {currentStep === 2 && selectedPhoto && (
          <SelectPhotoSizeStep
            photo={selectedPhoto}
            zoomFactor={zoomFactor}
            onBack={handleBackToUpload}
            onContinue={handlePhotoSettingsContinue}
          />
        )}

        {/* Step 3: Select Number of Copies */}
        {currentStep === 3 && photoSettings && (
          <SelectCopiesStep
            selectedSizes={photoSettings.selectedSizes}
            initialCopies={photoCopies}
            onBack={handleBackToPhotoSizes}
            onContinue={handleCopiesContinue}
          />
        )}

        {/* Step 4: Generate Print Layout */}
        {currentStep === 4 && selectedPhoto && photoSettings && (
          <>
            <GeneratePrintLayoutStep
              photo={selectedPhoto}
              photoSettings={photoSettings}
              photoCopies={photoCopies}
              zoomFactor={zoomFactor}
              onBack={handleBackToCopies}
              onGenerate={handleGenerate}
            />

            {processingError && (
              <div
                role="alert"
                className="mx-auto mt-4 max-w-4xl rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {processingError}
              </div>
            )}

            {Object.keys(processedImages).length > 0 && (
              <div className="mx-auto mt-6 max-w-4xl">
                <h2 className="mb-4 text-lg font-semibold text-[#12263A]">
                  Processed Photo Previews
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {photoSettings.selectedSizes.map((sizeId) => {
                    const size = photoSizes.find((item) => item.id === sizeId);
                    const processedImage = processedImages[sizeId];

                    if (!size || !processedImage) return null;

                    return (
                      <ProcessedPhotoPreview
                        key={sizeId}
                        blob={processedImage}
                        title={size.name}
                        widthMm={size.widthMm}
                        heightMm={size.heightMm}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
