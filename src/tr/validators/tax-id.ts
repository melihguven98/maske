/**
 * Checks a Turkish tax identification number (vergi kimlik no).
 *
 * Accepts exactly 10 ASCII digits with no separators or surrounding
 * whitespace; the last digit is the check digit. No rule is placed on the
 * first digit because none could be verified.
 */
export function isValidTaxId(value: string): boolean {
	if (!/^[0-9]{10}$/.test(value)) {
		return false;
	}
	let sum = 0;
	for (let index = 0; index < 9; index++) {
		// Weight position counted from the right of the 9-digit payload (1..9).
		const position = 9 - index;
		const shifted = (value.charCodeAt(index) - 48 + position) % 10;
		if (shifted !== 0) {
			const term = (shifted * 2 ** position) % 9;
			sum += term === 0 ? 9 : term;
		}
	}
	const checkDigit = (10 - (sum % 10)) % 10;
	return value.charCodeAt(9) - 48 === checkDigit;
}
