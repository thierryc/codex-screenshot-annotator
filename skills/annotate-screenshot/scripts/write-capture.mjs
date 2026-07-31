import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const FORMATS = [
  {
    extension: ".png",
    mimeType: "image/png",
    matches: (bytes) => (
      bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
    )
  },
  {
    extension: ".jpg",
    mimeType: "image/jpeg",
    matches: (bytes) => (
      bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    )
  },
  {
    extension: ".webp",
    mimeType: "image/webp",
    matches: (bytes) => (
      bytes.length >= 12 &&
      Buffer.from(bytes.subarray(0, 4)).toString("ascii") === "RIFF" &&
      Buffer.from(bytes.subarray(8, 12)).toString("ascii") === "WEBP"
    )
  }
];

export function detectCaptureFormat(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0) return undefined;
  const format = FORMATS.find((candidate) => candidate.matches(bytes));
  return format && { extension: format.extension, mimeType: format.mimeType };
}

export async function writeCapture(bytes, directory) {
  const format = detectCaptureFormat(bytes);
  if (!format) {
    throw new Error("Browser capture must be a PNG, JPEG, or WebP image.");
  }
  if (typeof directory !== "string" || directory.length === 0) {
    throw new Error("A temporary capture directory is required.");
  }

  const path = join(
    directory,
    `codex-annotator-capture-${randomUUID()}${format.extension}`
  );
  await writeFile(path, bytes);
  return { ...format, path };
}
