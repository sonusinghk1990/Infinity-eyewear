import { ImagePlus, Loader2 } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText,
}: ImageUploadFieldProps) {
  const { adminFetch } = useAdminAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be 5 MB or smaller.');
      return;
    }

    setUploadError('');
    setIsUploading(true);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await adminFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64: dataUrl,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        setUploadError(result.error || 'Image upload failed.');
      } else if (result.url) {
        onChange(result.url);
      }
    } catch {
      setUploadError('Upload failed. Please check your connection.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#111111]">{label}</label>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/... or /src/assets/images/..."
          className="flex-1 rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none min-h-[42px]"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#2563EB] bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] disabled:opacity-60 transition-colors cursor-pointer min-h-[42px] whitespace-nowrap"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isUploading ? 'Uploading...' : 'Upload Image'}</span>
        </button>
      </div>

      {helperText && <p className="text-xs text-[#71717A]">{helperText}</p>}
      {uploadError && <p className="text-xs font-medium text-[#DC2626]">{uploadError}</p>}

      {value && (
        <div className="mt-2 h-24 w-36 overflow-hidden rounded-lg border border-black/10 bg-[#F7F6F5]">
          <img
            src={value}
            alt="Preview"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
