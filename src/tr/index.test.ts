import { expect, test } from "vitest";
import { locale } from "./index";

test("tr entry exports its locale code", () => {
	expect(locale).toBe("tr");
});
