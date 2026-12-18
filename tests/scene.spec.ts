import { expect, test } from "@playwright/test";
import { PNG } from "pngjs";

function foregroundRatio(screenshot: Buffer): number {
  const { data, width, height } = PNG.sync.read(screenshot);
  // Sample the scene background just inside the canvas to avoid clipped border pixels.
  const marginX = Math.ceil(width * 0.05);
  const marginY = Math.ceil(height * 0.05);
  const backgroundOffset = (marginY * width + marginX) * 4;
  const [backgroundRed, backgroundGreen, backgroundBlue] = data.subarray(
    backgroundOffset,
    backgroundOffset + 3,
  );
  let foregroundPixels = 0;

  for (let y = marginY; y < height - marginY; y++) {
    for (let x = marginX; x < width - marginX; x++) {
      const offset = (y * width + x) * 4;
      const colorDifference =
        Math.abs(data[offset] - backgroundRed) +
        Math.abs(data[offset + 1] - backgroundGreen) +
        Math.abs(data[offset + 2] - backgroundBlue);

      if (colorDifference > 32) {
        foregroundPixels++;
      }
    }
  }

  return foregroundPixels / ((width - 2 * marginX) * (height - 2 * marginY));
}

test("la escena 3D se renderiza sin errores", async ({ page }) => {
  const errors: string[] = [];

  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  page.on("requestfailed", (request) => {
    errors.push(`${request.url()} · ${request.failure()?.errorText}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) {
      errors.push(`${response.status()} · ${response.url()}`);
    }
  });

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  const canvas = page.locator("canvas#scene");
  await expect(canvas).toBeVisible();
  await expect(page.locator("#scene-status")).toBeHidden({ timeout: 20_000 });

  // A uniform canvas can still be marked ready after clearing the framebuffer.
  await expect.poll(
    async () => foregroundRatio(await canvas.screenshot({ scale: "css" })),
    { message: "La escena debe mostrar geometría sobre el fondo", timeout: 10_000 },
  ).toBeGreaterThan(0.01);
  expect(errors, "Errores del navegador durante la carga de la escena").toEqual([]);
});
