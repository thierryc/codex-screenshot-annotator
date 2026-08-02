import assert from "node:assert/strict";
import { request } from "node:http";
import { mkdtemp, open, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { once } from "node:events";

import {
  MAX_IMAGE_BYTES,
  detectImageMime,
  loadReviewImage,
  parseCliArgs,
  startReviewServer
} from "../skills/annotate-screenshot/scripts/serve-review.mjs";
import {
  detectCaptureFormat,
  writeCapture
} from "../skills/annotate-screenshot/scripts/write-capture.mjs";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
const WEBP = Buffer.from("RIFF0000WEBP", "ascii");

async function temporaryDirectory(t) {
  const directory = await mkdtemp(join(tmpdir(), "codex-screenshot-annotator-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

function rawRequest(url, options = {}) {
  return new Promise((resolveRequest, rejectRequest) => {
    const req = request(url, options, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => {
        resolveRequest({
          body: Buffer.concat(chunks),
          headers: response.headers,
          status: response.statusCode
        });
      });
    });
    req.on("error", rejectRequest);
    req.end();
  });
}

test("parses the documented CLI and rejects unknown arguments", () => {
  assert.deepEqual(parseCliArgs([]), { help: false, imagePath: undefined });
  assert.deepEqual(parseCliArgs(["--image", "screen.png"]), {
    help: false,
    imagePath: "screen.png"
  });
  assert.deepEqual(parseCliArgs(["--help"]), { help: true, imagePath: undefined });
  assert.throws(() => parseCliArgs(["--image"]), /requires a local file path/);
  assert.throws(() => parseCliArgs(["--unknown"]), /Unknown argument/);
  assert.throws(
    () => parseCliArgs(["--image", "one.png", "--image", "two.png"]),
    /only once/
  );
});

test("detects only PNG, JPEG, and WebP signatures", () => {
  assert.equal(detectImageMime(PNG), "image/png");
  assert.equal(detectImageMime(JPEG), "image/jpeg");
  assert.equal(detectImageMime(WEBP), "image/webp");
  assert.equal(detectImageMime(Buffer.from("<svg></svg>")), undefined);
});

test("writes Browser capture bytes with the detected image extension", async (t) => {
  const directory = await temporaryDirectory(t);

  assert.deepEqual(detectCaptureFormat(PNG), {
    extension: ".png",
    mimeType: "image/png"
  });
  assert.deepEqual(detectCaptureFormat(JPEG), {
    extension: ".jpg",
    mimeType: "image/jpeg"
  });
  assert.deepEqual(detectCaptureFormat(WEBP), {
    extension: ".webp",
    mimeType: "image/webp"
  });
  assert.equal(detectCaptureFormat(Buffer.from("GIF89a")), undefined);

  const capture = await writeCapture(JPEG, directory);
  assert.equal(capture.mimeType, "image/jpeg");
  assert.match(capture.path, /codex-annotator-capture-[a-f0-9-]+\.jpg$/);
  assert.deepEqual(await readFile(capture.path), JPEG);
  await assert.rejects(
    writeCapture(Buffer.from("GIF89a"), directory),
    /PNG, JPEG, or WebP/
  );
});

test("loads a supported local image without retaining its path", async (t) => {
  const directory = await temporaryDirectory(t);
  const path = join(directory, "Example Screenshot.png");
  await writeFile(path, PNG);

  const image = await loadReviewImage(path);
  assert.equal(image.fileName, "Example Screenshot.png");
  assert.equal(image.mimeType, "image/png");
  assert.deepEqual(image.bytes, PNG);
  assert.equal("path" in image, false);
});

test("rejects missing, empty, unsupported, and oversized files", async (t) => {
  const directory = await temporaryDirectory(t);
  const emptyPath = join(directory, "empty.png");
  const unsupportedPath = join(directory, "vector.svg");
  const oversizedPath = join(directory, "huge.png");
  await writeFile(emptyPath, Buffer.alloc(0));
  await writeFile(unsupportedPath, "<svg></svg>");
  const oversized = await open(oversizedPath, "w");
  await oversized.truncate(MAX_IMAGE_BYTES + 1);
  await oversized.close();

  await assert.rejects(loadReviewImage(join(directory, "missing.png")), /Could not read/);
  await assert.rejects(loadReviewImage(emptyPath), /empty/);
  await assert.rejects(loadReviewImage(unsupportedPath), /PNG, JPEG, or WebP/);
  await assert.rejects(loadReviewImage(oversizedPath), /50 MB/);
});

test("serves only a tokenized viewer over localhost", async (t) => {
  const review = await startReviewServer({ timeoutMs: 10_000 });
  t.after(() => review.close());
  const url = new URL(review.url);

  assert.equal(url.hostname, "127.0.0.1");
  assert.match(url.pathname, /^\/[a-f0-9]{36}\/$/);
  assert.equal(url.search, "");

  const page = await rawRequest(review.url);
  assert.equal(page.status, 200);
  assert.match(page.headers["content-type"], /^text\/html/);
  assert.equal(page.headers["cache-control"], "no-store");
  assert.equal(page.headers["x-content-type-options"], "nosniff");
  assert.match(page.headers["content-security-policy"], /connect-src 'none'/);
  assert.match(page.body.toString("utf8"), /Browser <strong>Annotation mode/);
  assert.match(page.body.toString("utf8"), /id="screen-select"/);
  assert.match(page.body.toString("utf8"), /aria-label="Jump to screenshot"/);
  assert.match(page.body.toString("utf8"), /aria-label="Add screenshot"/);
  assert.match(page.body.toString("utf8"), /aria-label="Remove current screenshot"/);
  assert.match(page.body.toString("utf8"), /id="file-input"[^>]*multiple/);
  assert.match(page.body.toString("utf8"), /id="empty-file-input"[^>]*multiple/);
  assert.match(page.body.toString("utf8"), /const MAX_SCREENS = 12/);
  assert.match(page.body.toString("utf8"), /function appendSource\(/);
  assert.match(page.body.toString("utf8"), /async function appendFiles\(/);
  assert.match(page.body.toString("utf8"), /function enqueueFiles\(/);
  assert.match(page.body.toString("utf8"), /Array\.from\(fileList \|\| \[\]\)/);
  assert.match(page.body.toString("utf8"), /enqueueFiles\(event\.dataTransfer && event\.dataTransfer\.files\)/);
  assert.match(page.body.toString("utf8"), /Added \$\{added\} \$\{screenshotLabel\}/);
  assert.match(page.body.toString("utf8"), /No screenshots added; skipped/);
  assert.match(page.body.toString("utf8"), /function removeScreenById\(/);
  assert.match(page.body.toString("utf8"), /function scheduleActiveScreenUpdate\(/);
  assert.match(page.body.toString("utf8"), /scrollIntoView/);
  assert.match(page.body.toString("utf8"), /id="fill-button"/);
  assert.match(page.body.toString("utf8"), /setSize\("fill"\)/);
  assert.match(page.body.toString("utf8"), /function syncFillSize\(\)/);
  assert.match(page.body.toString("utf8"), /addEventListener\("paste"/);
  assert.match(page.body.toString("utf8"), /Pasted screenshot/);
  assert.match(page.body.toString("utf8"), /Choose, drop, or paste PNG/);
  assert.match(page.body.toString("utf8"), /Select, drop, or paste local PNG/);
  assert.match(page.body.toString("utf8"), /aria-label="Light canvas background"/);
  assert.match(page.body.toString("utf8"), /aria-label="Dark canvas background"/);
  assert.match(page.body.toString("utf8"), /aria-label="Grid canvas background"/);
  assert.match(page.body.toString("utf8"), /id="hint-close-button"/);
  assert.match(page.body.toString("utf8"), /aria-label="Dismiss annotation instructions"/);
  assert.match(page.body.toString("utf8"), /aria-label="Fit screenshot to width"/);
  assert.match(page.body.toString("utf8"), /aria-label="Show the full screenshot"/);
  assert.match(page.body.toString("utf8"), /aria-label="Show screenshot at actual size"/);
  assert.match(page.body.toString("utf8"), /--toolbar: #ffffff/);
  assert.match(page.body.toString("utf8"), /--toolbar: #181818/);
  assert.match(page.body.toString("utf8"), /--icon-muted: #8e8f90/);
  assert.match(page.body.toString("utf8"), /--icon-muted: #8b8b8b/);
  assert.match(page.body.toString("utf8"), /button\.icon-button:not\(\[aria-pressed="true"\]\).*var\(--icon-muted\)/);
  assert.match(page.body.toString("utf8"), /min-height: 44px/);
  assert.match(page.body.toString("utf8"), /\.group\s*\{[^}]*padding: 2px;[^}]*border: 0;/s);
  assert.match(page.body.toString("utf8"), /hint\.hidden = true/);

  const head = await rawRequest(review.url, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(head.body.length, 0);

  const post = await rawRequest(review.url, { method: "POST" });
  assert.equal(post.status, 405);
  assert.equal(post.headers.allow, "GET, HEAD");

  const missing = await rawRequest(new URL("missing", review.url));
  assert.equal(missing.status, 404);

  const wrongHost = await rawRequest(review.url, {
    headers: { host: "example.test" }
  });
  assert.equal(wrongHost.status, 421);
});

test("serves exactly one validated initial image and never exposes its path", async (t) => {
  const directory = await temporaryDirectory(t);
  const path = join(directory, "private screenshot.png");
  await writeFile(path, PNG);
  const review = await startReviewServer({ imagePath: path, timeoutMs: 10_000 });
  t.after(() => review.close());

  const pageUrl = new URL(review.url);
  assert.equal(pageUrl.searchParams.get("source"), "local");
  assert.equal(pageUrl.searchParams.get("name"), "private screenshot.png");
  assert.equal(review.url.includes(directory), false);

  const image = await rawRequest(new URL("image", review.url));
  assert.equal(image.status, 200);
  assert.equal(image.headers["content-type"], "image/png");
  assert.equal(image.headers["content-disposition"], "inline");
  assert.deepEqual(image.body, PNG);

  const outside = await rawRequest(new URL("../private screenshot.png", review.url));
  assert.equal(outside.status, 404);
  assert.equal(outside.body.toString("utf8").includes(directory), false);
});

test("closes cleanly and expires unattended sessions", async () => {
  const review = await startReviewServer({ timeoutMs: 40 });
  const closed = once(review.server, "close");
  await closed;
  assert.equal(review.server.listening, false);
  await review.close();
});
