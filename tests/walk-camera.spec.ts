import { NullEngine } from "@babylonjs/core/Engines/nullEngine.js";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder.js";
import { Scene } from "@babylonjs/core/scene.js";
import { expect, test } from "@playwright/test";
import { createWalkCamera, setWalkCollider } from "../src/walk-camera";

for (const [label, centerHeight] of [["bajo", 0.23], ["alto", 1.48]] as const) {
  test(`un obstáculo ${label} bloquea al visitante sin alterar la altura de los ojos`, () => {
    const engine = new NullEngine();
    try {
      const scene = new Scene(engine);
      scene.collisionsEnabled = true;
      const camera = createWalkCamera(scene);
      const eyeHeight = camera.position.y;
      camera.position.z = -2;
      const obstacle = CreateBox("obstáculo", { width: 1, height: 0.46, depth: 0.6 }, scene);
      obstacle.position.y = centerHeight;
      obstacle.checkCollisions = true;
      obstacle.computeWorldMatrix(true);

      for (let frame = 0; frame < 60; frame++) {
        camera.cameraDirection.set(0, 0, 0.07);
        camera.update();
        expect(camera.position.y).toBe(eyeHeight);
      }

      setWalkCollider(obstacle);
      obstacle.computeWorldMatrix(true);
      camera.position.z = -2;
      for (let frame = 0; frame < 60; frame++) {
        camera.cameraDirection.set(0, 0, 0.07);
        camera.update();
        expect(camera.position.y).toBe(eyeHeight);
      }

      expect(camera.position.z).toBeGreaterThan(-1);
      expect(camera.position.z).toBeLessThan(-0.3);

      for (let frame = 0; frame < 20; frame++) {
        camera.cameraDirection.set(0.07, 0, 0);
        camera.update();
      }
      expect(camera.position.x).toBeGreaterThan(1);
      expect(camera.position.y).toBe(eyeHeight);
    } finally {
      engine.dispose();
    }
  });
}
