"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import { useAuth } from "@/features/authentication/hooks/use-auth";

import { Stepper } from "@/features/photo-generator/components/stepper";
import { UploadPhotoStep } from "@/features/photo-generator/components/upload-photo-step";

import { GeneratePrintLayoutStep } from "@/features/photo-generator/components/generate-print-layout-step";

import {
  SelectPhotoSizeStep,
  type PhotoSettings,
} from "@/features/photo-generator/components/select-photo-size-step";

import {
  SelectCopiesStep,
  type PhotoCopies,
} from "@/features/photo-generator/components/select-copies-step";

import { buildPrintLayout } from "@/features/photo-generator/utils/build-print-layout";
import type { PaperSize } from "@/features/photo-generator/types/print-layout";

export default function DashboardPage() {
  const { user, isLoading, isError, error } = useAuth();

  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);

  const [photoSettings, setPhotoSettings] = useState<PhotoSettings | null>(
    null,
  );

  const [photoCopies, setPhotoCopies] = useState<PhotoCopies>({});

  function handleUploadContinue(file: File) {
    setSelectedPhoto(file);
    setCurrentStep(2);
  }

  function handlePhotoSettingsContinue(settings: PhotoSettings) {
    setPhotoSettings(settings);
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

  function handleGenerate(paperSize: PaperSize) {
    if (!photoSettings) return;

    const printLayout = buildPrintLayout({
      photoSettings,
      photoCopies,
      paperSize,
    });

    console.log("Generated Print Layout:", printLayout);
    console.log("Photo:", selectedPhoto);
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
          <GeneratePrintLayoutStep
            photo={selectedPhoto}
            photoSettings={photoSettings}
            photoCopies={photoCopies}
            onBack={handleBackToCopies}
            onGenerate={handleGenerate}
          />
        )}
      </div>
    </main>
  );
}
