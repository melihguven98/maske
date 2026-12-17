import { describe, expect, test } from "vitest";
import { isValidLicensePlate } from "./license-plate";

// Invented plates. Accepted samples use Q, W and X, which are reportedly not
// issued, so they are unlikely to match a real vehicle.
describe("isValidLicensePlate", () => {
	test.each([
		["1 letter + 4 digits", "34 Q 1234"],
		["1 letter + 5 digits", "06 X 12345"],
		["2 letters + 3 digits", "35 QX 123"],
		["2 letters + 4 digits", "01 WQ 1234"],
		["3 letters + 2 digits", "81 QWX 12"],
		["3 letters + 3 digits", "41 XQW 123"],
	])("accepts %s: %j", (_pattern, value) => {
		expect(isValidLicensePlate(value)).toBe(true);
	});

	test.each([
		["no separator", "34QWX123"],
		["hyphens", "34-QWX-123"],
		["mixed separators", "34 QWX-123"],
		["one separator only", "34QWX 123"],
		["lowercase", "34 qwx 123"],
		["mixed case", "34 qWx 123"],
		["leading zeros in digits", "34 QX 0001"],
		["all-zero digits", "34 QX 000"],
		["Q, W and X", "34 QWX 12"],
		["letter O", "61 OF 123"],
	])("accepts %s: %j", (_form, value) => {
		expect(isValidLicensePlate(value)).toBe(true);
	});

	test.each([
		["province 00", "00 ABC 123"],
		["province 82", "82 ABC 123"],
		["province 99", "99 ABC 123"],
		["single-digit province", "6 ABC 123"],
		["three-digit province", "034 ABC 123"],
	])("rejects %s: %j", (_kind, value) => {
		expect(isValidLicensePlate(value)).toBe(false);
	});

	test.each([
		["4 letters", "34 ABCD 12"],
		["4 letters (name-plate style)", "06 TBMM 123"],
		["1 letter + 3 digits", "34 A 123"],
		["1 letter + 2 digits", "34 A 12"],
		["2 letters + 2 digits", "34 AB 12"],
		["2 letters + 5 digits", "34 AB 12345"],
		["3 letters + 4 digits", "34 ABC 1234"],
		["3 letters + 1 digit", "34 ABC 1"],
		["6 digits", "34 A 123456"],
		["no letters", "34 1234"],
		["no digits", "34 ABC"],
	])(
		"rejects combination outside the six patterns (%s): %j",
		(_kind, value) => {
			expect(isValidLicensePlate(value)).toBe(false);
		},
	);

	test.each([
		["double space", "34  ABC 123"],
		["space and hyphen", "34 - ABC 123"],
		["dots", "34.ABC.123"],
		["Turkish letter", "34 ÇAB 123"],
		["dotted capital I", "34 İAB 123"],
		["dotless i", "34 ıAB 123"],
		["Kelvin sign", "34 KAB 123"],
		["fullwidth letters", "34 ＡＢＣ 123"],
		["TR prefix", "TR 34 ABC 123"],
		["empty", ""],
	])("rejects other characters (%s): %j", (_kind, value) => {
		expect(isValidLicensePlate(value)).toBe(false);
	});

	test.each([" 34 ABC 123", "34 ABC 123 ", "34 ABC 123\n"])(
		"rejects leading or trailing whitespace %j (no trimming)",
		(value) => {
			expect(isValidLicensePlate(value)).toBe(false);
		},
	);
});
