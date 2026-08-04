import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const LOOPBACK_HOST = "127.0.0.1";
export const MAX_IMAGE_BYTES = 50 * 1024 * 1024;
export const MAX_REVIEW_IMAGES = 12;
export const SESSION_TIMEOUT_MS = 60 * 60 * 1000;

const VIEWER_PATH = new URL("../assets/viewer.html", import.meta.url);
const USAGE =
  "Usage: node serve-review.mjs [--image <local PNG, JPEG, or WebP path>]...";

export class CliUsageError extends Error {}

export function parseCliArgs(args) {
  const imagePaths = [];

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === "--help" || argument === "-h") {
      return { help: true, imagePaths: [] };
    }
    if (argument === "--image") {
      const value = args[index + 1];
      if (!value) {
        throw new CliUsageError("--image requires a local file path.");
      }
      imagePaths.push(value);
      if (imagePaths.length > MAX_REVIEW_IMAGES) {
        throw new CliUsageError(
          `A review may contain at most ${MAX_REVIEW_IMAGES} initial screenshots.`
        );
      }
      index += 1;
      continue;
    }
    throw new CliUsageError(`Unknown argument: ${argument}`);
  }

  return { help: false, imagePaths };
}

export function normalizeReviewImagePaths({ imagePath, imagePaths } = {}) {
  if (imagePath !== undefined && imagePaths !== undefined) {
    throw new Error("Provide imagePath or imagePaths, not both.");
  }
  if (imagePaths !== undefined && !Array.isArray(imagePaths)) {
    throw new Error("imagePaths must be an array of local file paths.");
  }

  const paths = imagePaths ?? (imagePath === undefined ? [] : [imagePath]);
  if (paths.length > MAX_REVIEW_IMAGES) {
    throw new Error(
      `A review may contain at most ${MAX_REVIEW_IMAGES} initial screenshots.`
    );
  }
  if (paths.some((path) => typeof path !== "string" || path.length === 0)) {
    throw new Error("Every screenshot must have a local file path.");
  }
  return paths;
}

export function detectImageMime(bytes) {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return undefined;
}

export async function loadReviewImage(imagePath) {
  const absolutePath = resolve(imagePath);
  let details;

  try {
    details = await stat(absolutePath);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown error";
    throw new Error(`Could not read screenshot: ${reason}`);
  }

  if (!details.isFile()) {
    throw new Error("The screenshot path must identify a regular file.");
  }
  if (details.size === 0) {
    throw new Error("The screenshot file is empty.");
  }
  if (details.size > MAX_IMAGE_BYTES) {
    throw new Error("The screenshot exceeds the 50 MB size limit.");
  }

  const bytes = await readFile(absolutePath);
  if (bytes.length > MAX_IMAGE_BYTES) {
    throw new Error("The screenshot exceeds the 50 MB size limit.");
  }

  const mimeType = detectImageMime(bytes);
  if (!mimeType) {
    throw new Error("The screenshot must be a PNG, JPEG, or WebP image.");
  }

  return {
    bytes,
    fileName: basename(absolutePath),
    mimeType
  };
}

function commonHeaders() {
  return {
    "cache-control": "no-store",
    "cross-origin-resource-policy": "same-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
    "referrer-policy": "no-referrer",
    "x-content-type-options": "nosniff"
  };
}

function sendResponse(request, response, status, body, headers = {}) {
  const bytes = Buffer.isBuffer(body) ? body : Buffer.from(body ?? "");
  response.writeHead(status, {
    ...commonHeaders(),
    ...headers,
    "content-length": String(bytes.length)
  });
  if (request.method === "HEAD") {
    response.end();
  } else {
    response.end(bytes);
  }
}

