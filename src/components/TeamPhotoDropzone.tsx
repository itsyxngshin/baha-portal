'use client';

import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ImageUp, Loader2, Trash2, UploadCloud } from 'lucide-react';

async function optimizePortrait(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please drop a JPEG, PNG, or WebP image.');
  }

  const bitmap = await createImageBitmap(file);
  const targetSize = 512;
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = Math.floor((bitmap.width - side) / 2);
  const sy = Math.floor((bitmap.height - side) / 2);

  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return file;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, targetSize, targetSize);
  bitmap.close();

  const tryEncode = (mime: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));

  let blob = await tryEncode('image/webp', 0.86);
  let ext = 'webp';
  if (!blob || blob.type !== 'image/webp') {
    blob = await tryEncode('image/jpeg', 0.88);
    ext = 'jpg';
  }
  if (!blob) throw new Error('Could not process image in browser.');

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'portrait';
  return new File([blob], `${baseName}.${ext}`, { type: blob.type });
}

export function TeamPhotoDropzone({
  defaultUrl,
  initials,
}: {
  defaultUrl: string;
  initials: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState(defaultUrl);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metaNote, setMetaNote] = useState<string | null>(null);
  const [showManualUrl, setShowManualUrl] = useState(false);

  async function processAndUpload(file: File) {
    setError(null);
    setMetaNote(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Unsupported format. Please use JPEG, PNG, or WebP.');
      return;
    }

    setUploading(true);
    try {
      const optimized = await optimizePortrait(file);
      const fd = new FormData();
      fd.append('file', optimized);
      fd.append('folder', 'team');

      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: fd,
        credentials: 'same-origin',
      });

      const payload = (await res.json()) as {
        url?: string;
        sizeBytes?: number;
        error?: string;
      };

      if (!res.ok || !payload.url) {
        throw new Error(payload.error || 'Upload failed.');
      }

      setPhotoUrl(payload.url);
      if (payload.sizeBytes) {
        setMetaNote(
          `Uploaded · ${Math.max(1, Math.round(payload.sizeBytes / 1024))} KB (512×512)`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) void processAndUpload(droppedFile);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const pickedFile = e.target.files?.[0];
    if (pickedFile) void processAndUpload(pickedFile);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-sm text-light-on-surface">
          Profile Photo
        </span>
        <button
          type="button"
          onClick={() => setShowManualUrl((v) => !v)}
          className="font-mono text-[11px] text-light-primary hover:underline cursor-pointer"
        >
          {showManualUrl ? 'Hide URL input' : 'Or paste URL'}
        </button>
      </div>

      {/* Hidden input synced to saveTeamMemberAction */}
      <input type="hidden" name="photoUrl" value={photoUrl} />

      <div
        role="button"
        tabIndex={0}
        aria-label="Upload team member profile photo"
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`relative rounded-md border-2 border-dashed p-4 transition-all cursor-pointer flex flex-col sm:flex-row items-center gap-4 ${
          isDragging
            ? 'border-surface-teal bg-light-secondary-container/45'
            : 'border-light-outline-variant bg-light-surface hover:border-surface-teal/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Preview Square */}
        <div className="relative size-20 rounded-md overflow-hidden border border-light-outline-variant bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt="Profile preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-headline text-title-lg">
              {initials || '—'}
            </span>
          )}

          {uploading && (
            <div className="absolute inset-0 bg-deep-water/75 flex items-center justify-center">
              <Loader2 className="size-5 text-surface-teal animate-spin" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* Dropzone Copy & Actions */}
        <div className="flex-1 min-w-0 text-center sm:text-left flex flex-col gap-1">
          <div className="inline-flex items-center justify-center sm:justify-start gap-1.5 font-label text-label-sm text-light-on-surface">
            {uploading ? (
              <>
                <Loader2 className="size-4 text-light-primary animate-spin" aria-hidden="true" />
                <span>Optimizing & uploading…</span>
              </>
            ) : isDragging ? (
              <>
                <ImageUp className="size-4 text-surface-teal" aria-hidden="true" />
                <span>Drop photo to upload</span>
              </>
            ) : (
              <>
                <UploadCloud className="size-4 text-light-primary" aria-hidden="true" />
                <span>
                  {photoUrl ? 'Drop a new photo to replace' : 'Drag & drop photo here, or click to browse'}
                </span>
              </>
            )}
          </div>
          <span className="font-mono text-[11px] text-light-on-surface-variant">
            JPEG, PNG, or WebP · Auto-cropped to 512×512 · Remember to click Save below
          </span>
          {metaNote && (
            <span className="font-mono text-[11px] text-success">{metaNote}</span>
          )}
        </div>

        {/* Remove Photo Button */}
        {photoUrl && !uploading && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPhotoUrl('');
              setMetaNote(null);
            }}
            aria-label="Remove profile photo"
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-control border border-light-outline-variant bg-light-surface-container-low text-light-error font-label text-label-sm hover:bg-light-error/10 cursor-pointer"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {showManualUrl && (
        <input
          type="text"
          value={photoUrl}
          onChange={(e) => setPhotoUrl(e.target.value)}
          placeholder="/api/media/... or https://..."
          className="rounded-control border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-sm text-light-on-surface"
        />
      )}

      {error && (
        <p role="alert" className="font-body text-body-sm text-light-error">
          {error}
        </p>
      )}
    </div>
  ); 
} 