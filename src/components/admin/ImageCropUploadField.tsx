'use client';

import React, { useCallback, useRef, useState } from 'react';
import Cropper, { Area } from 'react-easy-crop';
import { Crop, RefreshCw, Trash2, UploadCloud, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { apiClient, extractApiErrorMessage, resolveMediaUrl } from '@/lib/api';
import { showUploadToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

interface ImageCropUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  aspect?: number;
  allowVideo?: boolean;
  mediaType?: 'image' | 'video';
  required?: boolean;
  resetAfterUpload?: boolean;
}

const MAX_CLIENT_IMAGE_BYTES = 5 * 1024 * 1024;

async function getCroppedBlob(imageSrc: string, pixelCrop: Area): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = imageSrc;
  });

  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to crop image'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      0.92
    );
  });
}

export function ImageCropUploadField({
  label,
  value,
  onChange,
  aspect = 16 / 10,
  allowVideo = false,
  mediaType = 'image',
  required = false,
  resetAfterUpload = false,
}: ImageCropUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [originalPreviewSrc, setOriginalPreviewSrc] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onCropComplete = useCallback((_croppedArea: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const uploadFileToBackend = async (file: File | Blob, filename: string) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file, filename);
      const res = await apiClient.post<{
        success: boolean;
        data: { url: string };
      }>('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(res.data.data.url);
      showUploadToast(
        file instanceof File && file.type.startsWith('video/')
          ? 'Video uploaded successfully!'
          : 'Image uploaded successfully!'
      );
    } catch (err) {
      setError(extractApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const processSelectedFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const isVideoMode = allowVideo && mediaType === 'video';

    if (isVideoMode) {
      if (!['video/mp4', 'video/webm'].includes(file.type)) {
        setError('Please select a valid MP4 or WebM video file.');
        return;
      }
      void uploadFileToBackend(file, file.name);
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Please select a valid JPG, PNG, WEBP, or GIF image.');
      return;
    }

    if (file.size > MAX_CLIENT_IMAGE_BYTES) {
      setError('Image size exceeds 5MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setOriginalPreviewSrc(reader.result);
        setCropSrc(reader.result);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    processSelectedFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processSelectedFile(e.dataTransfer.files?.[0]);
  };

  const handleConfirmCrop = async () => {
    if (!cropSrc || !croppedAreaPixels) return;
    try {
      const blob = await getCroppedBlob(cropSrc, croppedAreaPixels);
      await uploadFileToBackend(blob, `cropped-${Date.now()}.jpg`);
      setCropSrc(null);
    } catch (err) {
      setError(extractApiErrorMessage(err));
    }
  };

  const handleReCrop = () => {
    const src = originalPreviewSrc || (value ? resolveMediaUrl(value) : null);
    if (src) {
      setCropSrc(src);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    } else {
      inputRef.current?.click();
    }
  };

  const isVideoMode = allowVideo && mediaType === 'video';
  const showPreview = Boolean(value) && !resetAfterUpload;

  return (
    <div className="space-y-2.5">
      <Label>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>

      <input
        ref={inputRef}
        type="file"
        accept={isVideoMode ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp,image/gif'}
        className="sr-only"
        disabled={uploading}
        onChange={handleFileSelect}
      />

      {!showPreview ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !uploading && inputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'border-dashed border-2 border-[#3399ff]/50 bg-[#3399ff]/5 hover:bg-[#3399ff]/10 rounded-xl p-8 text-center cursor-pointer transition-colors select-none',
            isDragging && 'border-[#3399ff] bg-[#3399ff]/15',
            uploading && 'opacity-60 pointer-events-none'
          )}
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#3399ff] shadow-sm">
            {isVideoMode ? <Video className="h-6 w-6" /> : <UploadCloud className="h-6 w-6" />}
          </div>
          <p className="text-sm font-bold text-[#0F294A]">
            {uploading
              ? 'Uploading...'
              : isVideoMode
                ? 'Click to select and upload video'
                : 'Click to select and upload image'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isVideoMode
              ? 'MP4 / WebM video file (drag & drop supported)'
              : 'JPG/PNG/WEBP, Max 5MB (drag & drop supported)'}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-3">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white max-w-md">
            {isVideoMode ? (
              <video src={resolveMediaUrl(value)} controls className="max-h-48 w-full" />
            ) : (
              <img
                src={resolveMediaUrl(value)}
                alt={label}
                className="max-h-48 w-full object-cover"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5 text-[#3399ff]" />
              {isVideoMode ? 'Change Video' : 'Change Image'}
            </Button>

            {!isVideoMode && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploading}
                onClick={handleReCrop}
              >
                <Crop className="mr-1.5 h-3.5 w-3.5 text-[#3399ff]" />
                Re-crop Image
              </Button>
            )}

            {!required && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-red-600 hover:text-red-700"
                onClick={() => {
                  setOriginalPreviewSrc(null);
                  onChange('');
                }}
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Remove
              </Button>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      {/* Interactive Aspect-Ratio Image Cropper Modal */}
      <Dialog open={Boolean(cropSrc)} onOpenChange={(open) => !open && setCropSrc(null)}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crop className="h-5 w-5 text-[#3399ff]" />
              Crop Image Before Upload
            </DialogTitle>
          </DialogHeader>

          <div className="relative h-80 w-full overflow-hidden rounded-lg bg-slate-900">
            {cropSrc && (
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            )}
          </div>

          <div className="flex items-center gap-4 pt-2">
            <Label htmlFor="crop-zoom" className="text-xs shrink-0">
              Zoom
            </Label>
            <input
              id="crop-zoom"
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-[#3399ff]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCropSrc(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={uploading}
              onClick={handleConfirmCrop}
              className="bg-[#3399ff] hover:bg-[#1a80e6] text-white"
            >
              <UploadCloud className="mr-2 h-4 w-4" />
              {uploading ? 'Uploading...' : 'Crop & Upload'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
