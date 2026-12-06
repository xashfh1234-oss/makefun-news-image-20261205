import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const MAX_DIMENSION = 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function main(): void {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const sourcePath = resolve(scriptDir, "entry.png");
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const targetPath = join(outputDir, "entry.png");

  const stats = statSync(sourcePath);
  if (stats.size === 0 || stats.size > MAX_BYTES) {
    throw new Error(`Invalid entry.png size: ${stats.size} bytes`);
  }

  const bytes = readFileSync(sourcePath);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("entry.png does not have a valid PNG signature");
  }

  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width === 0 || height === 0 || width > MAX_DIMENSION || height > MAX_DIMENSION) {
    throw new Error(`Invalid PNG dimensions: ${width}x${height}`);
  }

  mkdirSync(outputDir, { recursive: true });
  copyFileSync(sourcePath, targetPath);
}

main();
