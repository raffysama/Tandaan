<?php

namespace App\Services;

use Illuminate\Http\Client\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;

class ImageProcessingService
{
    public function process(
        UploadedFile $file,
        float $zoomFactor,
        int $targetWidth,
        int $targetHeight,
        string $backgroundColor
    ): Response {
        $baseUrl = config('services.image_processing.url');
        $timeout = config('services.image_processing.timeout');

        return Http::timeout($timeout)
            ->attach(
                'file',
                $file->get(),
                $file->getClientOriginalName()
            )
            ->post("{$baseUrl}/images/process", [
                'zoom_factor' => $zoomFactor,
                'target_width' => $targetWidth,
                'target_height' => $targetHeight,
                'background_color' => $backgroundColor,
            ]);
    }
}
