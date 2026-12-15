import { useEffect, useState } from 'react';

export const INFINITY_LOGO_PATH = '/assets/aistudio/IMG-20261215-WA0000_3dd4a41a.jpg';

let cachedTransparentLogoUrl: string | null = null;
let logoProcessingPromise: Promise<string> | null = null;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function getTransparentLogoUrl(): Promise<string> {
  if (cachedTransparentLogoUrl) {
    return Promise.resolve(cachedTransparentLogoUrl);
  }
  if (logoProcessingPromise) {
    return logoProcessingPromise;
  }

  logoProcessingPromise = new Promise<string>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    img.onload = () => {
      try {
        const width = img.naturalWidth || 1086;
        const height = img.naturalHeight || 362;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          cachedTransparentLogoUrl = INFINITY_LOGO_PATH;
          resolve(INFINITY_LOGO_PATH);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const chroma = maxC - minC;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          // Key out only the neutral grey/white checkerboard background pixels
          // while preserving dark navy typography ("infinity") and all blue tones.
          if (chroma <= 16 && lum >= 108) {
            data[i + 3] = 0;
          } else if (lum >= 65 && chroma < 36) {
            const chromaFactor = clamp01((chroma - 16) / 20);
            const darkFactor = clamp01((108 - lum) / 43);
            const alphaFactor = Math.max(chromaFactor, darkFactor);
            data[i + 3] = Math.round(alphaFactor * 255);

            // Subtle edge decontamination so anti-aliased navy edges look crisp on white/blue surfaces
            if (alphaFactor > 0 && alphaFactor < 0.95 && b >= r) {
              const mix = 1 - alphaFactor;
              data[i] = Math.max(0, Math.round(r - mix * 35));
              data[i + 1] = Math.max(0, Math.round(g - mix * 30));
              data[i + 2] = Math.max(0, Math.round(b - mix * 18));
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const outputUrl = canvas.toDataURL('image/png');
        cachedTransparentLogoUrl = outputUrl;
        resolve(outputUrl);
      } catch {
        cachedTransparentLogoUrl = INFINITY_LOGO_PATH;
        resolve(INFINITY_LOGO_PATH);
      }
    };

    img.onerror = () => {
      cachedTransparentLogoUrl = INFINITY_LOGO_PATH;
      resolve(INFINITY_LOGO_PATH);
    };

    img.src = INFINITY_LOGO_PATH;
  });

  return logoProcessingPromise;
}

interface BrandLogoProps {
  className?: string;
  alt?: string;
  priority?: boolean;
}

export function BrandLogo({
  className = 'h-10 w-auto',
  alt = 'Infinity Eyewear official logo',
  priority = false,
}: BrandLogoProps) {
  const [src, setSrc] = useState<string | null>(cachedTransparentLogoUrl);

  useEffect(() => {
    let active = true;
    if (cachedTransparentLogoUrl) {
      setSrc(cachedTransparentLogoUrl);
      return;
    }

    getTransparentLogoUrl().then((url) => {
      if (active) {
        setSrc(url);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <img
      src={src ?? INFINITY_LOGO_PATH}
      alt={alt}
      width={1086}
      height={362}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={`aspect-[3/1] object-contain select-none transition-opacity duration-150 ${
        src ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
}
