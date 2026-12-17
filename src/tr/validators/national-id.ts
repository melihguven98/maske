/**
 * Checks a Turkish national identity number (TC kimlik no).
 *
 * Accepts exactly 11 ASCII digits with no separators or surrounding
 * whitespace. The first digit must not be 0 and both check digits must match.
 */
export function isValidNationalId(value: string): boolean {
	if (!/^[1-9][0-9]{10}$/.test(value)) {
		return false;
	}
	const digit = (index: number): number => value.charCodeAt(index) - 48;
	const oddSum = digit(0) + digit(2) + digit(4) + digit(6) + digit(8);
	const evenSum = digit(1) + digit(3) + digit(5) + digit(7);
	// 7 * oddSum - evenSum can be negative; JS `%` keeps the sign, so fold it
	// back into 0..9 to get the mathematical modulo.
	const tenth = (((oddSum * 7 - evenSum) % 10) + 10) % 10;
	if (digit(9) !== tenth) {
		return false;
	}
	// Numbers starting with 99 (foreign residents) go through the same rule;
	// whether they use a different checksum could not be verified.
	return digit(10) === (oddSum + evenSum + tenth) % 10;
}
