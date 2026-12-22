import type { VisitorInput } from "./visit/visitor";

const directions = {
  right: ["KeyD", "ArrowRight"],
  left: ["KeyA", "ArrowLeft"],
  forward: ["KeyW", "ArrowUp"],
  back: ["KeyS", "ArrowDown"],
};
const movementKeys = new Set(Object.values(directions).flat());
const lookPixelsPerSecond = 320;

function bindStick(control: HTMLElement, thumb: HTMLElement, options: AddEventListenerOptions) {
  let pointer: number | undefined;
  let x = 0;
  let y = 0;

  function move(event: PointerEvent) {
    const bounds = control.getBoundingClientRect();
    const radius = Math.max(1, (bounds.width - thumb.offsetWidth) / 2);
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    const distance = Math.hypot(dx, dy);
    const deadZone = radius * 0.12;
    const strength = Math.min(1, Math.max(0, (distance - deadZone) / (radius - deadZone)));
    x = strength * dx / Math.max(distance, 1);
    y = strength * dy / Math.max(distance, 1);
    thumb.style.transform = `translate(${x * radius}px, ${y * radius}px)`;
  }

  function reset() {
    const captured = pointer;
    pointer = undefined;
    x = 0;
    y = 0;
    thumb.style.transform = "";
    if (captured !== undefined && control.hasPointerCapture(captured)) {
      control.releasePointerCapture(captured);
    }
  }

  control.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || pointer !== undefined) return;
    pointer = event.pointerId;
    control.setPointerCapture(event.pointerId);
    move(event);
  }, options);

  control.addEventListener("pointermove", (event) => {
    if (event.pointerId === pointer) move(event);
  }, options);

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    control.addEventListener(type, (event) => {
      if (event.pointerId === pointer) reset();
    }, options);
  }

  return { get x() { return x; }, get y() { return y; }, reset };
}

export function createControls(
  canvas: HTMLCanvasElement,
  visitor: VisitorInput,
  joystick: HTMLElement,
  thumb: HTMLElement,
  lookJoystick: HTMLElement,
  lookThumb: HTMLElement,
  captureButton: HTMLButtonElement,
) {
  const events = new AbortController();
  const options = { signal: events.signal };
  const keys = new Set<string>();
  const movement = bindStick(joystick, thumb, options);
  const look = bindStick(lookJoystick, lookThumb, options);
  let lookPointer: number | undefined;
  let lastLookX = 0;
  let lastLookY = 0;

  function reset() {
    keys.clear();
    lookPointer = undefined;
    movement.reset();
    look.reset();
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

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.pointerType === "touch") return;
    if (event.button !== 0 || lookPointer !== undefined || document.pointerLockElement === canvas) return;
    canvas.focus({ preventScroll: true });
    lookPointer = event.pointerId;
    lastLookX = event.clientX;
    lastLookY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  }, options);

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== lookPointer || document.pointerLockElement === canvas) return;
    visitor.look(event.clientX - lastLookX, event.clientY - lastLookY);
    lastLookX = event.clientX;
    lastLookY = event.clientY;
  }, options);

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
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
    if (document.pointerLockElement === canvas) visitor.look(event.movementX, event.movementY);
  }, options);

  function update(elapsedMilliseconds: number) {
    const pressed = (codes: string[]) => Number(codes.some((code) => keys.has(code)));
    const x = pressed(directions.right) - pressed(directions.left) + movement.x;
    const z = pressed(directions.forward) - pressed(directions.back) - movement.y;
    if (look.x || look.y) {
      const turn = lookPixelsPerSecond * Math.min(elapsedMilliseconds, 50) / 1000;
      visitor.look(look.x * turn, look.y * turn);
    }
    visitor.walk(x, z, elapsedMilliseconds);
  }

  return {
    update,
    dispose() {
      reset();
      events.abort();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    },
  };
}
