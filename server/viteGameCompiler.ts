import crypto from 'crypto';
import fs from 'fs/promises';
import { existsSync, readFileSync, statSync } from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';
import {
  type VfsAssetEntry,
  escapeInlineScript,
  escapeInlineStyle,
  getFileExtension,
  guessMimeType,
  injectRuntimeShimIntoHtml,
  resolveVirtualPath,
  sanitizeRelativeGamePath,
  shouldSkipProjectPath,
  stripCommonRootFolder,
} from '../src/utils/gameRuntimeShim.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HOST_ROOT = path.resolve(__dirname, '..');
const HOST_NODE_MODULES = path.resolve(HOST_ROOT, 'node_modules');
const hostRequire = createRequire(import.meta.url);

export interface IncomingProjectFile {
  path: string;
  content: string;
  encoding: 'utf8' | 'base64';
  mimeType?: string;
}

export interface CompileViteRequest {
  files: IncomingProjectFile[];
  preferPrebuiltDist?: boolean;
  fallbackTitle?: string;
}

export interface CompileViteResponse {
  bundleHtml: string;
  detectedTitle?: string;
  detectedDescription?: string;
  fileCount: number;
  bundleSizeBytes: number;
  externalDependencies: string[];
  warnings: string[];
  compilerEngine: 'esbuild-server' | 'static-packager';
  availability: 'offline' | 'hybrid';
  entryUsed: string;
}

const MAX_FILES = 450;
const MAX_TOTAL_BYTES = 45 * 1024 * 1024; // 45 MB uncompressed
const MAX_SINGLE_FILE_BYTES = 18 * 1024 * 1024;

// Packages installed in the host workspace that we can safely bundle 100% OFFLINE
const HOST_OFFLINE_PACKAGES = new Set([
  'react',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  'react-dom',
  'react-dom/client',
  'react-dom/server',
  'lucide-react',
  'canvas-confetti',
  'motion',
  'motion/react',
  'motion/mini',
  'framer-motion',
]);

// Known pure non-React npm packages that do not touch React hooks/context
const NON_REACT_PACKAGES = new Set([
  'three',
  'phaser',
  'matter-js',
  'howler',
  'tone',
  'gsap',
  'p5',
  'd3',
  'pixi.js',
  'zod',
  'lodash',
  'lodash-es',
  'uuid',
  'nanoid',
  'simplex-noise',
  'date-fns',
  'dayjs',
  'marked',
  'dompurify',
  'chart.js',
  'papaparse',
  'jszip',
  'cannon-es',
  'planck',
  'planck-js',
  'box2d',
  'babylonjs',
  '@babylonjs/core',
  'seedrandom',
  'chroma-js',
  'tinycolor2',
  'animejs',
  'confetti',
  'canvas-confetti',
  'idb',
  'localforage',
  'axios',
  'chess.js',
  'expr-eval',
  'mathjs',
]);

const VALID_NPM_SPECIFIER_RE =
  /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*(\/[a-zA-Z0-9._\-\/]+)?$/;

const SOURCE_RESOLVE_EXTS = [
  '.tsx',
  '.ts',
  '.jsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
];

const DATAURL_EXTS = new Set([
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'avif',
  'bmp',
  'ico',
  'svg',
  'mp3',
  'wav',
  'ogg',
  'm4a',
  'aac',
  'flac',
  'opus',
  'mp4',
  'webm',
  'ogv',
  'woff',
  'woff2',
  'ttf',
  'otf',
  'eot',
  'wasm',
  'glb',
  'gltf',
  'bin',
]);

const TEXT_ASSET_EXTS = new Set([
  'txt',
  'md',
  'csv',
  'xml',
  'glsl',
  'vert',
  'frag',
  'wgsl',
  'atlas',
  'fnt',
  'tmx',
  'yaml',
  'yml',
]);

function assertInsideDir(baseDir: string, targetPath: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  if (
    resolvedTarget !== resolvedBase &&
    !resolvedTarget.startsWith(resolvedBase + path.sep)
  ) {
    throw new Error(`Unsafe file path rejected: ${targetPath}`);
  }
  return resolvedTarget;
}

