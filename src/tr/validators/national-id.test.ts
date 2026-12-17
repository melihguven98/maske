import { describe, expect, test } from "vitest";
import { isValidNationalId } from "./national-id";

// Independent reference: the non-negative form d10 = (10 - (3*odd + even) % 10) % 10,
// equivalent to (7*odd - even) mod 10 because 7 = -3 (mod 10).
function withCheckDigits(payload: string): string {
	const d = Array.from(payload, Number);
	const at = (i: number): number => d[i] ?? Number.NaN;
	const odd = at(0) + at(2) + at(4) + at(6) + at(8);
	const even = at(1) + at(3) + at(5) + at(7);
	const tenth = (10 - ((3 * odd + even) % 10)) % 10;
	const eleventh = (odd + even + tenth) % 10;
	return `${payload}${tenth}${eleventh}`;
}

// Hand-verified invented numbers.
const LITERALS = [
	"12345678264",
	// 7*1 - 9 = -2, so the 10th digit is (-2 mod 10) = 8.
	"10000009088",
];

// Deterministic invented payloads, including a 99-prefixed (foreign resident) one.
const GENERATED = [
	"123456789",
	"987654321",
	"990000000",
	"991234567",
	"500000005",
	"111111111",
	"100000009",
	"200000080",
].map(withCheckDigits);

const VALID = [...LITERALS, ...GENERATED];

function mutations(value: string): string[] {
	const result: string[] = [];
	for (let i = 0; i < value.length; i++) {
		for (let digit = 0; digit <= 9; digit++) {
			if (String(digit) !== value[i]) {
				result.push(`${value.slice(0, i)}${digit}${value.slice(i + 1)}`);
			}
		}
	}
	return result;
}

describe("isValidNationalId", () => {
	test("reference helper reproduces the hand-verified literals", () => {
		for (const literal of LITERALS) {
			expect(withCheckDigits(literal.slice(0, 9))).toBe(literal);
		}
	});

	test.each(VALID)("accepts %s", (value) => {
		expect(isValidNationalId(value)).toBe(true);
	});

	test("accepts a number whose 10th-digit intermediate is negative", () => {
		expect(isValidNationalId("10000009088")).toBe(true);
		// Math.abs(-2) would give 2; that variant must be rejected.
		expect(isValidNationalId("10000009022")).toBe(false);
	});

	test("accepts 99-prefixed numbers with the same rule", () => {
		expect(isValidNationalId(withCheckDigits("990000000"))).toBe(true);
	});

	test.each(VALID)("rejects every single-digit mutation of %s", (value) => {
		for (const mutated of mutations(value)) {
			expect(isValidNationalId(mutated), mutated).toBe(false);
		}
	});

	test("rejects a first digit of 0 even with matching check digits", () => {
		expect(isValidNationalId(withCheckDigits("012345678"))).toBe(false);
	});

	test.each(["", "1234567826", "123456782640", "1"])(
		"rejects wrong length %j",
		(value) => {
			expect(isValidNationalId(value)).toBe(false);
		},
	);

	test.each([
		"1234567826a",
		"123 456 782 64",
		"123-456-782-64",
		"12345678.264",
		"+12345678264",
		"１２３４５６７８２６４",
	])("rejects non-digit characters and separators %j", (value) => {
		expect(isValidNationalId(value)).toBe(false);
	});

	test.each([" 12345678264", "12345678264 ", "12345678264\n"])(
		"rejects leading or trailing whitespace %j (no trimming)",
		(value) => {
			expect(isValidNationalId(value)).toBe(false);
		},
	);
});
