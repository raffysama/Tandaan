<?php

namespace App\Http\Controllers;

use App\Services\ImageProcessingService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;

class ImageProcessingController extends Controller
{
    public function __construct(
        private readonly ImageProcessingService $imageProcessingService
    ) {}

    public function process(Request $request)
    {
        $validated = $request->validate([
            'file' => [
                'required',
                'file',
                'mimes:jpg,jpeg,png,webp',
                'max:10240',
            ],
            'target_width' => [
                'required',
                'integer',
                'min:1',
                'max:6000',
            ],
            'target_height' => [
                'required',
                'integer',
                'min:1',
                'max:6000',
            ],
            'background_color' => [
                'required',
                'string',
                'in:white,blue,red,light-blue,gray',
            ],
        ]);

        try {
            $response = $this->imageProcessingService->process(
                file: $validated['file'],
                zoomFactor: 1.0,
                targetWidth: (int) $validated['target_width'],
                targetHeight: (int) $validated['target_height'],
                backgroundColor: $validated['background_color'],
            );

            if ($response->failed()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Image processing failed.',
                ], $response->status());
            }

            return response($response->body(), 200, [
                'Content-Type' => 'image/png',
                'Content-Disposition' => 'attachment; filename="processed.png"',
            ]);

        } catch (ConnectionException $exception) {
            return response()->json([
                'success' => false,
                'message' => 'Image processing service is unavailable.',
            ], 503);
        }
    }
}
