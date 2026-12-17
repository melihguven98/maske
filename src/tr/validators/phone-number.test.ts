import { describe, expect, test } from "vitest";
import { isValidPhoneNumber } from "./phone-number";

// Invented numbers. Mobile samples use the 500 prefix (not allocated as of the
// 2026-12-16 numbering report) and geographic samples use a subscriber number
// starting with 0, so none of them should reach a real line.
describe("isValidPhoneNumber", () => {
	test.each([
		["bare 10 digits", "5000004567"],
		["trunk 0", "05000004567"],
		["trunk 0 with spaces", "0500 000 45 67"],
		["trunk 0 with hyphens", "0500-000-45-67"],
		["trunk 0 with dots", "0500.000.45.67"],
		["trunk 0 with parentheses", "0 (500) 000 45 67"],
		["parenthesised trunk and prefix", "(0500) 000 45 67"],
		["compact parentheses", "0(500)0004567"],
		["+90 compact", "+905000004567"],
		["+90 with spaces", "+90 500 000 45 67"],
		["+90 with parentheses", "+90 (500) 000 45 67"],
		["+90 (0) form", "+90 (0)500 000 45 67"],
		["+90 0 form without parentheses", "+90 0500 000 45 67"],
		["0090 prefix", "0090 500 000 45 67"],
		["0090 compact", "00905000004567"],
		["90 prefix", "90 500 000 45 67"],
		["90 compact", "905000004567"],
	])("accepts mobile written as %s: %j", (_form, value) => {
		expect(isValidPhoneNumber(value)).toBe(true);
	});

	test.each([
		["0212 000 45 67"],
		["+90 312 000 45 67"],
		["(0488) 000 45 67"],
		["2160004567"],
		["0090 232 000 45 67"],
	])("accepts geographic number %j", (value) => {
		expect(isValidPhoneNumber(value)).toBe(true);
	});

	test.each([["0500 000 45 67"], ["0599 000 45 67"], ["0582 000 45 67"]])(
		"accepts any 5xx mobile prefix, assigned or not: %j",
		(value) => {
			expect(isValidPhoneNumber(value)).toBe(true);
		},
	);

	test.each([
		["444 short number", "444 12 34"],
		["444 with trunk 0", "0444 12 34"],
		["444 padded to 10 digits", "444 000 45 67"],
		["location-independent 0850", "0850 000 45 67"],
		["toll-free 0800", "0800 000 45 67"],
		["premium 0900", "0900 000 45 67"],
		["access 0811", "0811 000 45 67"],
		["value-added 0888", "0888 000 45 67"],
		["unassigned geographic 0213", "0213 000 45 67"],
		["unassigned geographic 0392", "0392 000 45 67"],
		["unused range 0612", "0612 000 45 67"],
		["unused range 0712", "0712 000 45 67"],
		["short number", "112"],
		["too short", "0500 000 45 6"],
		["too long", "0500 000 45 678"],
		["too long with +90", "+90 500 000 45 678"],
		["wrong country code", "+49 500 000 45 67"],
		["double trunk 0", "00500 000 45 67"],
		["empty", ""],
	])("rejects %s: %j", (_kind, value) => {
		expect(isValidPhoneNumber(value)).toBe(false);
	});

	test.each([
		["letters", "0500 ABC 45 67"],
		["extension", "0500 000 45 67 x12"],
		["slash", "0500/000 45 67"],
		["plus in the middle", "0500+0004567"],
		["fullwidth digits", "０５３２１２３４５６７"],
		["trailing separator", "0500 000 45 67-"],
	])("rejects leftover characters (%s): %j", (_kind, value) => {
		expect(isValidPhoneNumber(value)).toBe(false);
	});

	test.each([" 0500 000 45 67", "0500 000 45 67 ", "\t+90 500 000 45 67"])(
		"rejects leading or trailing whitespace %j (no trimming)",
		(value) => {
			expect(isValidPhoneNumber(value)).toBe(false);
		},
	);
});
