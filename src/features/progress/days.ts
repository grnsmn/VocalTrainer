/** The day as YYYY-MM-DD, in the device's time zone. */
export const dayOf = (d = new Date()) =>
	`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const withDay = (days: string[], day: string): string[] =>
	days.includes(day) ? days : [...days, day];

/** Consecutive days up to today (or yesterday, if there is no training yet today). */
export function streak(days: string[], now = new Date()): number {
	const set = new Set(days);
	const d = new Date(now);
	if (!set.has(dayOf(d))) d.setDate(d.getDate() - 1);
	let n = 0;
	while (set.has(dayOf(d))) {
		n++;
		d.setDate(d.getDate() - 1);
	}
	return n;
}
