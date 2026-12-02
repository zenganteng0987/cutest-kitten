// Cutest Kitten Picture Showdown — entry program.
//
// Writes the chosen AI-generated kitten picture to /output/entry.png.
// The picture ships in this repository as kitten.png; nothing is fetched
// from the network and no secrets are used. Runs on Node 22+ with only
// built-in modules.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

const repoDir = dirname(fileURLToPath(import.meta.url));
const source = join(repoDir, "kitten.png");
const outputDir = "/output";
const output = join(outputDir, "entry.png");

function readPngDimensions(buffer) {
  // Minimal PNG header check: 8-byte signature, then IHDR chunk.
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(signature)) {
    throw new Error("kitten.png is not a valid PNG file");
  }
  if (buffer.toString("ascii", 12, 16) !== "IHDR") {
    throw new Error("kitten.png has no IHDR chunk");
  }
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

if (!existsSync(source)) {
  throw new Error(`missing image in repository: ${source}`);
}

const bytes = readFileSync(source);
const { width, height } = readPngDimensions(bytes);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  throw new Error(`kitten.png must be 1024x1024, got ${width}x${height}`);
}
if (bytes.length > MAX_BYTES) {
  throw new Error(`kitten.png must be at most 1 MiB, got ${bytes.length} bytes`);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, output);

// Confirm the file that landed is byte-identical to the one we ship.
const writtenBytes = readFileSync(output);
if (!writtenBytes.equals(bytes)) {
  throw new Error("entry.png differs from kitten.png after copy");
}

const written = statSync(output);
console.log(`wrote ${output}: ${written.size} bytes, ${width}x${height} PNG`);
