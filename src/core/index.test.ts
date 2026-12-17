import { expect, test } from "vitest";
import { version } from "./index";

test("core entry exports a version string", () => {
	expect(version).toBe("0.0.0");
});
