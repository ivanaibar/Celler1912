import { Engine } from "@babylonjs/core/Engines/engine";
import { createScene } from "./scene";
import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#scene")!;
const status = document.querySelector<HTMLParagraphElement>("#scene-status")!;

function start() {
  let engine: Engine | undefined;

  try {
    engine = new Engine(canvas, true, undefined, true);
    const scene = createScene(engine);
    const resize = new ResizeObserver(() => engine?.resize());
    resize.observe(canvas);

    const renderEngine = engine;
    scene.executeWhenReady(() => {
      scene.onAfterRenderObservable.addOnce(() => {
        status.hidden = true;
      });
      renderEngine.runRenderLoop(() => scene.render());
    });

    import.meta.hot?.dispose(() => {
      resize.disconnect();
      engine?.dispose();
    });
  } catch (error) {
    engine?.dispose();
    status.textContent = "No se ha podido iniciar la escena 3D. Comprueba que WebGL está disponible y recarga la página.";
    console.error("Error al iniciar la escena 3D", error);
  }
}

start();
