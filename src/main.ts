import { Engine } from "@babylonjs/core/Engines/engine";
import { createControls } from "./controls";
import { createScene } from "./scene";
import { visitZone } from "./visit/navigation";
import { createVisitor } from "./visit/visitor";
import { bindWalkCamera } from "./walk-camera";
import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#scene")!;
const status = document.querySelector<HTMLParagraphElement>("#scene-status")!;
const area = document.querySelector<HTMLOutputElement>("#area")!;
const game = document.querySelector<HTMLElement>(".game")!;
const joystick = document.querySelector<HTMLElement>("#joystick")!;
const thumb = document.querySelector<HTMLElement>("#joystick-thumb")!;
const lookJoystick = document.querySelector<HTMLElement>("#look-joystick")!;
const lookThumb = document.querySelector<HTMLElement>("#look-joystick-thumb")!;
const captureButton = document.querySelector<HTMLButtonElement>("#capture-mouse")!;

async function start() {
  let engine: Engine | undefined;

  try {
    engine = new Engine(canvas, true, undefined, true);
    const renderEngine = engine;
    const pilot = new URLSearchParams(location.search).has("piloto-cliente");
    const { scene, camera, updateCustomers } = await createScene(renderEngine, !pilot);
    let playPilot: (() => void) | undefined;
    if (pilot) {
      camera.position.set(-1.16, 1.5, 0.82);
      camera.rotation.y = -Math.PI / 2;
      camera.rotation.x = 0.20;
      if (canvas.clientWidth < canvas.clientHeight) camera.fov = 1.32;
      const { playCustomerPilot } = await import("./celler/customer-pilot");
      playPilot = await playCustomerPilot(scene);
    }
    const visitor = createVisitor(bindWalkCamera(camera));
    const controls = createControls(canvas, visitor, joystick, thumb, lookJoystick, lookThumb, captureButton);
    const resize = new ResizeObserver(() => renderEngine.resize());
    resize.observe(canvas);

    scene.executeWhenReady(() => {
      scene.onAfterRenderObservable.addOnce(() => {
        status.hidden = true;
        game.classList.add("ready");
        playPilot?.();
      });

      renderEngine.runRenderLoop(() => {
        const elapsedMilliseconds = renderEngine.getDeltaTime();
        controls.update(elapsedMilliseconds);
        updateCustomers(elapsedMilliseconds);
        scene.render();
        const location = visitZone(camera.position) === "interior" ? "Interior" : "Calle";
        if (area.value !== location) area.value = location;
      });
    });

    import.meta.hot?.dispose(() => {
      controls.dispose();
      resize.disconnect();
      renderEngine.dispose();
    });
  } catch (error) {
    engine?.dispose();
    status.textContent = "No se ha podido iniciar la escena 3D. Comprueba que WebGL está disponible y recarga la página.";
    console.error("Error al iniciar la escena 3D", error);
  }
}

start();
