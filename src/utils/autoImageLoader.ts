import { findMatchingIllustration } from './illustrations';

export interface AutoLoadedImageOption {
  imageUrl: string;
  label: string;
  source: 'wikipedia' | 'wikimedia' | 'builtin' | 'fallback';
}

export interface AutoImageLookupResult {
  primary: AutoLoadedImageOption;
  options: AutoLoadedImageOption[];
  queryUsed: string;
  fromNetwork: boolean;
}

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_CACHE_ENTRIES = 120;
const clientCache = new Map<string, AutoImageLookupResult>();
const inFlightRequests = new Map<string, Promise<AutoImageLookupResult>>();

/**
 * Downscale a fetched raster data URL to a crisp, lightweight thumbnail (~260px max side)
 * so auto-loaded vocabulary images stay fast, offline-ready, and gentle on localStorage
 * and TXT database backups.
 */
async function compressRasterDataUrl(dataUrl: string, maxSide = 260): Promise<string> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return dataUrl;
  }
  if (!SAFE_DATA_IMAGE_RE.test(dataUrl)) {
    return dataUrl;
  }

  return new Promise(resolve => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve(dataUrl);
          return;
        }
        const scale = Math.min(1, maxSide / Math.max(w, h));
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        // Fill soft neutral white backdrop for JPEG conversion of non-alpha/semi-alpha thumbnails
        const isPng = dataUrl.startsWith('data:image/png');
        if (!isPng) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Prefer compact WebP when smaller; fallback to JPEG (or PNG if alpha likely)
        let compact = '';
        try {
          compact = canvas.toDataURL('image/webp', 0.82);
        } catch {
          compact = '';
        }
        if (!compact || !compact.startsWith('data:image/webp')) {
          compact = isPng
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.82);
        }
        resolve(compact && compact.length < dataUrl.length ? compact : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function buildBuiltinFallback(text: string): AutoImageLookupResult {
  const matched = findMatchingIllustration(text);
  const primary: AutoLoadedImageOption = matched.preset
    ? {
        imageUrl: matched.imageUrl,
        label: `Illustration: ${matched.preset.label}`,
        source: 'builtin',
      }
    : {
        imageUrl: matched.imageUrl,
        label: 'Generated letter badge',
        source: 'fallback',
      };
  return {
    primary,
    options: [primary],
    queryUsed: text.trim(),
    fromNetwork: false,
  };
}

/**
 * Automatically fetches relevant visual thumbnails for any vocabulary word or sentence
 * via the server proxy `/api/library/auto-image`, compresses them for offline persistence,
 * and appends any matching built-in vector illustration so users can switch freely.
 */
export async function autoLoadItemImage(
  text: string,
  options?: { limit?: number; bypassCache?: boolean; signal?: AbortSignal }
): Promise<AutoImageLookupResult> {
  const clean = text.trim().slice(0, 200);
  const fallback = buildBuiltinFallback(clean || 'star');
  if (clean.length < 2) {
    return fallback;
  }

  const limit = Math.max(1, Math.min(16, Math.round(options?.limit ?? 12)));
  const cacheKey = `${clean.toLowerCase()}::${limit}`;

  if (!options?.bypassCache) {
    const cached = clientCache.get(cacheKey);
    if (cached) return cached;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return fallback;
  }

  if (!options?.bypassCache) {
    const existing = inFlightRequests.get(cacheKey);
    if (existing) {
      if (!options?.signal) return existing;
      return new Promise((resolve, reject) => {
        if (options.signal?.aborted) {
          reject(new DOMException('Aborted', 'AbortError'));
          return;
        }
        const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
        options.signal?.addEventListener('abort', onAbort, { once: true });
        existing.then(
          res => {
            options.signal?.removeEventListener('abort', onAbort);
            resolve(res);
          },
          err => {
            options.signal?.removeEventListener('abort', onAbort);
            reject(err);
          }
        );
      });
    }
  }

  const task = (async (): Promise<AutoImageLookupResult> => {
    try {
      const resp = await fetch(
        `/api/library/auto-image?q=${encodeURIComponent(clean)}&limit=${limit}`,
        {
          headers: { Accept: 'application/json' },
          signal: options?.signal,
        }
      );
      if (!resp.ok) {
        return fallback;
      }
      const data = (await resp.json()) as {
        queryUsed?: string;
        candidates?: Array<{
          dataUrl?: string;
          label?: string;
          source?: 'wikipedia' | 'wikimedia';
        }>;
      };
      const rawCandidates = Array.isArray(data?.candidates) ? data.candidates : [];
      const validRaw = rawCandidates.filter(
        c => typeof c?.dataUrl === 'string' && SAFE_DATA_IMAGE_RE.test(c.dataUrl)
      );

      if (validRaw.length === 0) {
        return fallback;
      }

      const compressed = await Promise.all(
        validRaw.map(async c => {
          const compactUrl = await compressRasterDataUrl(c.dataUrl as string, 320);
          return {
            imageUrl: compactUrl,
            label: typeof c.label === 'string' && c.label.trim() ? c.label.trim() : clean,
            source: c.source === 'wikipedia' ? 'wikipedia' : 'wikimedia',
          } satisfies AutoLoadedImageOption;
        })
      );

      const combinedOptions: AutoLoadedImageOption[] = [...compressed];
      if (fallback.primary.source === 'builtin') {
        combinedOptions.push(fallback.primary);
      }

      const result: AutoImageLookupResult = {
        primary: compressed[0],
        options: combinedOptions,
        queryUsed: typeof data?.queryUsed === 'string' && data.queryUsed ? data.queryUsed : clean,
        fromNetwork: true,
      };

      if (clientCache.size >= MAX_CACHE_ENTRIES) {
        const oldest = clientCache.keys().next().value;
        if (oldest) clientCache.delete(oldest);
      }
      clientCache.set(cacheKey, result);
      return result;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      return fallback;
    }
  })();

  if (!options?.bypassCache) {
    inFlightRequests.set(cacheKey, task);
  }
  try {
    return await task;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

export function isAutoGeneratedPlaceholderImageName(imageName?: string | null): boolean {
  if (!imageName) return true;
  const lower = imageName.toLowerCase();
  return (
    lower.startsWith('auto-matched:') ||
    lower.startsWith('auto-generated') ||
    lower.startsWith('loading image')
  );
}
