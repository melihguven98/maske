import { defineConfig } from "tsdown";

export default defineConfig({
	entry: {
		index: "./src/core/index.ts",
		tr: "./src/tr/index.ts",
	},
	format: ["esm", "cjs"],
	dts: true,
});
