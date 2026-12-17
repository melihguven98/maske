import { describe, expect, test } from "vitest";
import { isValidTaxId } from "./tax-id";

// Independent reference in the left-to-right form: for j = 0..8,
// c = (v + 9 - j) mod 10, term = c * 2^(9 - j) mod 9, with 0 -> 9 when c != 0.
function withCheckDigit(payload: string): string {
	let sum = 0;
	Array.from(payload, Number).forEach((v, j) => {
		const c = (v + 9 - j) % 10;
		if (c === 0) return;
		const term = (c * 2 ** (9 - j)) % 9;
		sum += term === 0 ? 9 : term;
	});
	return `${payload}${(10 - (sum % 10)) % 10}`;
}

// Hand-verified invented number. Its second payload digit from the right (7)
// gives c = 9 and 9 * 4 mod 9 = 0, so the "0 becomes 9" step applies.
const ZERO_TO_NINE = "5839012745";

const GENERATED = [
	"000000000",
	"123456789",
	"987654321",
	"100000000",
	"555555555",
	"024681357",
].map(withCheckDigit);

const VALID = [ZERO_TO_NINE, ...GENERATED];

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

describe("isValidTaxId", () => {
	test("reference helper reproduces the hand-verified literal", () => {
		expect(withCheckDigit("583901274")).toBe(ZERO_TO_NINE);
	});

	test.each(VALID)("accepts %s", (value) => {
		expect(isValidTaxId(value)).toBe(true);
	});

	test("applies the 0 -> 9 step", () => {
		expect(isValidTaxId(ZERO_TO_NINE)).toBe(true);
		// Leaving that term at 0 would give a sum of 36 and check digit 4.
		expect(isValidTaxId("5839012744")).toBe(false);
	});

	test("accepts a leading 0 (no first-digit rule)", () => {
		expect(isValidTaxId(withCheckDigit("024681357"))).toBe(true);
	});

	test.each(VALID)("rejects every single-digit mutation of %s", (value) => {
		for (const mutated of mutations(value)) {
			expect(isValidTaxId(mutated), mutated).toBe(false);
		}
	});

	test.each(["", "583901274", "58390127450", "5"])(
		"rejects wrong length %j",
		(value) => {
			expect(isValidTaxId(value)).toBe(false);
		},
	);

	test.each([
		"583901274a",
		"583 901 2745",
		"583-901-2745",
		"5839.012745",
		"５８３９０１２７４５",
	])("rejects non-digit characters and separators %j", (value) => {
		expect(isValidTaxId(value)).toBe(false);
	});

	test.each([" 5839012745", "5839012745 ", "\t5839012745"])(
		"rejects leading or trailing whitespace %j (no trimming)",
		(value) => {
			expect(isValidTaxId(value)).toBe(false);
		},
	);
});
