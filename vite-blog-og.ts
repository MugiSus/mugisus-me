import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const BRAND_INK = '#004f3b';

const pendingGenerations = new Map<string, Promise<string | undefined>>();

function extractSymbolContent(svg: string, id: string): string {
  const pattern = new RegExp(
    `<symbol\\s+id="${id}"[^>]*>([\\s\\S]*?)</symbol>`,
  );
  const match = pattern.exec(svg);
  if (!match) {
    throw new Error(`Symbol "#${id}" not found in public/oyagi.svg`);
  }
  return match[1];
}

function buildOyagiOverlaySvg(oyagiSvg: string): string {
  const body = extractSymbolContent(oyagiSvg, 'body');
  const head = extractSymbolContent(oyagiSvg, 'head');
  const cap = extractSymbolContent(oyagiSvg, 'cap');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <defs>
    <mask id="oyagi-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${OG_WIDTH}" height="${OG_HEIGHT}">
      <g transform="translate(875.5 300) scale(0.91)">
        ${body}
        ${head}
        <g transform="translate(0 4.6875)">
          ${cap}
        </g>
      </g>
    </mask>
  </defs>
  <rect x="852" y="282" width="320" height="320" fill="#ffffff" />
  <g fill="none" stroke="${BRAND_INK}" stroke-width="2" stroke-dasharray="4 3">
    <path d="M 853 283 H 875" />
    <path d="M 853 283 V 305" />
    <path d="M 1171 283 H 1149" />
    <path d="M 1171 283 V 305" />
    <path d="M 853 601 H 875" />
    <path d="M 853 601 V 579" />
    <path d="M 1171 601 H 1149" />
    <path d="M 1171 601 V 579" />
  </g>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${BRAND_INK}" mask="url(#oyagi-mask)" />
</svg>`;
}

export async function generateBlogOgImage(options: {
  slug: string;
  image: string;
  rootDir: string;
}): Promise<string | undefined> {
  const { slug, image, rootDir } = options;
  if (/^https?:\/\//i.test(image)) {
    return undefined;
  }

  const relativeImage = image.replace(/^\/+/, '');
  const sourcePath = path.join(rootDir, 'public', relativeImage);
  const oyagiPath = path.join(rootDir, 'public', 'oyagi.svg');
  if (!existsSync(sourcePath) || !existsSync(oyagiPath)) {
    return undefined;
  }

  const [sourceStat, oyagiStat] = await Promise.all([
    stat(sourcePath),
    stat(oyagiPath),
  ]);
  const cacheKey = `${slug}:${sourcePath}:${sourceStat.mtimeMs}:${oyagiStat.mtimeMs}`;

  const existing = pendingGenerations.get(cacheKey);
  if (existing) {
    return existing;
  }

  const task = (async () => {
    const outDir = path.join(rootDir, 'public', 'og', 'blogs');
    const outputPath = path.join(outDir, `${slug}.png`);
    const tmpPath = path.join(
      outDir,
      `${slug}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`,
    );

    await mkdir(outDir, { recursive: true });
    const oyagiSvg = await readFile(oyagiPath, 'utf8');
    const overlaySvg = buildOyagiOverlaySvg(oyagiSvg);

    await sharp(sourcePath)
      .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover', position: 'centre' })
      .composite([{ input: Buffer.from(overlaySvg), top: 0, left: 0 }])
      .png({ compressionLevel: 9 })
      .toFile(tmpPath);

    await rename(tmpPath, outputPath);
    return `/og/blogs/${slug}.png`;
  })();

  pendingGenerations.set(cacheKey, task);
  try {
    return await task;
  } catch (error) {
    pendingGenerations.delete(cacheKey);
    throw error;
  }
}
