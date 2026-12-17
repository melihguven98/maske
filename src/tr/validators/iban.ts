/**
 * Checks a Turkish IBAN.
 *
 * Spaces between characters are ignored and letters may be lower case. The
 * result must be `TR`, two check digits, a 5-digit bank code, one reserve
 * digit and a 16-character alphanumeric account part (26 characters), and
 * pass the ISO 7064 mod 97-10 check. Leading or trailing whitespace is
 * rejected.
 */
export function isValidIban(value: string): boolean {
	if (value.trim() !== value) {
		return false;
	}
	const compact = value.replaceAll(" ", "");
	// Check the character set before upper-casing: `toUpperCase` maps some
	// non-ASCII letters (e.g. dotless i) onto ASCII ones.
	if (!/^[A-Za-z0-9]+$/.test(compact)) {
		return false;
	}
	const iban = compact.toUpperCase();
	// The reserve digit (position 10) is specified as 0, but that rule could
	// not be confirmed as current, so any digit is accepted. Bank codes are
	// not checked against a list either.
	if (!/^TR[0-9]{2}[0-9]{5}[0-9][A-Z0-9]{16}$/.test(iban)) {
		return false;
	}
	return mod97(iban.slice(4) + iban.slice(0, 4)) === 1;
}

/** Remainder of the IBAN numeric form (A=10 ... Z=35) divided by 97. */
function mod97(rearranged: string): number {
	let remainder = 0;
	for (const char of rearranged) {
		const code = char.charCodeAt(0);
		if (code <= 57) {
			remainder = (remainder * 10 + (code - 48)) % 97;
		} else {
			// Letters expand to two digits; the intermediate stays far below 2^53.
			remainder = (remainder * 100 + (code - 55)) % 97;
		}
	}
	return remainder;
}