export async function startReviewServer({
  imagePath,
  imagePaths,
  timeoutMs = SESSION_TIMEOUT_MS
} = {}) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error("timeoutMs must be a positive number.");
  }

  const normalizedImagePaths = normalizeReviewImagePaths({ imagePath, imagePaths });
  const [viewerHtml, images] = await Promise.all([
    readFile(VIEWER_PATH, "utf8"),
    Promise.all(normalizedImagePaths.map((path) => loadReviewImage(path)))
  ]);
  const token = randomBytes(18).toString("hex");
  const viewerRoute = `/${token}/`;
  const legacyImageRoute = `/${token}/image`;
  const imageRoutePrefix = `/${token}/image/`;
  let allowedHost;

  const server = createServer((request, response) => {
    if (!allowedHost || request.headers.host !== allowedHost) {
      sendResponse(request, response, 421, "Misdirected Request", {
        "content-type": "text/plain; charset=utf-8"
      });
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      sendResponse(request, response, 405, "Method Not Allowed", {
        allow: "GET, HEAD",
        "content-type": "text/plain; charset=utf-8"
      });
      return;
    }

    let url;
    try {
      url = new URL(request.url ?? "/", `http://${allowedHost}`);
    } catch {
      sendResponse(request, response, 400, "Bad Request", {
        "content-type": "text/plain; charset=utf-8"
      });
      return;
    }

    if (url.pathname === viewerRoute) {
      sendResponse(request, response, 200, viewerHtml, {
        "content-security-policy": [
          "default-src 'none'",
          "base-uri 'none'",
          "connect-src 'none'",
          "font-src 'none'",
          "form-action 'none'",
          "frame-ancestors 'self'",
          "img-src 'self' blob:",
          "media-src 'none'",
          "object-src 'none'",
          "script-src 'unsafe-inline'",
          "style-src 'unsafe-inline'"
        ].join("; "),
        "content-type": "text/html; charset=utf-8"
      });
      return;
    }

    let image;
    if (url.pathname === legacyImageRoute && images.length === 1) {
      image = images[0];
    } else if (url.pathname.startsWith(imageRoutePrefix)) {
      const indexText = url.pathname.slice(imageRoutePrefix.length);
      if (/^(0|[1-9][0-9]*)$/.test(indexText)) {
        image = images[Number(indexText)];
      }
    }

    if (image) {
      sendResponse(request, response, 200, image.bytes, {
        "content-disposition": "inline",
        "content-type": image.mimeType
      });
      return;
    }

    sendResponse(request, response, 404, "Not Found", {
      "content-type": "text/plain; charset=utf-8"
    });
  });

  await new Promise((resolveListen, rejectListen) => {
    const reject = (error) => rejectListen(error);
    server.once("error", reject);
    server.listen(0, LOOPBACK_HOST, () => {
      server.off("error", reject);
      resolveListen();
    });
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    throw new Error("The local viewer did not receive a TCP port.");
  }

  allowedHost = `${LOOPBACK_HOST}:${address.port}`;
  const url = new URL(`http://${allowedHost}${viewerRoute}`);
  if (images.length > 0) {
    url.searchParams.set("source", "local");
    url.searchParams.set("count", String(images.length));
    for (const image of images) url.searchParams.append("name", image.fileName);
  }

  let closePromise;
  let expirationTimer;
  const close = () => {
    if (closePromise) return closePromise;
    if (expirationTimer) clearTimeout(expirationTimer);
    closePromise = new Promise((resolveClose) => {
      if (!server.listening) {
        resolveClose();
        return;
      }
      server.close(() => resolveClose());
      server.closeIdleConnections?.();
      const forceTimer = setTimeout(() => server.closeAllConnections?.(), 250);
      forceTimer.unref();
    });
    return closePromise;
  };

  expirationTimer = setTimeout(() => {
    process.stdout.write("Review session expired after 60 minutes.\n");
    void close();
  }, timeoutMs);
  expirationTimer.unref();
  server.once("close", () => clearTimeout(expirationTimer));

  return {
    close,
    image: images[0],
    images,
    server,
    token,
    url: url.href
  };
}

async function runCli() {
  let options;
  try {
    options = parseCliArgs(process.argv.slice(2));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid arguments.";
    process.stderr.write(`${message}\n${USAGE}\n`);
    process.exitCode = 2;
    return;
  }

  if (options.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  try {
    const review = await startReviewServer({ imagePaths: options.imagePaths });
    process.stdout.write(`REVIEW_URL=${review.url}\n`);

    let shuttingDown = false;
    const shutDown = async () => {
      if (shuttingDown) return;
      shuttingDown = true;
      await review.close();
    };
    process.once("SIGINT", () => void shutDown());
    process.once("SIGTERM", () => void shutDown());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Viewer failed.";
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  }
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (entry === import.meta.url) {
  await runCli();
}
