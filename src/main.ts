import { Engine } from "@babylonjs/core/Engines/engine";
import { createControls } from "./controls";
import { createScene, isInside } from "./scene";
import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#scene")!;
const status = document.querySelector<HTMLParagraphElement>("#scene-status")!;
const area = document.querySelector<HTMLOutputElement>("#area")!;
const game = document.querySelector<HTMLElement>(".game")!;
const joystick = document.querySelector<HTMLElement>("#joystick")!;
const thumb = document.querySelector<HTMLElement>("#joystick-thumb")!;
const captureButton = document.querySelector<HTMLButtonElement>("#capture-mouse")!;

function start() {
  let engine: Engine | undefined;

  try {
    engine = new Engine(canvas, true, undefined, true);
    const renderEngine = engine;
    const { scene, camera } = createScene(renderEngine);
    const controls = createControls(canvas, camera, joystick, thumb, captureButton);
    const resize = new ResizeObserver(() => renderEngine.resize());
    resize.observe(canvas);

    scene.executeWhenReady(() => {
      scene.onAfterRenderObservable.addOnce(() => {
        status.hidden = true;
        game.classList.add("ready");
      });

      renderEngine.runRenderLoop(() => {
        controls.update(renderEngine.getDeltaTime());
        scene.render();
        const location = isInside(camera.position) ? "Interior" : "Calle";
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
