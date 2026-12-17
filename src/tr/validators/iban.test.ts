import { describe, expect, test } from "vitest";
import { isValidIban } from "./iban";

// Independent reference using BigInt: check digits = 98 - (BBAN + country + "00") mod 97.
function withCheckDigits(country: string, bban: string): string {
	const numeric = Array.from(`${bban}${country}00`, (char) =>
		Number.parseInt(char, 36).toString(),
	).join("");
	const check = 98n - (BigInt(numeric) % 97n);
	return `${country}${check.toString().padStart(2, "0")}${bban}`;
}

// Hand-verified invented IBAN (bank code 00000).
const LITERAL = "TR900000000000001234567890";

// Invented BBANs: bank code 00000, reserve digit 0, 16-character account part.
const GENERATED = [
	"0000000000000000000001",
	"0000009999999999999999",
	"0000000000000000ABCDEF",
	"00000000A0000000000B12",
	"0000000ZZZZZZZZZZZZZZZ",
].map((bban) => withCheckDigits("TR", bban));

const VALID = [LITERAL, ...GENERATED];

function digitMutations(value: string): string[] {
	const result: string[] = [];
	for (let i = 2; i < value.length; i++) {
		const current = value[i] ?? "";
		if (!/[0-9]/.test(current)) continue;
		for (let digit = 0; digit <= 9; digit++) {
			if (String(digit) !== current) {
				result.push(`${value.slice(0, i)}${digit}${value.slice(i + 1)}`);
			}
		}
	}
	return result;
}

function groupsOfFour(value: string): string {
	return value.replace(/(.{4})/g, "$1 ").trim();
}

describe("isValidIban", () => {
	test("reference helper reproduces the hand-verified literal", () => {
		expect(withCheckDigits("TR", LITERAL.slice(4))).toBe(LITERAL);
	});

	test.each(VALID)("accepts %s", (value) => {
		expect(isValidIban(value)).toBe(true);
	});

	test.each(VALID)("accepts %s printed in groups of four", (value) => {
		expect(isValidIban(groupsOfFour(value))).toBe(true);
	});

	test("accepts lower case", () => {
		expect(isValidIban(LITERAL.toLowerCase())).toBe(true);
		expect(isValidIban(GENERATED[2]?.toLowerCase() ?? "")).toBe(true);
	});

	test("accepts irregular spacing between characters", () => {
		expect(isValidIban("TR90 00000 0 0000001234567890")).toBe(true);
		expect(isValidIban("TR90  0000 0000 0000 1234 5678 90")).toBe(true);
	});

	test("accepts a non-zero reserve digit (rule not enforced)", () => {
		expect(isValidIban(withCheckDigits("TR", "0000070000001234567890"))).toBe(
			true,
		);
	});

	test.each(VALID)("rejects every single-digit mutation of %s", (value) => {
		for (const mutated of digitMutations(value)) {
			expect(isValidIban(mutated), mutated).toBe(false);
		}
	});

	test("rejects swapped check digits", () => {
		expect(isValidIban("TR090000000000001234567890")).toBe(false);
	});

	test.each([
		"",
		"TR",
		"TR90000000000000123456789",
		"TR9000000000000012345678901",
	])("rejects wrong length %j", (value) => {
		expect(isValidIban(value)).toBe(false);
	});

	test("rejects other countries even with a valid checksum", () => {
		const foreign = withCheckDigits("DE", "000000000000001234");
		expect(isValidIban(foreign)).toBe(false);
	});

	test("rejects letters outside the account part", () => {
		expect(isValidIban(withCheckDigits("TR", "A000000000001234567890"))).toBe(
			false,
		);
		expect(isValidIban(withCheckDigits("TR", "00000A0000001234567890"))).toBe(
			false,
		);
	});

	test.each([
		"TR90-0000-0000-0000-1234-5678-90",
		"TR90.0000.0000.0000.1234.5678.90",
		"IBAN: TR900000000000001234567890",
		"TR90000000000000123456789Ç",
		"TR90000000000000123456789ı",
		"TR90000000000000123456789İ",
		"ＴＲ900000000000001234567890",
		"TR90 0000000000001234567890",
	])("rejects non-ASCII-alphanumeric characters %j", (value) => {
		expect(isValidIban(value)).toBe(false);
	});

	test.each([` ${LITERAL}`, `${LITERAL} `, `${LITERAL}\n`])(
		"rejects leading or trailing whitespace %j (no trimming)",
		(value) => {
			expect(isValidIban(value)).toBe(false);
		},
	);
});
