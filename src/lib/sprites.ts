import type { ImageMetadata } from 'astro';

/** Every rendered sprite (src/assets/sprites/*.png, from `npm run sprites`), by file name. */
const files = import.meta.glob<ImageMetadata>('../assets/sprites/*.png', {
  eager: true,
  import: 'default',
});

const byName = new Map(
  Object.entries(files).map(([path, image]) => [path.replace(/^.*\/(.+)\.png$/, '$1'), image]),
);

/** A sprite by name, e.g. `sprite('icon-sword')`. Throws on a typo so the build fails loudly. */
export function sprite(name: string): ImageMetadata {
  const image = byName.get(name);
  if (!image) throw new Error(`Unknown sprite "${name}" (run \`npm run sprites\`?)`);
  return image;
}
