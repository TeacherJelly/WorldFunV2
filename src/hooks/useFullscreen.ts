import { useState, useEffect, useCallback } from 'react';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenEnabled?: boolean;
  msFullscreenElement?: Element | null;
  msExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

export function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  return (
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.msFullscreenElement ||
    null
  );
}

export function isRootFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const fsEl = getFullscreenElement();
  return fsEl === document.documentElement || fsEl === document.body;
}

export async function enterFullscreenSafe(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  if (isRootFullscreen()) return true;
  const root = document.documentElement as FullscreenElement;

  try {
    if (typeof root.requestFullscreen === 'function') {
      await root.requestFullscreen();
    } else if (typeof root.webkitRequestFullscreen === 'function') {
      await root.webkitRequestFullscreen();
    } else if (typeof root.msRequestFullscreen === 'function') {
      await root.msRequestFullscreen();
    }
  } catch {
    // Ignore fullscreen denial in restricted iframes or unsupported browsers
  }
  return isRootFullscreen();
}

export async function exitFullscreenSafe(): Promise<void> {
  if (typeof document === 'undefined') return;
  if (!getFullscreenElement()) return;
  const doc = document as FullscreenDocument;

  try {
    if (typeof doc.exitFullscreen === 'function') {
      await doc.exitFullscreen();
    } else if (typeof doc.webkitExitFullscreen === 'function') {
      await doc.webkitExitFullscreen();
    } else if (typeof doc.msExitFullscreen === 'function') {
      await doc.msExitFullscreen();
    }
  } catch {
    // Ignore fullscreen exit errors
  }
}

/**
 * Ensures any active browser fullscreen session is attached to the root document
 * rather than a child element (such as an embedded game iframe), because elements
 * outside a fullscreen child are hidden behind the browser's CSS Top Layer.
 * When a child element is fullscreen, exits it first and tries to promote root
 * fullscreen so modals appear on top seamlessly.
 */
export async function ensureRootFullscreenForModal(): Promise<{
  exitedChild: boolean;
  promotedToRoot: boolean;
}> {
  const fsEl = getFullscreenElement();
  if (!fsEl || isRootFullscreen()) {
    return { exitedChild: false, promotedToRoot: isRootFullscreen() };
  }
  await exitFullscreenSafe();
  const promotedToRoot = await enterFullscreenSafe();
  return { exitedChild: true, promotedToRoot };
}

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => Boolean(getFullscreenElement()));

  useEffect(() => {
    const syncState = () => {
      setIsFullscreen(Boolean(getFullscreenElement()));
    };

    document.addEventListener('fullscreenchange', syncState);
    document.addEventListener('webkitfullscreenchange', syncState);
    document.addEventListener('MSFullscreenChange', syncState);
    return () => {
      document.removeEventListener('fullscreenchange', syncState);
      document.removeEventListener('webkitfullscreenchange', syncState);
      document.removeEventListener('MSFullscreenChange', syncState);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;

    try {
      if (getFullscreenElement()) {
        await exitFullscreenSafe();
      } else {
        await enterFullscreenSafe();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes or unsupported mobile browsers
    } finally {
      setIsFullscreen(Boolean(getFullscreenElement()));
    }
  }, []);

  return { isFullscreen, toggleFullscreen };
}
