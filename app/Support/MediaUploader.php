<?php

namespace App\Support;

use Cloudinary\Cloudinary;
use Illuminate\Support\Facades\Storage;

/**
 * Stores admin uploads. With CLOUDINARY_URL set, files go to Cloudinary
 * (same as the old system); otherwise they stay on this server's public disk.
 */
class MediaUploader
{
    public static function usesCloudinary(): bool
    {
        return filled(config('services.cloudinary.url'));
    }

    /** @return array{url:string, disk:string, path:?string, public_id:?string} */
    public static function store(string $localPath, string $folder): array
    {
        if (! self::usesCloudinary()) {
            return ['url' => Storage::disk('public')->url($localPath), 'disk' => 'public', 'path' => $localPath, 'public_id' => null];
        }

        $cloudinary = new Cloudinary(config('services.cloudinary.url'));
        $result = $cloudinary->uploadApi()->upload(Storage::disk('public')->path($localPath), [
            'folder' => trim(config('services.cloudinary.folder').'/'.$folder, '/'),
            'resource_type' => 'auto',
        ]);
        Storage::disk('public')->delete($localPath);

        return ['url' => $result['secure_url'], 'disk' => 'cloudinary', 'path' => null, 'public_id' => $result['public_id']];
    }

    public static function delete(string $disk, ?string $path, ?string $publicId): void
    {
        if ($disk === 'public' && $path) {
            Storage::disk('public')->delete($path);
        } elseif ($disk === 'cloudinary' && $publicId && self::usesCloudinary()) {
            (new Cloudinary(config('services.cloudinary.url')))->uploadApi()->destroy($publicId);
        }
    }
}
