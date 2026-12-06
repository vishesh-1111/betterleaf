import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { devices, expect, test } from "@playwright/test";

const RESUME_PDF = path.resolve(
  __dirname,
  "../../../../Real_Resumes/Resume.pdf",
);
const UPLOAD_URL = "**/api/upload-pdf/";

async function pickFile(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles(RESUME_PDF);
}

const failedCaption = (page: import("@playwright/test").Page) =>
  page.getByText("Upload failed. Please try again.");

for (const [name, device] of [
  ["desktop", devices["Desktop Chrome"]],
  ["android", devices["Pixel 7"]],
] as const) {
  test.describe(name, () => {
    const { defaultBrowserType: _ignored, ...options } = device;
    test.use(options);

    test("fetch rejecting (no request sent) shows the generic failure", async ({
      page,
    }) => {
      let reachedBackend = 0;
      await page.route(UPLOAD_URL, (route) => {
        reachedBackend++;
        return route.abort("failed");
      });
      await pickFile(page);
      await expect(failedCaption(page)).toBeVisible({ timeout: 5_000 });
      expect(reachedBackend).toBe(1);
    });

    test("413 without CORS headers is indistinguishable from a network error", async ({
      page,
    }) => {
      await page.route(UPLOAD_URL, (route) =>
        route.fulfill({ status: 413, body: "Request Entity Too Large" }),
      );
      await pickFile(page);
      await expect(failedCaption(page)).toBeVisible({ timeout: 5_000 });
    });

    test("400 shows the invalid-PDF message", async ({ page }) => {
      await page.route(UPLOAD_URL, (route) =>
        route.fulfill({
          status: 400,
          contentType: "application/json",
          headers: {
            "access-control-allow-origin": "http://localhost:3000",
            "access-control-allow-credentials": "true",
          },
          body: JSON.stringify({ file: ["File is not a valid PDF."] }),
        }),
      );
      await pickFile(page);
      await expect(page.getByText("That file isn't a valid PDF.")).toBeVisible({
        timeout: 5_000,
      });
    });
  });
}

test("file removed after selection: fetch rejects with Failed to fetch", async ({
  page,
}) => {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "bl-")), "r.pdf");
  fs.copyFileSync(RESUME_PDF, tmp);

  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    w.__release = release;
    const orig = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      if (String(input).includes("upload-pdf/") && init?.method === "POST") {
        await gate;
        try {
          return await orig(input, init);
        } catch (e) {
          w.__fetchError = `${(e as Error).name}: ${(e as Error).message}`;
          throw e;
        }
      }
      return orig(input, init);
    };
  });

  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("upload-pdf/")) sent.push(r.method());
  });

  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles(tmp);
  fs.rmSync(tmp);
  await page.evaluate(() => (window as unknown as { __release: () => void }).__release());

  await expect(failedCaption(page)).toBeVisible({ timeout: 10_000 });
  const err = await page.evaluate(() => (window as unknown as Record<string, string>).__fetchError);
  console.log("fetch error:", err, "| requests observed:", sent);
  expect(err).toBeTruthy();
});

test.fixme("failed upload captures a resume_upload_failed event with the error", async ({
  page,
}) => {
  const events: { event: string; properties: Record<string, unknown> }[] = [];
  await page.addInitScript(() => {
    (window as unknown as { __captured: unknown[] }).__captured = [];
  });
  await page.route(UPLOAD_URL, (route) => route.abort("failed"));
  await pickFile(page);
  await expect(failedCaption(page)).toBeVisible();
  const captured = await page.evaluate(
    () => (window as unknown as { __captured: typeof events }).__captured,
  );
  const evt = captured.find((e) => e.event === "resume_upload_failed");
  expect(evt?.properties).toMatchObject({
    error_name: "TypeError",
    file_size: expect.any(Number),
  });
});
