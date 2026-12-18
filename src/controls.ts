import type { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";

const movementKeys = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight",
]);
const walkSpeed = 3.2;
const stickRadius = 34;
const lookSensitivity = 0.003;

export function createControls(
  canvas: HTMLCanvasElement,
  camera: FreeCamera,
  joystick: HTMLElement,
  thumb: HTMLElement,
  captureButton: HTMLButtonElement,
) {
  const events = new AbortController();
  const options = { signal: events.signal };
  const keys = new Set<string>();
  let stickPointer: number | undefined;
  let lookPointer: number | undefined;
  let stickX = 0;
  let stickY = 0;
  let lastLookX = 0;
  let lastLookY = 0;

  function look(deltaX: number, deltaY: number) {
    camera.rotation.y += deltaX * lookSensitivity;
    const pitch = camera.rotation.x + deltaY * lookSensitivity;
    camera.rotation.x = Math.max(-1.35, Math.min(1.35, pitch));
  }

  function updateStick(event: PointerEvent) {
    const bounds = joystick.getBoundingClientRect();
    const x = event.clientX - (bounds.left + bounds.width / 2);
    const y = event.clientY - (bounds.top + bounds.height / 2);
    const distance = Math.max(stickRadius, Math.hypot(x, y));
    stickX = x / distance;
    stickY = y / distance;
    thumb.style.transform = `translate(${stickX * stickRadius}px, ${stickY * stickRadius}px)`;
  }

  function stopStick() {
    stickPointer = undefined;
    stickX = 0;
    stickY = 0;
    thumb.style.transform = "";
  }

  function reset() {
    keys.clear();
    lookPointer = undefined;
    stopStick();
  }

  canvas.addEventListener("keydown", (event) => {
    if (!movementKeys.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    keys.add(event.code);
  }, options);

  window.addEventListener("keyup", (event) => keys.delete(event.code), options);
  canvas.addEventListener("blur", () => keys.clear(), options);
  window.addEventListener("blur", reset, options);
  document.addEventListener("visibilitychange", reset, options);

  joystick.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || stickPointer !== undefined) return;
    stickPointer = event.pointerId;
    joystick.setPointerCapture(event.pointerId);
    updateStick(event);
  }, options);

  joystick.addEventListener("pointermove", (event) => {
    if (event.pointerId === stickPointer) updateStick(event);
  }, options);

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary && event.pointerType !== "touch") return;
    if (event.button !== 0 || lookPointer !== undefined || document.pointerLockElement === canvas) return;
    canvas.focus({ preventScroll: true });
    lookPointer = event.pointerId;
    lastLookX = event.clientX;
    lastLookY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  }, options);

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== lookPointer || document.pointerLockElement === canvas) return;
    look(event.clientX - lastLookX, event.clientY - lastLookY);
    lastLookX = event.clientX;
    lastLookY = event.clientY;
  }, options);

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    joystick.addEventListener(type, (event) => {
      if (event.pointerId === stickPointer) stopStick();
    }, options);
    canvas.addEventListener(type, (event) => {
      if (event.pointerId === lookPointer) lookPointer = undefined;
    }, options);
  }

  captureButton.hidden = typeof canvas.requestPointerLock !== "function";
  captureButton.addEventListener("click", async () => {
    canvas.focus({ preventScroll: true });
    try {
      await canvas.requestPointerLock();
    } catch {
      canvas.focus({ preventScroll: true });
    }
  }, options);

  document.addEventListener("pointerlockchange", () => {
    const locked = document.pointerLockElement === canvas;
    captureButton.hidden = locked;
    canvas.classList.toggle("pointer-locked", locked);
    if (!locked) reset();
  }, options);

  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement === canvas) look(event.movementX, event.movementY);
  }, options);

  function update(elapsedMilliseconds: number) {
    const right = Number(keys.has("KeyD") || keys.has("ArrowRight"));
    const left = Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    const forward = Number(keys.has("KeyW") || keys.has("ArrowUp"));
    const back = Number(keys.has("KeyS") || keys.has("ArrowDown"));

    const x = right - left + stickX;
    const z = forward - back - stickY;
    const step = walkSpeed * Math.min(elapsedMilliseconds, 50) / 1000 / Math.max(1, Math.hypot(x, z));
    const yaw = camera.rotation.y;
    camera.cameraDirection.set(
      (x * Math.cos(yaw) + z * Math.sin(yaw)) * step,
      0,
      (z * Math.cos(yaw) - x * Math.sin(yaw)) * step,
    );
  }

  return {
    update,
    dispose() {
      events.abort();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    },
  };
}
