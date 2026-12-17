// Geographic area codes assigned in the national numbering plan
// (BTK numbering report dated 2026-12-16). 392 (Northern Cyprus) is not in
// that plan and is not accepted.
const AREA_CODES = new Set([
	"212",
	"216",
	"222",
	"224",
	"226",
	"228",
	"232",
	"236",
	"242",
	"246",
	"248",
	"252",
	"256",
	"258",
	"262",
	"264",
	"266",
	"272",
	"274",
	"276",
	"282",
	"284",
	"286",
	"288",
	"312",
	"318",
	"322",
	"324",
	"326",
	"328",
	"332",
	"338",
	"342",
	"344",
	"346",
	"348",
	"352",
	"354",
	"356",
	"358",
	"362",
	"364",
	"366",
	"368",
	"370",
	"372",
	"374",
	"376",
	"378",
	"380",
	"382",
	"384",
	"386",
	"388",
	"412",
	"414",
	"416",
	"422",
	"424",
	"426",
	"428",
	"432",
	"434",
	"436",
	"438",
	"442",
	"446",
	"452",
	"454",
	"456",
	"458",
	"462",
	"464",
	"466",
	"472",
	"474",
	"476",
	"478",
	"482",
	"484",
	"486",
	"488",
]);

/**
 * Checks a Turkish personal phone number: a mobile number (5xx) or a
 * geographic number with an assigned area code.
 *
 * Accepts an optional `+90`, `0090`, `90` or trunk `0` prefix, a trunk `0`
 * after the country code (`+90 (0)5xx ...`), and spaces, hyphens, dots and
 * parentheses as separators. Leading or trailing whitespace is rejected.
 * Non-personal ranges (444, 8xx, 900) are rejected.
 */
export function isValidPhoneNumber(value: string): boolean {
	// Separator placement (e.g. balanced parentheses) is deliberately not
	// checked: any mix of the allowed separators between digits passes.
	if (!/^\+?[0-9(][0-9 .()-]*[0-9]$/.test(value)) {
		return false;
	}
	const digits = value.replace(/[^0-9]/g, "");
	let national: string;
	if (value.startsWith("+")) {
		if (!digits.startsWith("90")) {
			return false;
		}
		national = stripTrunkZero(digits.slice(2));
	} else if (digits.startsWith("0090")) {
		national = stripTrunkZero(digits.slice(4));
	} else if (digits.startsWith("90") && digits.length > 10) {
		national = stripTrunkZero(digits.slice(2));
	} else {
		national = stripTrunkZero(digits);
	}
	if (national.length !== 10) {
		return false;
	}
	// Any 5xx counts as mobile: the assigned list changes over time, and
	// unassigned prefixes are treated as personal rather than missed. The
	// unverified "subscriber number cannot start with 1" rule is not enforced.
	return national.startsWith("5") || AREA_CODES.has(national.slice(0, 3));
}

function stripTrunkZero(digits: string): string {
	return digits.length === 11 && digits.startsWith("0")
		? digits.slice(1)
		: digits;
}
