export function getAppAssetUrlCandidates(relativePath: string): string[] {
  const clean = relativePath.replace(/^\/+/, '');
  const candidates: string[] = [];
  const add = (url: string) => {
    if (url && !candidates.includes(url)) {
      candidates.push(url);
    }
  };

  if (typeof window !== 'undefined') {
    const rawBase = (import.meta.env.BASE_URL || './').trim();
    if (rawBase && rawBase !== './' && rawBase !== '.') {
      const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
      try {
        add(new URL(clean, new URL(normalizedBase, window.location.origin)).toString());
      } catch {
        add(`${normalizedBase}${clean}`);
      }
    }

    const host = window.location.hostname.toLowerCase();
    if (host.endsWith('.github.io')) {
      const firstSeg = window.location.pathname.split('/').filter(Boolean)[0];
      if (firstSeg && !firstSeg.includes('.')) {
        add(`${window.location.origin}/${firstSeg}/${clean}`);
      }
    }

    const dirPath = window.location.pathname.endsWith('/')
      ? window.location.pathname
      : window.location.pathname.includes('.')
        ? window.location.pathname.replace(/\/[^/]*$/, '/')
        : `${window.location.pathname}/`;
    add(`${window.location.origin}${dirPath}${clean}`);
  }

  add(`./${clean}`);
  add(`/${clean}`);
  return candidates;
}

export function resolveAppAssetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  if (typeof window === 'undefined') {
    return `/${clean}`;
  }
  const rawBase = (import.meta.env.BASE_URL || './').trim();
  if (rawBase && rawBase !== './' && rawBase !== '.') {
    const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
    try {
      return new URL(clean, new URL(normalizedBase, window.location.origin)).toString();
    } catch {
      return `${normalizedBase}${clean}`;
    }
  }
  const dirPath = window.location.pathname.endsWith('/')
    ? window.location.pathname
    : window.location.pathname.includes('.')
      ? window.location.pathname.replace(/\/[^/]*$/, '/')
      : `${window.location.pathname}/`;
  return `${window.location.origin}${dirPath}${clean}`;
}
