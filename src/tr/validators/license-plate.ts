// Allowed letter count -> digit counts for civil plates.
const DIGIT_COUNTS: Record<number, readonly number[]> = {
	1: [4, 5],
	2: [3, 4],
	3: [2, 3],
};

/**
 * Checks a Turkish civil vehicle registration plate: province code 01-81,
 * 1-3 letters, 2-5 digits, in one of the six regulated combinations.
 *
 * Letters are case-insensitive ASCII A-Z. Groups may be separated by a single
 * space or hyphen, or not at all. Leading or trailing whitespace is rejected.
 * Special plates outside the six patterns (e.g. name plates) are rejected.
 */
export function isValidLicensePlate(value: string): boolean {
	// All 26 letters are accepted: the reported exclusions (Q, W, X, O and
	// others) could not be verified. Leading zeros in the digit group are
	// allowed because regulated plates such as `CD 0001` use them.
	const match =
		/^(0[1-9]|[1-7][0-9]|8[01])[ -]?([A-Za-z]{1,3})[ -]?([0-9]{2,5})$/.exec(
			value,
		);
	if (match === null) {
		return false;
	}
	const letters = match[2] ?? "";
	const digits = match[3] ?? "";
	return DIGIT_COUNTS[letters.length]?.includes(digits.length) ?? false;
}