function getBasePackageName(specifier: string): string {
  if (specifier.startsWith('@')) {
    const parts = specifier.split('/');
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split('/')[0];
}

function stripJsonComments(input: string): string {
  let out = '';
  let inString = false;
  let quote = '';
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];
    if (inString) {
      out += ch;
      if (ch === '\\' && i + 1 < input.length) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) inString = false;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = true;
      quote = ch;
      out += ch;
      i++;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < input.length && input[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i + 1 < input.length && !(input[i] === '*' && input[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  // Remove trailing commas before } or ]
  return out.replace(/,\s*([}\]])/g, '$1');
}

function tryResolveLocalFile(projectDir: string, candidateAbs: string): string | null {
  let safe: string;
  try {
    safe = assertInsideDir(projectDir, candidateAbs);
  } catch {
    return null;
  }

  const checkFile = (p: string): string | null => {
    try {
      const checked = assertInsideDir(projectDir, p);
      if (existsSync(checked) && statSync(checked).isFile()) return checked;
    } catch {
      return null;
    }
    return null;
  };

  const direct = checkFile(safe);
  if (direct) return direct;

  // TypeScript ESM style: import './foo.js' when actual file is './foo.ts' or './foo.tsx'
  if (/\.(m?js|cjs|jsx)$/i.test(safe)) {
    const stem = safe.replace(/\.(m?js|cjs|jsx)$/i, '');
    for (const ext of ['.tsx', '.ts', '.jsx', '.js']) {
      const hit = checkFile(stem + ext);
      if (hit) return hit;
    }
  }

  for (const ext of SOURCE_RESOLVE_EXTS) {
    const hit = checkFile(safe + ext);
    if (hit) return hit;
  }

  if (existsSync(safe) && statSync(safe).isDirectory()) {
    for (const ext of SOURCE_RESOLVE_EXTS) {
      const hit = checkFile(path.join(safe, 'index' + ext));
      if (hit) return hit;
    }
  }
  return null;
}

function fileToDataUrl(absPath: string): string {
  const buf = readFileSync(absPath);
  const mime = guessMimeType(absPath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function rewriteCssUrlsInline(
  css: string,
  cssRelPath: string,
  projectDir: string
): string {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, _q, rawUrl) => {
    const trimmed = String(rawUrl || '').trim();
    if (
      !trimmed ||
      trimmed.startsWith('data:') ||
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('#') ||
      /^(?:https?:)?\/\//i.test(trimmed)
    ) {
      return full;
    }
    const cleanRef = trimmed.split('?')[0].split('#')[0];
    const candidates: string[] = [];
    if (cleanRef.startsWith('/')) {
      candidates.push(path.join(projectDir, 'public', cleanRef.slice(1)));
      candidates.push(path.join(projectDir, cleanRef.slice(1)));
    } else {
      const resolved = resolveVirtualPath(cssRelPath, cleanRef);
      if (resolved) {
        candidates.push(path.join(projectDir, resolved));
      }
      candidates.push(path.join(projectDir, 'public', cleanRef.replace(/^\.?\//, '')));
    }
    for (const cand of candidates) {
      try {
        const safe = assertInsideDir(projectDir, cand);
        if (existsSync(safe) && statSync(safe).isFile()) {
          return `url("${fileToDataUrl(safe)}")`;
        }
      } catch {
        // Ignore outside paths
      }
    }
    return full;
  });
}

function extractTitleFromHtml(html: string): string | undefined {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const t = m?.[1]?.replace(/\s+/g, ' ').trim();
  if (!t || /^vite\s*\+\s*react/i.test(t) || t.toLowerCase() === 'document') {
    return undefined;
  }
  return t.slice(0, 100);
}

function prettifyPackageName(name?: string): string | undefined {
  if (!name || typeof name !== 'string') return undefined;
  const clean = name.replace(/^@[^/]+\//, '').trim();
  if (!clean || clean === 'vite-project' || clean === 'react-example' || clean === 'app') {
    return undefined;
  }
  return clean
    .split(/[-_]+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
    .slice(0, 100);
}

/**
 * Package a static HTML site or pre-built Vite `dist/` directory into a single
 * self-contained offline HTML file with VFS asset resolution.
 */
async function packageStaticDirectory(
  baseDir: string,
  relPaths: string[],
  fallbackTitle?: string
): Promise<CompileViteResponse> {
  const warnings: string[] = [];
  const fileSet = new Set(relPaths);
  const indexRel =
    relPaths.find(p => p.toLowerCase() === 'index.html') ||
    relPaths.find(p => p.toLowerCase() === 'index.htm') ||
    relPaths.find(p => p.toLowerCase().endsWith('.html')) ||
    relPaths.find(p => p.toLowerCase().endsWith('.htm'));

  if (!indexRel) {
    throw new Error('No HTML entry file (index.html) found in uploaded bundle.');
  }

  const indexAbs = assertInsideDir(baseDir, path.join(baseDir, indexRel));
  let html = await fs.readFile(indexAbs, 'utf8');
  const detectedTitle = extractTitleFromHtml(html) || fallbackTitle;
  const inlinedFiles = new Set<string>([indexRel]);

  const resolveRel = (rawRef: string): string | null => {
    const clean = rawRef.trim().split('?')[0].split('#')[0];
    if (!clean || /^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|\/\/|#)/.test(clean)) return null;
    const direct = resolveVirtualPath(indexRel, clean);
    if (direct && fileSet.has(direct)) return direct;
    const stripped = clean.replace(/^\.?\//, '');
    if (fileSet.has(stripped)) return stripped;
    // Case-insensitive match fallback
    const low = (direct || stripped).toLowerCase();
    for (const f of relPaths) {
      if (f.toLowerCase() === low) return f;
    }
    return null;
  };

  // Remove modulepreload links pointing to local chunks (they'll be inlined/bundled)
  html = html.replace(
    /<link\b[^>]*rel\s*=\s*["']modulepreload["'][^>]*href\s*=\s*["']([^"']+)["'][^>]*\/?>/gi,
    (full, href) => (resolveRel(href) ? '' : full)
  );

  // Inline local <link rel="stylesheet" href="...">
  html = html.replace(
    /<link\b([^>]*?)href\s*=\s*["']([^"']+)["']([^>]*?)\/?>/gi,
    (full, before, href, after) => {
      const attrs = `${before} ${after}`;
      const isStylesheet = /rel\s*=\s*["'][^"']*stylesheet[^"']*["']/i.test(attrs);
      const isIcon = /rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(attrs);
      const matched = resolveRel(href);
      if (!matched) return full;
      const abs = assertInsideDir(baseDir, path.join(baseDir, matched));
      if (isStylesheet) {
        inlinedFiles.add(matched);
        const cssRaw = readFileSync(abs, 'utf8');
        const rewritten = rewriteCssUrlsInline(cssRaw, matched, baseDir);
        return `<style data-inlined="${matched}">${escapeInlineStyle(rewritten)}</style>`;
      }
      if (isIcon) {
        return `<link${before}href="${fileToDataUrl(abs)}"${after}>`;
      }
      return full;
    }
  );

  // Bundle or inline local <script src="...">
  const scriptMatches: Array<{ full: string; attrs: string; src: string }> = [];
  html.replace(
    /<script\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*?)>\s*<\/script>/gi,
    (full, before, src, after) => {
      scriptMatches.push({ full, attrs: `${before} ${after}`, src });
      return full;
    }
  );

  for (const sm of scriptMatches) {
    const matched = resolveRel(sm.src);
    if (!matched) continue;
    const isModule = /\btype\s*=\s*["']module["']/i.test(sm.attrs);
    const abs = assertInsideDir(baseDir, path.join(baseDir, matched));
    inlinedFiles.add(matched);

    let jsCode = readFileSync(abs, 'utf8');
    if (isModule) {
      // Bundle ES module + any local dynamic/static sibling chunks with esbuild
      try {
        const bundled = await esbuild.build({
          entryPoints: [abs],
          bundle: true,
          write: false,
          format: 'iife',
          target: ['es2020'],
          platform: 'browser',
          logLevel: 'silent',
          plugins: [
            {
              name: 'static-dist-resolver',
              setup(build) {
                build.onResolve({ filter: /^\// }, args => {
                  const candidate = tryResolveLocalFile(baseDir, path.join(baseDir, args.path.slice(1)));
                  if (candidate) return { path: candidate };
                  return undefined;
                });
                build.onResolve({ filter: /^https?:\/\// }, args => ({
                  path: args.path,
                  external: true,
                }));
              },
            },
          ],
          loader: Object.fromEntries([
            ...[...DATAURL_EXTS].map(ext => [`.${ext}`, 'dataurl' as const]),
            ...[...TEXT_ASSET_EXTS].map(ext => [`.${ext}`, 'text' as const]),
          ]),
        });
        if (bundled.outputFiles?.[0]?.text) {
          jsCode = bundled.outputFiles[0].text;
          html = html.replace(
            sm.full,
            () => `<script>${escapeInlineScript(jsCode)}</script>`
          );
          continue;
        }
      } catch {
        // Fallback: keep as inline module script
      }
      html = html.replace(
        sm.full,
        () => `<script type="module">${escapeInlineScript(jsCode)}</script>`
      );
    } else {
      html = html.replace(
        sm.full,
        () => `<script>${escapeInlineScript(jsCode)}</script>`
      );
    }
  }

  // Inline static <img src>, <audio src>, <video src>, <source src>
  html = html.replace(
    /<(img|audio|video|source)\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*?)>/gi,
    (full, tag, before, src, after) => {
      const matched = resolveRel(src);
      if (!matched) return full;
      const abs = assertInsideDir(baseDir, path.join(baseDir, matched));
      return `<${tag}${before}src="${fileToDataUrl(abs)}"${after}>`;
    }
  );

  // Add all remaining binary/data assets into the offline VFS bridge
  const vfsAssets: Record<string, VfsAssetEntry> = {};
  for (const rel of relPaths) {
    if (inlinedFiles.has(rel)) continue;
    const ext = getFileExtension(rel);
    if (ext === 'map') continue; // Skip source maps to keep bundle lean
    const abs = assertInsideDir(baseDir, path.join(baseDir, rel));
    const buf = readFileSync(abs);
    vfsAssets[rel] = {
      mime: guessMimeType(rel),
      b64: buf.toString('base64'),
    };
  }

  const finalHtml = injectRuntimeShimIntoHtml(html, vfsAssets);
  return {
    bundleHtml: finalHtml,
    detectedTitle,
    fileCount: relPaths.length,
    bundleSizeBytes: Buffer.byteLength(finalHtml, 'utf8'),
    externalDependencies: [],
    warnings,
    compilerEngine: 'static-packager',
    availability: 'offline',
    entryUsed: indexRel,
  };
}

/**
 * Compile Tailwind CSS v4 (and rewritten v3 directives) offline using
 * @tailwindcss/node + @tailwindcss/oxide with strict projectDir confinement.
 */
async function compileTailwindOffline(
  rawCssBlocks: string[],
  projectDir: string,
  allTextContents: string[],
  forceIncludeTailwind: boolean,
  warnings: string[]
): Promise<string> {
  const combinedRaw = rawCssBlocks.join('\n\n');
  const hasTwV4 = /@import\s+['"]tailwindcss(?:\/[^'"]*)?['"]\s*;/i.test(combinedRaw);
  const hasTwV3 = /@tailwind\s+(?:base|components|utilities)\s*;/i.test(combinedRaw);

  if (!hasTwV4 && !hasTwV3 && !forceIncludeTailwind) {
    return combinedRaw;
  }

  try {
    const twNode = await import('@tailwindcss/node');
    const oxide = await import('@tailwindcss/oxide');

    // Normalize Tailwind v3 directives into Tailwind v4 single @import
    let normalizedCss = combinedRaw;
    if (hasTwV3 && !hasTwV4) {
      let insertedImport = false;
      normalizedCss = normalizedCss.replace(
        /@tailwind\s+(?:base|components|utilities)\s*;/gi,
        () => {
          if (!insertedImport) {
            insertedImport = true;
            return '@import "tailwindcss";';
          }
          return '';
        }
      );
    } else if (!hasTwV4 && forceIncludeTailwind) {
      normalizedCss = `@import "tailwindcss";\n\n${normalizedCss}`;
    }

    // If user code toggles `.dark` class and doesn't define custom-variant dark, add it cleanly
    const usesDarkClasses = allTextContents.some(t => /\bdark:[a-z0-9_-]/i.test(t));
    const hasCustomVariantDark = /@custom-variant\s+dark\b/i.test(normalizedCss);
    if (usesDarkClasses && !hasCustomVariantDark) {
      normalizedCss = normalizedCss.replace(
        /@import\s+['"]tailwindcss['"]\s*;/i,
        '@import "tailwindcss";\n@custom-variant dark (&:where(.dark, .dark *));'
      );
    }

    // Remove unsupported @plugin / @config JS directives and tw-animate-css imports safely (never execute user JS on server)
    normalizedCss = normalizedCss.replace(
      /@(?:plugin|config)\s+[^;]+;/gi,
      () => {
        warnings.push('Skipped custom JS Tailwind plugin/config directive for safe compilation.');
        return '';
      }
    );
    normalizedCss = normalizedCss.replace(
      /@import\s+['"]tw-animate-css['"]\s*;/gi,
      ''
    );

    const twBase = path.resolve(HOST_NODE_MODULES, 'tailwindcss');
    const resolvedProjectDir = path.resolve(projectDir);

    const compiler = await twNode.compile(normalizedCss, {
      base: resolvedProjectDir,
      onDependency: () => {},
      customCssResolver: async (id: string, base: string) => {
        if (id === 'tailwindcss' || id.startsWith('tailwindcss/')) {
          const sub = id === 'tailwindcss' ? 'index.css' : id.slice('tailwindcss/'.length);
          return assertInsideDir(
            twBase,
            path.join(twBase, sub.endsWith('.css') ? sub : `${sub}.css`)
          );
        }
        const resolvedBase = path.resolve(base || resolvedProjectDir);
        const isInsideTw =
          resolvedBase === twBase || resolvedBase.startsWith(`${twBase}${path.sep}`);
        if (isInsideTw && (id.startsWith('./') || id.startsWith('../'))) {
          return assertInsideDir(twBase, path.resolve(resolvedBase, id));
        }
        if (id.startsWith('./') || id.startsWith('../')) {
          const safeBase = assertInsideDir(resolvedProjectDir, resolvedBase);
          return assertInsideDir(resolvedProjectDir, path.resolve(safeBase, id));
        }
        // Reject any external or bare filesystem stylesheet outside projectDir/tailwindcss
        throw new Error(`Disallowed stylesheet import "${id}".`);
      },
      customJsResolver: async (id: string) => {
        throw new Error(`External Tailwind JS module "${id}" is disabled for security.`);
      },
    });

    // Scan all files inside projectDir for utility class candidates
    const candidateSet = new Set<string>();
    try {
      const scanner = new oxide.Scanner({
        sources: [{ base: projectDir, pattern: '**/*', negated: false }],
      });
      for (const c of scanner.scan()) {
        candidateSet.add(c);
      }
    } catch {
      // Fallback to token extraction below
    }

    // Supplement with regex token extraction so dynamic/template tokens are captured
    const tokenRe = /[A-Za-z0-9_!@:\-\[\]\/.#%(),]+/g;
    for (const text of allTextContents) {
      let m: RegExpExecArray | null;
      while ((m = tokenRe.exec(text)) !== null) {
        const tok = m[0];
        if (tok.length >= 2 && tok.length <= 96) {
          candidateSet.add(tok);
        }
      }
    }

    const builtCss = compiler.build([...candidateSet]);
    try {
      const optimized = twNode.optimize(builtCss, { minify: true });
      return optimized.code;
    } catch {
      return builtCss;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    warnings.push(`Tailwind CSS fallback used (${msg.slice(0, 120)}).`);
    // Return cleaned custom CSS without raw @import "tailwindcss" error
    return combinedRaw
      .replace(/@import\s+['"]tailwindcss(?:\/[^'"]*)?['"]\s*;/gi, '')
      .replace(/@tailwind\s+(?:base|components|utilities)\s*;/gi, '');
  }
}

function buildClsxShim(): string {
  return `
function toVal(mix) {
  var k, y, str = '';
  if (typeof mix === 'string' || typeof mix === 'number') {
    str += mix;
  } else if (typeof mix === 'object' && mix !== null) {
    if (Array.isArray(mix)) {
      for (k = 0; k < mix.length; k++) {
        if (mix[k] && (y = toVal(mix[k]))) {
          if (str) str += ' ';
          str += y;
        }
      }
    } else {
      for (k in mix) {
        if (mix[k]) {
          if (str) str += ' ';
          str += k;
        }
      }
    }
  }
  return str;
}
export function clsx() {
  var i = 0, tmp, x, str = '';
  while (i < arguments.length) {
    if ((tmp = arguments[i++]) && (x = toVal(tmp))) {
      if (str) str += ' ';
      str += x;
    }
  }
  return str;
}
export default clsx;
`;
}

function buildTailwindMergeShim(): string {
  return `
function flatten(args) {
  var out = [];
  for (var i = 0; i < args.length; i++) {
    var a = args[i];
    if (!a) continue;
    if (typeof a === 'string') out.push(a);
    else if (Array.isArray(a)) out.push(flatten(a));
  }
  return out.join(' ');
}
function groupKey(cls) {
  var parts = cls.split(':');
  var base = parts.pop() || '';
  var prefix = parts.join(':');
  if (/^(p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|w|h|min-w|max-w|min-h|max-h|gap|gap-x|gap-y|inset|top|right|bottom|left|z|opacity|duration|delay|scale|rotate|translate-x|translate-y|order|col-span|row-span|grid-cols|grid-rows|basis|grow|shrink|leading|tracking|indent|stroke|fill)-/.test(base)) {
    return prefix + ':' + base.split('-')[0] + (base.startsWith('min-') || base.startsWith('max-') || base.startsWith('gap-') || base.startsWith('col-') || base.startsWith('row-') || base.startsWith('grid-') || base.startsWith('translate-') ? '-' + base.split('-')[1] : '');
  }
  if (/^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|table|hidden|contents)$/.test(base)) return prefix + ':display';
  if (/^(static|fixed|absolute|relative|sticky)$/.test(base)) return prefix + ':position';
  if (/^text-(left|center|right|justify|start|end)$/.test(base)) return prefix + ':text-align';
  if (/^text-(xs|sm|base|lg|xl|[2-9]xl|\\[\\d)/.test(base)) return prefix + ':font-size';
  if (/^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(base)) return prefix + ':font-weight';
  if (/^justify-(normal|start|end|center|between|around|evenly|stretch)$/.test(base)) return prefix + ':justify';
  if (/^items-(start|end|center|baseline|stretch)$/.test(base)) return prefix + ':items';
  return prefix + ':exact:' + base;
}
export function twMerge() {
  var tokens = flatten(arguments).trim().split(/\\s+/).filter(Boolean);
  var map = new Map();
  for (var i = 0; i < tokens.length; i++) {
    var t = tokens[i];
    var k = groupKey(t);
    map.delete(k);
    map.set(k, t);
  }
  return Array.from(map.values()).join(' ');
}
export function twJoin() {
  return flatten(arguments).trim().split(/\\s+/).filter(Boolean).join(' ');
}
export function extendTailwindMerge() { return twMerge; }
export function createTailwindMerge() { return twMerge; }
export default twMerge;
`;
}

function scopeCssModule(
  css: string,
  relPath: string
): { scopedCss: string; classMap: Record<string, string> } {
  const hash = crypto.createHash('sha1').update(relPath).digest('hex').slice(0, 6);
  const classMap: Record<string, string> = {};
  // Replace class selectors outside quotes/values (conservative matching on selector names)
  const scopedCss = css.replace(/\.([A-Za-z_-][A-Za-z0-9_-]*)(?![^{]*;)/g, (full, name) => {
    if (/^\d/.test(name)) return full;
    const mapped = `${name}_${hash}`;
    classMap[name] = mapped;
    return `.${mapped}`;
  });
  return { scopedCss, classMap };
}

function resolveHostPackagePath(specifier: string): string | null {
  try {
    const mapped = specifier === 'framer-motion' ? 'motion/react' : specifier;
    return hostRequire.resolve(mapped, { paths: [HOST_ROOT] });
  } catch {
    return null;
  }
}

function buildEsmShUrl(specifier: string, pkgDeps: Record<string, string>): string {
  const baseName = getBasePackageName(specifier);
  const subpath = specifier.slice(baseName.length); // '' or '/sub/path'
  const rawVer = pkgDeps[baseName];
  const cleanVer = rawVer
    ? rawVer.replace(/^[\^~>=<\s]+/, '').split(/\s+/)[0]
    : '';
  const validVer = cleanVer && /^[0-9A-Za-z._-]+$/.test(cleanVer) ? `@${cleanVer}` : '';
  return `https://esm.sh/${baseName}${validVer}${subpath}`;
}

export async function compileViteOrHtmlProject(
  req: CompileViteRequest
): Promise<CompileViteResponse> {
  if (!Array.isArray(req.files) || req.files.length === 0) {
    throw new Error('No project files were provided.');
  }
  if (req.files.length > MAX_FILES) {
    throw new Error(`Too many files (${req.files.length}). Maximum allowed is ${MAX_FILES} files.`);
  }

  // 1. Sanitize paths & filter out node_modules / .git / OS clutter
  const sanitized: Array<{ path: string; buf: Buffer; isUtf8: boolean }> = [];
  let totalBytes = 0;
  const seenPaths = new Set<string>();

  for (const f of req.files) {
    if (!f || typeof f.path !== 'string' || typeof f.content !== 'string') continue;
    if (shouldSkipProjectPath(f.path)) continue;
    const safeRel = sanitizeRelativeGamePath(f.path);
    if (!safeRel) continue;
    if (seenPaths.has(safeRel)) continue;

    const isUtf8 = f.encoding === 'utf8';
    const buf = isUtf8 ? Buffer.from(f.content, 'utf8') : Buffer.from(f.content, 'base64');
    if (buf.byteLength > MAX_SINGLE_FILE_BYTES) {
      throw new Error(`File "${safeRel}" exceeds the 18 MB single-file size limit.`);
    }
    totalBytes += buf.byteLength;
    if (totalBytes > MAX_TOTAL_BYTES) {
      throw new Error('Total project size exceeds the 45 MB limit (make sure node_modules is excluded).');
    }

    seenPaths.add(safeRel);
    sanitized.push({ path: safeRel, buf, isUtf8 });
  }

  if (sanitized.length === 0) {
    throw new Error('No valid game files remained after filtering system files.');
  }

  const normalizedFiles = stripCommonRootFolder(sanitized);
  const relPaths = normalizedFiles.map(f => f.path);

  // 2. Write files to an isolated temporary workspace with strict path confinement
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'wf-vite-game-'));
  try {
    for (const f of normalizedFiles) {
      const target = assertInsideDir(tempRoot, path.join(tempRoot, f.path));
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, f.buf);
    }

    const fileSet = new Set(relPaths);

    // Check for pre-built dist/ folder
    const distFiles = relPaths
      .filter(p => p.startsWith('dist/'))
      .map(p => p.slice('dist/'.length));
    const hasDistIndex = distFiles.some(p => p.toLowerCase() === 'index.html');

    const hasTsOrJsxSource = relPaths.some(p => {
      if (p.startsWith('dist/')) return false;
      const ext = getFileExtension(p);
      if (ext !== 'ts' && ext !== 'tsx' && ext !== 'jsx') return false;
      const lower = p.toLowerCase();
      return (
        !lower.endsWith('.d.ts') &&
        lower !== 'vite.config.ts' &&
        lower !== 'vitest.config.ts' &&
        lower !== 'tailwind.config.ts' &&
        lower !== 'postcss.config.ts' &&
        lower !== 'eslint.config.ts'
      );
    });

    if (req.preferPrebuiltDist && hasDistIndex) {
      return await packageStaticDirectory(
        assertInsideDir(tempRoot, path.join(tempRoot, 'dist')),
        distFiles,
        req.fallbackTitle
      );
    }

    // If there's a root index.html and NO TS/TSX/JSX sources (e.g. uploaded dist/ directly or HTML game)
    const rootIndexHtml = relPaths.find(
      p => p.toLowerCase() === 'index.html' || p.toLowerCase() === 'index.htm'
    );
    if (!hasTsOrJsxSource) {
      if (rootIndexHtml) {
        return await packageStaticDirectory(tempRoot, relPaths, req.fallbackTitle);
      }
      if (hasDistIndex) {
        return await packageStaticDirectory(
          assertInsideDir(tempRoot, path.join(tempRoot, 'dist')),
          distFiles,
          req.fallbackTitle
        );
      }
      const anyHtml = relPaths.find(p => /\.(html?|HTM[L]?)$/.test(p));
      if (anyHtml) {
        return await packageStaticDirectory(tempRoot, relPaths, req.fallbackTitle);
      }
    }

    // 3. Parse package.json & tsconfig.json metadata safely (never execute JS configs!)
    const warnings: string[] = [];
    let pkgName: string | undefined;
    let pkgDesc: string | undefined;
    const pkgDeps: Record<string, string> = {};

    if (fileSet.has('package.json')) {
      try {
        const pkg = JSON.parse(
          await fs.readFile(assertInsideDir(tempRoot, path.join(tempRoot, 'package.json')), 'utf8')
        ) as {
          name?: string;
          description?: string;
          dependencies?: Record<string, string>;
          devDependencies?: Record<string, string>;
        };
        pkgName = pkg.name;
        pkgDesc = typeof pkg.description === 'string' ? pkg.description.trim().slice(0, 260) : undefined;
        Object.assign(pkgDeps, pkg.devDependencies || {}, pkg.dependencies || {});
      } catch {
        warnings.push('Could not parse package.json; using automatic defaults.');
      }
    }

    // Read tsconfig.json path aliases
    const aliasRules: Array<{ prefix: string; targetDir: string }> = [];
    for (const tsCfgName of ['tsconfig.app.json', 'tsconfig.json']) {
      if (!fileSet.has(tsCfgName)) continue;
      try {
        const raw = await fs.readFile(
          assertInsideDir(tempRoot, path.join(tempRoot, tsCfgName)),
          'utf8'
        );
        const parsed = JSON.parse(stripJsonComments(raw)) as {
          compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
        };
        const baseUrl = parsed.compilerOptions?.baseUrl || '.';
        const pathsMap = parsed.compilerOptions?.paths || {};
        for (const [pattern, targets] of Object.entries(pathsMap)) {
          if (!Array.isArray(targets) || targets.length === 0) continue;
          const prefix = pattern.replace(/\*$/, '');
          const targetRel = targets[0].replace(/\*$/, '');
          const resolvedTarget = path.resolve(tempRoot, baseUrl, targetRel);
          try {
            aliasRules.push({
              prefix,
              targetDir: assertInsideDir(tempRoot, resolvedTarget),
            });
          } catch {
            // Skip aliases escaping project dir
          }
        }
      } catch {
        // Ignore malformed tsconfig
      }
    }
    // Always add smart default `@/` and `~/` aliases if not overridden
    const hasSrcDir = relPaths.some(p => p.startsWith('src/'));
    if (!aliasRules.some(a => a.prefix === '@/')) {
      aliasRules.push({
        prefix: '@/',
        targetDir: hasSrcDir ? path.join(tempRoot, 'src') : tempRoot,
      });
      if (hasSrcDir) {
        aliasRules.push({ prefix: '@/', targetDir: tempRoot });
      }
    }
    if (!aliasRules.some(a => a.prefix === '~/')) {
      aliasRules.push({
        prefix: '~/',
        targetDir: hasSrcDir ? path.join(tempRoot, 'src') : tempRoot,
      });
    }

    // 4. Inspect index.html (if present) and locate the JS/TS/React entry point
    let baseHtml = '';
    let htmlTitle: string | undefined;
    let htmlHadTailwindCdn = false;
    let htmlScriptTagToReplace: string | null = null;
    let htmlEntryAbs: string | null = null;
    const htmlLinkedCssBlocks: string[] = [];
    const htmlInlinedAssets = new Set<string>();

    if (rootIndexHtml) {
      baseHtml = await fs.readFile(
        assertInsideDir(tempRoot, path.join(tempRoot, rootIndexHtml)),
        'utf8'
      );
      htmlTitle = extractTitleFromHtml(baseHtml);

      // Strip Tailwind CDN script (we compile Tailwind offline!)
      if (/cdn\.tailwindcss\.com|@tailwindcss\/browser/i.test(baseHtml)) {
        htmlHadTailwindCdn = true;
        baseHtml = baseHtml.replace(
          /<script\b[^>]*src\s*=\s*["'][^"']*(?:cdn\.tailwindcss\.com|@tailwindcss\/browser)[^"']*["'][^>]*>\s*<\/script>/gi,
          ''
        );
      }

      // Extract local stylesheet links in index.html
      baseHtml = baseHtml.replace(
        /<link\b([^>]*?)href\s*=\s*["']([^"']+)["']([^>]*?)\/?>/gi,
        (full, before, href, after) => {
          const attrs = `${before} ${after}`;
          const isCss = /rel\s*=\s*["'][^"']*stylesheet[^"']*["']/i.test(attrs);
          const isIcon = /rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(attrs);
          if (/^(?:https?:|data:|blob:|\/\/)/i.test(href)) return full;
          const clean = href.split('?')[0].split('#')[0].replace(/^\.?\//, '');
          const candA = tryResolveLocalFile(tempRoot, path.join(tempRoot, clean));
          const candB = tryResolveLocalFile(tempRoot, path.join(tempRoot, 'public', clean));
          const hit = candA || candB;
          if (!hit) return full;
          const relHit = path.relative(tempRoot, hit).replace(/\\/g, '/');
          if (isCss) {
            htmlInlinedAssets.add(relHit);
            const rawCss = readFileSync(hit, 'utf8');
            htmlLinkedCssBlocks.push(rewriteCssUrlsInline(rawCss, relHit, tempRoot));
            return '';
          }
          if (isIcon) {
            return `<link${before}href="${fileToDataUrl(hit)}"${after}>`;
          }
          return full;
        }
      );

      // Find the module script entry inside index.html
      const modScriptRe =
        /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>\s*<\/script>/gi;
      let match: RegExpExecArray | null;
      while ((match = modScriptRe.exec(baseHtml)) !== null) {
        const src = match[1];
        if (/^(?:https?:|data:|blob:|\/\/)/i.test(src)) continue;
        const clean = src.split('?')[0].split('#')[0].replace(/^\.?\//, '');
        const resolved = tryResolveLocalFile(tempRoot, path.join(tempRoot, clean));
        if (resolved) {
          htmlEntryAbs = resolved;
          htmlScriptTagToReplace = match[0];
          break;
        }
      }
    }

    // Standard Vite entry fallback search
    if (!htmlEntryAbs) {
      const commonEntries = [
        'src/main.tsx',
        'src/main.ts',
        'src/main.jsx',
        'src/main.js',
        'src/index.tsx',
        'src/index.ts',
        'src/index.jsx',
        'src/index.js',
        'main.tsx',
        'main.ts',
        'main.jsx',
        'index.tsx',
        'index.ts',
        'index.jsx',
      ];
      for (const rel of commonEntries) {
        if (fileSet.has(rel)) {
          htmlEntryAbs = assertInsideDir(tempRoot, path.join(tempRoot, rel));
          break;
        }
      }
    }

    // Synthetic React mount entry if user uploaded only component file(s) like App.tsx / Game.tsx
    let entryUsedLabel = htmlEntryAbs
      ? path.relative(tempRoot, htmlEntryAbs).replace(/\\/g, '/')
      : '';

    if (!htmlEntryAbs) {
      const componentCandidates = [
        'src/App.tsx',
        'src/App.jsx',
        'App.tsx',
        'App.jsx',
        ...relPaths.filter(p => !p.startsWith('dist/') && /\.(tsx|jsx)$/i.test(p)),
        ...relPaths.filter(
          p =>
            !p.startsWith('dist/') &&
            /\.(ts|js)$/i.test(p) &&
            !p.endsWith('.d.ts') &&
            !/vite\.config|tailwind\.config|postcss\.config|eslint\.config/i.test(p)
        ),
      ];
      const targetCompRel = componentCandidates.find(p => fileSet.has(p));
      if (!targetCompRel) {
        throw new Error(
          'Could not locate a React/TypeScript entry file (index.html, src/main.tsx, or App.tsx).'
        );
      }

      // Collect any standalone CSS files to auto-import
      const standaloneCss = relPaths.filter(
        p => !p.startsWith('dist/') && p.endsWith('.css') && !p.endsWith('.module.css')
      );
      const cssImports = standaloneCss
        .map(c => `import ${JSON.stringify('./' + c)};`)
        .join('\n');

      const syntheticEntry = assertInsideDir(tempRoot, path.join(tempRoot, '__wf_entry__.tsx'));
      const wrapperCode = `
import React from 'react';
import { createRoot } from 'react-dom/client';
${cssImports}
import * as UserModule from ${JSON.stringify('./' + targetCompRel)};

function resolveRootComponent(mod: Record<string, any>) {
  if (typeof mod.default === 'function' || (mod.default && typeof mod.default === 'object' && '$$typeof' in mod.default)) {
    return mod.default;
  }
  const preferred = ['App', 'Game', 'Main', 'Root'];
  for (const name of preferred) {
    if (typeof mod[name] === 'function') return mod[name];
  }
  for (const [k, v] of Object.entries(mod)) {
    if (/^[A-Z]/.test(k) && typeof v === 'function') return v;
  }
  return null;
}

const mountEl = document.getElementById('root') || document.getElementById('app') || (() => {
  const d = document.createElement('div');
  d.id = 'root';
  document.body.appendChild(d);
  return d;
})();

const RootComp = resolveRootComponent(UserModule as Record<string, any>);
if (RootComp) {
  createRoot(mountEl).render(React.createElement(RootComp));
}
`;
      await fs.writeFile(syntheticEntry, wrapperCode, 'utf8');
      htmlEntryAbs = syntheticEntry;
      entryUsedLabel = `${targetCompRel} (auto-mounted)`;
    }

    // 5. Run programmatic esbuild compilation (zero shell, zero executing user config!)
    const runBundlePass = async (
      format: 'iife' | 'esm',
      shareReactViaImportMap: boolean
    ) => {
      const collectedCss: string[] = [...htmlLinkedCssBlocks];
      const seenCssPaths = new Set<string>();
      const externalSet = new Set<string>();

      const bundlePlugin: esbuild.Plugin = {
        name: 'wordfun-vite-bundler',
        setup(build) {
          // Virtual built-in offline shims
          build.onResolve({ filter: /^(clsx|classnames|tailwind-merge)$/ }, args => ({
            path: args.path,
            namespace: 'wf-shim',
          }));
          build.onLoad({ filter: /.*/, namespace: 'wf-shim' }, args => {
            if (args.path === 'tailwind-merge') {
              return { contents: buildTailwindMergeShim(), loader: 'js' };
            }
            return { contents: buildClsxShim(), loader: 'js' };
          });

          // Ignore external http(s) CSS/JS imports cleanly
          build.onResolve({ filter: /^https?:\/\// }, args => ({
            path: args.path,
            external: true,
          }));

          // Vite query suffixes (?raw, ?url, ?inline, ?worker)
          build.onResolve({ filter: /\?(raw|url|inline|worker)$/ }, args => {
            const [cleanPath, query] = args.path.split('?');
            const baseDir = args.resolveDir || tempRoot;
            let cand: string | null = null;
            for (const rule of aliasRules) {
              if (cleanPath.startsWith(rule.prefix)) {
                cand = tryResolveLocalFile(
                  tempRoot,
                  path.join(rule.targetDir, cleanPath.slice(rule.prefix.length))
                );
                if (cand) break;
              }
            }
            if (!cand) {
              cand = cleanPath.startsWith('/')
                ? tryResolveLocalFile(tempRoot, path.join(tempRoot, cleanPath.slice(1))) ||
                  tryResolveLocalFile(tempRoot, path.join(tempRoot, 'public', cleanPath.slice(1)))
                : tryResolveLocalFile(tempRoot, path.resolve(baseDir, cleanPath));
            }
            if (!cand) return undefined;
            return {
              path: cand,
              namespace: `wf-query-${query}`,
            };
          });

          build.onLoad({ filter: /.*/, namespace: 'wf-query-raw' }, args => ({
            contents: readFileSync(assertInsideDir(tempRoot, args.path), 'utf8'),
            loader: 'text',
          }));

          build.onLoad({ filter: /.*/, namespace: 'wf-query-url' }, args => {
            const url = fileToDataUrl(assertInsideDir(tempRoot, args.path));
            return { contents: `export default ${JSON.stringify(url)};`, loader: 'js' };
          });

          build.onLoad({ filter: /.*/, namespace: 'wf-query-inline' }, args => {
            const safe = assertInsideDir(tempRoot, args.path);
            const ext = getFileExtension(safe);
            if (ext === 'css') {
              const rel = path.relative(tempRoot, safe).replace(/\\/g, '/');
              const css = rewriteCssUrlsInline(readFileSync(safe, 'utf8'), rel, tempRoot);
              return { contents: `export default ${JSON.stringify(css)};`, loader: 'js' };
            }
            const url = fileToDataUrl(safe);
            return { contents: `export default ${JSON.stringify(url)};`, loader: 'js' };
          });

          build.onLoad({ filter: /.*/, namespace: 'wf-query-worker' }, async args => {
            const safe = assertInsideDir(tempRoot, args.path);
            const builtWorker = await esbuild.build({
              entryPoints: [safe],
              bundle: true,
              write: false,
              format: 'iife',
              target: ['es2020'],
              platform: 'browser',
              logLevel: 'silent',
            });
            const workerCode = builtWorker.outputFiles?.[0]?.text || '';
            return {
              contents: `export default function InlineWorker() {
                const blob = new Blob([${JSON.stringify(workerCode)}], { type: 'application/javascript' });
                return new Worker(URL.createObjectURL(blob));
              }`,
              loader: 'js',
            };
          });

          // Path aliases (@/, ~/, tsconfig paths)
          build.onResolve({ filter: /^[^./]/ }, args => {
            // Only intercept when importing from inside projectDir
            if (args.resolveDir && !path.resolve(args.resolveDir).startsWith(tempRoot)) {
              return undefined;
            }
            for (const rule of aliasRules) {
              if (args.path.startsWith(rule.prefix)) {
                const sub = args.path.slice(rule.prefix.length);
                const resolved = tryResolveLocalFile(tempRoot, path.join(rule.targetDir, sub));
                if (resolved) return { path: resolved };
              }
            }

            // Host offline packages vs shared React importmap
            const isReactCore =
              args.path === 'react' ||
              args.path.startsWith('react/') ||
              args.path === 'react-dom' ||
              args.path.startsWith('react-dom/');

            if (shareReactViaImportMap && isReactCore) {
              externalSet.add(args.path);
              return { path: args.path, external: true };
            }

            if (HOST_OFFLINE_PACKAGES.has(args.path)) {
              const hostHit = resolveHostPackagePath(args.path);
              if (hostHit) return { path: hostHit };
            }
            // Subpath of an installed offline package (e.g. lucide-react/icons/...)
            const basePkg = getBasePackageName(args.path);
            if (
              basePkg === 'react' ||
              basePkg === 'react-dom' ||
              basePkg === 'lucide-react' ||
              basePkg === 'canvas-confetti' ||
              basePkg === 'motion' ||
              basePkg === 'framer-motion'
            ) {
              if (shareReactViaImportMap && (basePkg === 'react' || basePkg === 'react-dom')) {
                externalSet.add(args.path);
                return { path: args.path, external: true };
              }
              const hostHit = resolveHostPackagePath(args.path);
              if (hostHit) return { path: hostHit };
            }

            // External bare npm package -> mapped cleanly in importmap to esm.sh
            if (VALID_NPM_SPECIFIER_RE.test(args.path)) {
              // Ignore CSS imports from external packages safely
              if (args.path.endsWith('.css')) {
                warnings.push(`Skipped external package stylesheet "${args.path}".`);
                return { path: args.path, namespace: 'wf-empty-css' };
              }
              externalSet.add(args.path);
              return { path: args.path, external: true };
            }

            return undefined;
          });

          // Root-relative imports inside project (e.g. `/src/utils/foo` or `/assets/bg.png`)
          build.onResolve({ filter: /^\// }, args => {
            if (args.resolveDir && !path.resolve(args.resolveDir).startsWith(tempRoot)) {
              return undefined;
            }
            const clean = args.path.slice(1);
            const hit =
              tryResolveLocalFile(tempRoot, path.join(tempRoot, clean)) ||
              tryResolveLocalFile(tempRoot, path.join(tempRoot, 'public', clean));
            if (hit) return { path: hit };
            return undefined;
          });

          // Relative imports strictly confined inside projectDir
          build.onResolve({ filter: /^\.\.?\// }, args => {
            if (args.resolveDir && !path.resolve(args.resolveDir).startsWith(tempRoot)) {
              return undefined;
            }
            const base = args.resolveDir || tempRoot;
            const resolved = tryResolveLocalFile(tempRoot, path.resolve(base, args.path));
            if (resolved) return { path: resolved };
            return undefined;
          });

          build.onLoad({ filter: /.*/, namespace: 'wf-empty-css' }, () => ({
            contents: '',
            loader: 'js',
          }));

          // CSS Modules (*.module.css)
          build.onLoad({ filter: /\.module\.css$/i }, args => {
            const safe = assertInsideDir(tempRoot, args.path);
            const rel = path.relative(tempRoot, safe).replace(/\\/g, '/');
            const raw = rewriteCssUrlsInline(readFileSync(safe, 'utf8'), rel, tempRoot);
            const { scopedCss, classMap } = scopeCssModule(raw, rel);
            if (!seenCssPaths.has(safe)) {
              seenCssPaths.add(safe);
              collectedCss.push(scopedCss);
            }
            return {
              contents: `export default ${JSON.stringify(classMap)};`,
              loader: 'js',
            };
          });

          // Plain CSS files imported inside TS/JS
          build.onLoad({ filter: /\.css$/i }, args => {
            const resolved = path.resolve(args.path);
            if (resolved.startsWith(tempRoot + path.sep)) {
              const rel = path.relative(tempRoot, resolved).replace(/\\/g, '/');
              if (!seenCssPaths.has(resolved)) {
                seenCssPaths.add(resolved);
                collectedCss.push(
                  rewriteCssUrlsInline(readFileSync(resolved, 'utf8'), rel, tempRoot)
                );
              }
            } else if (resolved.startsWith(HOST_NODE_MODULES + path.sep)) {
              if (!seenCssPaths.has(resolved)) {
                seenCssPaths.add(resolved);
                collectedCss.push(readFileSync(resolved, 'utf8'));
              }
            }
            return { contents: '', loader: 'js' };
          });
        },
      };

      const loaders: Record<string, esbuild.Loader> = {
        '.ts': 'ts',
        '.tsx': 'tsx',
        '.js': 'jsx',
        '.jsx': 'jsx',
        '.mjs': 'js',
        '.cjs': 'js',
        '.json': 'json',
      };
      for (const ext of DATAURL_EXTS) loaders[`.${ext}`] = 'dataurl';
      for (const ext of TEXT_ASSET_EXTS) loaders[`.${ext}`] = 'text';

      const result = await esbuild.build({
        entryPoints: [htmlEntryAbs!],
        bundle: true,
        write: false,
        format,
        target: ['es2020'],
        platform: 'browser',
        jsx: 'automatic',
        minify: true,
        keepNames: true,
        logLevel: 'silent',
        nodePaths: [HOST_NODE_MODULES],
        define: {
          'process.env.NODE_ENV': '"production"',
          'import.meta.env.MODE': '"production"',
          'import.meta.env.DEV': 'false',
          'import.meta.env.PROD': 'true',
          'import.meta.env.SSR': 'false',
          'import.meta.env.BASE_URL': '"./"',
          'import.meta.env': JSON.stringify({
            MODE: 'production',
            DEV: false,
            PROD: true,
            SSR: false,
            BASE_URL: './',
          }),
        },
        loader: loaders,
        plugins: [bundlePlugin],
      });

      const jsText = result.outputFiles?.[0]?.text || '';
      return {
        jsText,
        collectedCss,
        externalSpecs: [...externalSet],
      };
    };

    // First pass: bundle React + installed packages 100% offline!
    let pass = await runBundlePass('iife', false);
    let useEsmImportMap = false;

    if (pass.externalSpecs.length > 0) {
      useEsmImportMap = true;
      const hasReactPeerExternal = pass.externalSpecs.some(spec => {
        const base = getBasePackageName(spec);
        return !NON_REACT_PACKAGES.has(base);
      });
      // Re-run as ESM with full plugin support (sharing React via importmap if a React ecosystem package is imported)
      pass = await runBundlePass('esm', hasReactPeerExternal);
    }

    // 6. Compile Tailwind CSS offline across all project source files
    const textSources: string[] = normalizedFiles
      .filter(f => /\.(html?|tsx?|jsx?|css)$/i.test(f.path))
      .map(f => f.buf.toString('utf8'));

    const looksLikeTailwindUsage =
      htmlHadTailwindCdn ||
      Boolean(pkgDeps['tailwindcss'] || pkgDeps['@tailwindcss/vite']) ||
      textSources.some(
        t =>
          /className\s*=\s*["'`][^"'`]*\b(?:flex|grid|bg-|text-|px-|py-|rounded-|items-center|justify-between|min-h-)/i.test(
            t
          )
      );

    const finalCss = await compileTailwindOffline(
      pass.collectedCss,
      tempRoot,
      textSources,
      looksLikeTailwindUsage,
      warnings
    );

    // 7. Package all `public/` files into offline VFS so fetch('/...') & new Audio('/...') work offline
    const vfsAssets: Record<string, VfsAssetEntry> = {};
    for (const f of normalizedFiles) {
      if (f.path.startsWith('public/')) {
        const publicRel = f.path.slice('public/'.length);
        if (!publicRel || htmlInlinedAssets.has(f.path)) continue;
        vfsAssets[publicRel] = {
          mime: guessMimeType(publicRel),
          b64: f.buf.toString('base64'),
        };
      }
    }

    // 8. Assemble final standalone HTML document
    const resolvedTitle =
      htmlTitle || prettifyPackageName(pkgName) || req.fallbackTitle || 'Custom React Game';

    if (!baseHtml) {
      baseHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${resolvedTitle.replace(/[<>&]/g, '')}</title>
</head>
<body class="m-0 p-0">
  <div id="root"></div>
</body>
</html>`;
    }

    const styleTag = finalCss.trim()
      ? `<style data-wordfun-bundle="1">${escapeInlineStyle(finalCss)}</style>`
      : '';

    let importMapTag = '';
    const externalDepsList = [...new Set(pass.externalSpecs.map(getBasePackageName))];
    if (useEsmImportMap && pass.externalSpecs.length > 0) {
      const imports: Record<string, string> = {};
      const sharesReact = pass.externalSpecs.some(
        s => s === 'react' || s.startsWith('react/') || s === 'react-dom' || s.startsWith('react-dom/')
      );
      if (sharesReact) {
        imports['react'] = 'https://esm.sh/react@19.0.1';
        imports['react/jsx-runtime'] = 'https://esm.sh/react@19.0.1/jsx-runtime';
        imports['react/jsx-dev-runtime'] = 'https://esm.sh/react@19.0.1/jsx-dev-runtime';
        imports['react-dom'] = 'https://esm.sh/react-dom@19.0.1';
        imports['react-dom/client'] = 'https://esm.sh/react-dom@19.0.1/client';
      }
      for (const spec of pass.externalSpecs) {
        if (imports[spec]) continue;
        const base = buildEsmShUrl(spec, pkgDeps);
        imports[spec] = sharesReact ? `${base}?external=react,react-dom` : base;
      }
      importMapTag = `<script type="importmap">${escapeInlineScript(
        JSON.stringify({ imports }, null, 2)
      )}</script>`;
      warnings.push(
        `External packages resolved via esm.sh when online: ${externalDepsList
          .filter(d => d !== 'react' && d !== 'react-dom')
          .join(', ') || externalDepsList.join(', ')}.`
      );
    }

    const bundleScriptTag = useEsmImportMap
      ? `<script type="module">${escapeInlineScript(pass.jsText)}</script>`
      : `<script>${escapeInlineScript(pass.jsText)}</script>`;

    // Inject style & importmap into </head>
    const headCloseMatch = baseHtml.match(/<\/head>/i);
    if (headCloseMatch && headCloseMatch.index !== undefined) {
      baseHtml =
        baseHtml.slice(0, headCloseMatch.index) +
        `\n${styleTag}\n${importMapTag}\n` +
        baseHtml.slice(headCloseMatch.index);
    } else {
      baseHtml = `${styleTag}\n${importMapTag}\n${baseHtml}`;
    }

    // Replace original entry script tag or insert before </body>
    if (htmlScriptTagToReplace && baseHtml.includes(htmlScriptTagToReplace)) {
      baseHtml = baseHtml.replace(htmlScriptTagToReplace, () => bundleScriptTag);
    } else {
      const bodyCloseMatch = baseHtml.match(/<\/body>/i);
      if (bodyCloseMatch && bodyCloseMatch.index !== undefined) {
        baseHtml =
          baseHtml.slice(0, bodyCloseMatch.index) +
          `\n${bundleScriptTag}\n` +
          baseHtml.slice(bodyCloseMatch.index);
      } else {
        baseHtml += `\n${bundleScriptTag}`;
      }
    }

    const finalHtml = injectRuntimeShimIntoHtml(baseHtml, vfsAssets);
    const nonReactExternals = externalDepsList.filter(d => d !== 'react' && d !== 'react-dom');

    return {
      bundleHtml: finalHtml,
      detectedTitle: htmlTitle || prettifyPackageName(pkgName),
      detectedDescription: pkgDesc,
      fileCount: normalizedFiles.length,
      bundleSizeBytes: Buffer.byteLength(finalHtml, 'utf8'),
      externalDependencies: nonReactExternals,
      warnings,
      compilerEngine: 'esbuild-server',
      availability: nonReactExternals.length === 0 ? 'offline' : 'hybrid',
      entryUsed: entryUsedLabel,
    };
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true }).catch(() => {});
  }
}
