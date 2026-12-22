import { expect, test, type Page } from "@playwright/test";
import { PNG } from "pngjs";

const visitStart = Date.UTC(2026, 0, 1);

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

function changedRatio(before: Buffer, after: Buffer): number {
  const first = PNG.sync.read(before).data;
  const second = PNG.sync.read(after).data;
  let changed = 0;
  for (let offset = 0; offset < first.length; offset += 4) {
    const difference =
      Math.abs(first[offset] - second[offset]) +
      Math.abs(first[offset + 1] - second[offset + 1]) +
      Math.abs(first[offset + 2] - second[offset + 2]);
    if (difference > 42) changed++;
  }
  return changed / (first.length / 4);
}

async function openVisit(page: Page) {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  const canvas = page.locator("canvas#scene");
  await expect(canvas).toBeVisible();
  await expect(page.locator("#scene-status")).toBeHidden({ timeout: 20_000 });
  await expect(page.getByRole("status", { name: "Zona actual" })).toHaveText("Calle");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("No se pudo localizar el área de visita");
  return { canvas, bounds, area: page.locator("#area") };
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

  const { canvas } = await openVisit(page);

  // A uniform canvas can still be marked ready after clearing the framebuffer.
  await expect.poll(
    async () => foregroundRatio(await canvas.screenshot({ scale: "css" })),
    { message: "La escena debe mostrar geometría sobre el fondo", timeout: 10_000 },
  ).toBeGreaterThan(0.01);
  expect(errors, "Errores del navegador durante la carga de la escena").toEqual([]);
});

test("en escritorio se puede mirar mientras se camina por la puerta", async ({ page }) => {
  await page.setViewportSize({ width: 480, height: 320 });
  await page.clock.install({ time: visitStart });
  const { canvas, bounds, area } = await openVisit(page);
  await canvas.focus();
  await page.clock.pauseAt(visitStart + 60_000);
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  const street = await page.screenshot({ clip: bounds, scale: "css" });

  await page.mouse.move(x, y);
  await page.mouse.down();
  // Aim at the wall beside the doorway before correcting the turn while walking.
  await page.mouse.move(x + 124, y + 30);
  await page.clock.runFor(34);
  expect(changedRatio(street, await page.screenshot({ clip: bounds, scale: "css" }))).toBeGreaterThan(0.06);

  await page.keyboard.down("KeyW");
  // Advance the same walking frames during the turn on each runner.
  for (let step = 1; step <= 4; step++) {
    await page.mouse.move(x + 124 - 29 * step, y + 30 - 3.5 * step);
    await page.clock.runFor(32);
  }
  await page.clock.runFor(2120);
  await expect(area).toHaveText("Interior");
  await page.keyboard.up("KeyW");
  await page.mouse.up();

  await page.keyboard.down("KeyS");
  await page.clock.runFor(550);
  await expect(area).toHaveText("Calle");
  await page.keyboard.up("KeyS");
});

test("las flechas permiten entrar y volver a la calle", async ({ page }) => {
  await page.setViewportSize({ width: 480, height: 320 });
  await page.clock.install({ time: visitStart });
  const { canvas, area } = await openVisit(page);
  await canvas.focus();
  await page.clock.pauseAt(visitStart + 60_000);

  await page.keyboard.down("ArrowUp");
  await page.clock.runFor(2200);
  await expect(area).toHaveText("Interior");
  await page.keyboard.up("ArrowUp");

  await page.keyboard.down("ArrowDown");
  await page.clock.runFor(500);
  await expect(area).toHaveText("Calle");
  await page.keyboard.up("ArrowDown");
});

test("la fachada impide entrar a través de un muro", async ({ page }) => {
  // Use fewer pixels while the clock renders every simulated frame.
  await page.setViewportSize({ width: 640, height: 400 });
  await page.clock.install({ time: visitStart });
  const { canvas, bounds, area } = await openVisit(page);
  await canvas.focus();
  await page.clock.pauseAt(visitStart + 60_000);

  // Drive the same amount of movement even when the software renderer is slow.
  await page.keyboard.down("KeyA");
  await page.clock.runFor(740);
  await page.keyboard.up("KeyA");
  await page.keyboard.down("KeyW");
  await page.clock.runFor(2150);
  await expect(area).toHaveText("Calle");
  const atWall = await page.screenshot({ clip: bounds, scale: "css" });
  await page.clock.runFor(200);
  expect(changedRatio(atWall, await page.screenshot({ clip: bounds, scale: "css" }))).toBeLessThan(0.005);
  await page.keyboard.up("KeyW");
});

test.describe("controles táctiles", () => {
  test.use({ viewport: { width: 390, height: 640 }, isMobile: true, hasTouch: true });

  test("dos dedos controlan el movimiento y la cámara de forma independiente", async ({ page }) => {
    await page.clock.install({ time: visitStart });
    const { bounds, area } = await openVisit(page);
    const movementControl = page.locator("#joystick");
    const lookControl = page.locator("#look-joystick");
    const movementThumb = page.locator("#joystick-thumb");
    const lookThumb = page.locator("#look-joystick-thumb");
    await expect(movementControl).toBeVisible();
    await expect(lookControl).toBeVisible();
    const movementBounds = await movementControl.boundingBox();
    const lookBounds = await lookControl.boundingBox();
    if (!movementBounds || !lookBounds) throw new Error("No se pudieron localizar los joysticks");
    expect(movementBounds.x + movementBounds.width).toBeLessThan(lookBounds.x);

    const client = await page.context().newCDPSession(page);
    const movement = { id: 1, x: movementBounds.x + movementBounds.width / 2, y: movementBounds.y + movementBounds.height / 2 };
    const look = { id: 2, x: lookBounds.x + lookBounds.width / 2, y: lookBounds.y + lookBounds.height / 2 };
    const walking = { ...movement, y: movement.y - 42 };
    const sceneCrop = { ...bounds, height: bounds.height * 0.65 };

    await page.clock.pauseAt(visitStart + 60_000);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [movement] });
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [movement, look] });
    const street = await page.screenshot({ clip: sceneCrop, scale: "css" });

    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [movement, { ...look, x: look.x + 42 }],
    });
    await expect(lookThumb).toHaveCSS("transform", /^matrix\(1, 0, 0, 1, [1-9]/);
    await page.clock.runFor(224);
    expect(changedRatio(street, await page.screenshot({ clip: sceneCrop, scale: "css" }))).toBeGreaterThan(0.06);

    // Correct the turn while starting to walk, then keep the left stick engaged.
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [walking, { ...look, x: look.x - 42 }],
    });
    await expect(lookThumb).toHaveCSS("transform", /^matrix\(1, 0, 0, 1, -[1-9]/);
    await expect(movementThumb).toHaveCSS("transform", /^matrix\(1, 0, 0, 1, 0, -[1-9]/);
    await page.clock.runFor(224);
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [walking, look] });
    await expect(lookThumb).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
    await page.clock.runFor(2016);
    await expect(area).toHaveText("Interior");
    await client.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    await expect(movementThumb).toHaveCSS("transform", "none");
    await expect(lookThumb).toHaveCSS("transform", "none");
  });
});
