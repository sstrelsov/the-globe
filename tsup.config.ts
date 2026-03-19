import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    "react",
    "three",
    "@react-three/fiber",
    "@react-three/drei",
    "gsap",
    "react-use-gesture",
  ],
});
