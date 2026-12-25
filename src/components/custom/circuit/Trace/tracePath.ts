// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Point = readonly [x: number, y: number]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Turns a list of points into a line with rounded corners.
 *
 * @param points - Every corner of the line, including both ends
 * @param radius - How round the corners are. Short stretches get tighter corners so the line never doubles back.
 * @returns The path, for the d attribute of an SVG path
 */
export function tracePath(points: readonly Point[], radius: number) {
	const parts: string[] = []
	for (const [index, corner] of points.entries()) {
		const previous = points[index - 1]
		const next = points[index + 1]
		if (!previous) parts.push(`M${corner.join(" ")}`)
		else if (!next) parts.push(`L${corner.join(" ")}`)
		else {
			const before = room(previous, corner, index === 1)
			const after = room(corner, next, index === points.length - 2)
			const reach = Math.min(radius, before, after)
			const start = moveToward(corner, previous, reach)
			const end = moveToward(corner, next, reach)
			parts.push(`L${start.join(" ")} Q${corner.join(" ")} ${end.join(" ")}`)
		}
	}
	return parts.join(" ")
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the point a set distance along a straight line.
 *
 * @param from - Where the line starts
 * @param to - Where the line goes
 * @param distance - How far to move
 * @returns The new point
 */
function moveToward(from: Point, to: Point, distance: number): Point {
	const length = Math.hypot(to[0] - from[0], to[1] - from[1])
	if (!length) return from
	const share = distance / length
	return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share]
}

/**
 * Finds how much of a stretch one corner may use. A stretch between two corners is shared by both.
 *
 * @param from - Where the stretch starts
 * @param to - Where the stretch ends
 * @param isAtEnd - Whether the stretch is the first or last one
 * @returns The usable length
 */
function room(from: Point, to: Point, isAtEnd: boolean) {
	const length = Math.hypot(to[0] - from[0], to[1] - from[1])
	const usable = isAtEnd ? length : length / 2
	return usable
}
