import { defineConfig } from "@playwright/test";

const previewUrl = "http://127.0.0.1:4179";

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  use: {
    baseURL: previewUrl,
    browserName: "chromium",
    viewport: { width: 1280, height: 800 },
    launchOptions: {
      // The GitHub runner has no GPU for WebGL.
      args: ["--use-gl=angle", "--use-angle=swiftshader"],
    },
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4179 --strictPort",
    url: previewUrl,
  },
});
