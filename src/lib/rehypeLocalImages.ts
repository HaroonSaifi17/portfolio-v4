import fs from 'node:fs';
import path from 'node:path';

interface HastNode {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const publicDir = path.resolve(process.cwd(), 'public');
const dimensionCache = new Map<
  string,
  { width: number; height: number } | null
>();

function readImageDimensions(
  filePath: string,
): { width: number; height: number } | null {
  if (dimensionCache.has(filePath)) {
    return dimensionCache.get(filePath) ?? null;
  }

  let result: { width: number; height: number } | null = null;
  try {
    const buf = fs.readFileSync(filePath);
    if (
      buf.length >= 24 &&
      buf.readUInt32BE(0) === 0x89504e47 &&
      buf.readUInt32BE(4) === 0x0d0a1a0a
    ) {
      result = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (
      buf.length >= 30 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP'
    ) {
      const chunk = buf.toString('ascii', 12, 16);
      if (
        chunk === 'VP8 ' &&
        buf[23] === 0x9d &&
        buf[24] === 0x01 &&
        buf[25] === 0x2a
      ) {
        result = {
          width: buf.readUInt16LE(26) & 0x3fff,
          height: buf.readUInt16LE(28) & 0x3fff,
        };
      } else if (chunk === 'VP8L' && buf[20] === 0x2f) {
        const bits = buf.readUInt32LE(21);
        result = {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1,
        };
      } else if (chunk === 'VP8X') {
        result = {
          width: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1,
          height: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1,
        };
      }
    } else if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        if (marker === 0xd8 || marker === 0xd9 || marker === 0x00) {
          offset += 2;
          continue;
        }
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          result = {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
          break;
        }
        const segmentLength = buf.readUInt16BE(offset + 2);
        if (segmentLength < 2) break;
        offset += 2 + segmentLength;
      }
    }
  } catch {
    result = null;
  }

  dimensionCache.set(filePath, result);
  return result;
}

function walk(node: HastNode) {
  if (node.type === 'element' && node.tagName === 'img' && node.properties) {
    const src = node.properties.src;
    if (
      typeof src === 'string' &&
      src.startsWith('/') &&
      !src.startsWith('//')
    ) {
      const cleanPath = src.split('?')[0].split('#')[0];
      const absPath = path.resolve(publicDir, cleanPath.slice(1));
      if (absPath.startsWith(publicDir + path.sep)) {
        const dims = readImageDimensions(absPath);
        if (dims) {
          node.properties.width ??= dims.width;
          node.properties.height ??= dims.height;
        }
      }
      node.properties.loading ??= 'lazy';
      node.properties.decoding ??= 'async';
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child);
  }
}

/**
 * Rehype plugin that adds intrinsic dimensions and lazy-loading attributes
 * to local Markdown/MDX images served from `public/`.
 */
export function rehypeLocalImages() {
  return (tree: HastNode) => {
    walk(tree);
  };
}
