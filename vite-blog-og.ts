import { existsSync } from 'node:fs';
import { mkdir, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

const pendingGenerations = new Map<string, Promise<string | undefined>>();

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
  if (!existsSync(sourcePath)) {
    return undefined;
  }

  const sourceStat = await stat(sourcePath);
  const cacheKey = `${slug}:${sourcePath}:${sourceStat.mtimeMs}`;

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

    await sharp(sourcePath)
      .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover', position: 'centre' })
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
