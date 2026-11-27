<?php

namespace App\Filament\Resources\Media\Pages;

use App\Filament\Resources\Media\MediaResource;
use App\Support\MediaUploader;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\Storage;

class CreateMedia extends CreateRecord
{
    protected static string $resource = MediaResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $path = $data['upload'];
        unset($data['upload']);

        $data['name'] = filled($data['name'] ?? null) ? $data['name'] : pathinfo($path, PATHINFO_FILENAME);
        $data['size'] = Storage::disk('public')->size($path);
        $data['mime_type'] = Storage::disk('public')->mimeType($path);

        return $data + MediaUploader::store($path, $data['folder']);
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('edit', ['record' => $this->record]);
    }
}
