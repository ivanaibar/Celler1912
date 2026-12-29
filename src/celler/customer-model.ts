import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import type { Scene } from "@babylonjs/core/scene";
import "@babylonjs/loaders/glTF/2.0/glTFLoader";
import { GLTFLoaderAnimationStartMode } from "@babylonjs/loaders/glTF/glTFFileLoader";
import customerUrl from "../assets/characters/cliente-piloto.glb?url";

export const customerClips = {
  walking: { start: 0, end: 0.99 },
  sitting: { start: 2.75, end: 3.8 },
  seated: { start: 3.8, end: 6.85 },
  rising: { start: 6.85, end: 8.03 },
  standing: { start: 9, end: 11.91 },
};

export function loadCustomerModel(scene: Scene) {
  return LoadAssetContainerAsync(customerUrl, scene, {
    pluginOptions: { gltf: { animationStartMode: GLTFLoaderAnimationStartMode.NONE } },
  });
}
