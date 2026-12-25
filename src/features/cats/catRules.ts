// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Cat, Perch, Point, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How far from the cursor a perch can be before the cats ignore it. */
const chaseReach = 520

/** Where to look for a free spot, in cat sizes from the best one. The closest come first. */
const nearbySteps = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 3, -3, 4, -4]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Picks the cat that should go after the cursor: the closest one that isn't busy.
 *
 * @param mouse - Where the cursor is
 * @param cats - All the cats
 * @returns The cat, if one is free
 */
export function chooseChaser(mouse: Point, cats: readonly Cat[]): Cat | undefined {
	return cats
		.filter((cat) => cat.act !== "belly" && !cat.isHeld && !cat.isHidden)
		.sort((a, b) => measureDistance(a, mouse) - measureDistance(b, mouse))[0]
}

/**
 * Finds the cat under the cursor.
 *
 * @param mouse - Where the cursor is
 * @param world - The page
 * @returns The cat, if the cursor is on one
 */
export function findCatUnder(mouse: Point, { cats, size }: World) {
	return cats.find((cat) => {
		const middle = { x: cat.x, y: cat.y - size * 0.22 }
		return !cat.isHidden && measureDistance(middle, mouse) < size * 0.36
	})
}

/**
 * Finds the perch a cat is on.
 *
 * @param cat - The cat
 * @param perches - Every perch on the page
 * @returns The perch, unless it's gone from the page
 */
export function findPerch(cat: Cat, perches: readonly Perch[]) {
	return perches.find((perch) => perch.key === cat.perch)
}

/**
 * Finds the free spot on a perch that is closest to where the cat wants to be.
 *
 * @param cat - The cat
 * @param perch - The perch
 * @param wanted - How far along the perch the cat wants to be
 * @param world - The page
 * @returns The spot, or null if the perch has no room
 */
export function findSpot(cat: Cat, perch: Perch, wanted: number, world: World) {
	for (const step of nearbySteps) {
		const spot = keepOnPerch(perch, wanted + step * world.size, world.size)
		if (isRestful(cat, perch, spot, world) && !isTaken(cat, perch, spot, world)) return spot
	}
	return null
}

/**
 * Checks that a cat's body wouldn't cover any text, buttons, photos or diagrams.
 *
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param world - The page
 * @returns Whether nothing is behind the cat
 */
export function isClear(perch: Perch, spot: number, { size, walls }: World) {
	const middle = perch.left + spot
	const left = middle - size * 0.25
	const right = middle + size * 0.25
	const top = perch.top - size * 0.44
	const bottom = perch.top - 2
	return !walls.find((wall) => wall.left < right && wall.right > left && wall.top < bottom && wall.bottom > top)
}

/**
 * Checks that a cat on this perch would be on the screen.
 *
 * @param perch - The perch
 * @param world - The page
 * @returns Whether a cat fits between the perch and the top of the screen
 */
export function isInView(perch: Perch, { size, view }: World) {
	return perch.top > view.top + size * 0.45 && perch.top < view.bottom - 10
}

/**
 * Checks that a cat can walk along a perch without crossing any text.
 *
 * @param perch - The perch
 * @param from - Where the walk starts
 * @param to - Where the walk ends
 * @param world - The page
 * @returns Whether the whole way is clear
 */
export function isPathClear(perch: Perch, from: number, to: number, world: World) {
	const steps = Math.max(1, Math.ceil(Math.abs(to - from) / (world.size * 0.2)))
	for (let step = 0; step <= steps; step++)
		if (!isClear(perch, from + (to - from) * step / steps, world)) return false
	return true
}

/**
 * Checks that a cat can sit somewhere without its body or its tail covering anything.
 *
 * @param cat - The cat
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param world - The page
 * @returns Whether the cat can stay there
 */
export function isRestful(cat: Cat, perch: Perch, spot: number, world: World) {
	if (!isClear(perch, spot, world)) return false
	if (!cat.hasLongTail) return true
	const { size, walls } = world
	const left = perch.left + spot + size * 0.12
	const right = perch.left + spot + size * 0.32
	const bottom = perch.top + size * 0.22
	return !walls.find((wall) => {
		const isBehindTail = wall.left < right && wall.right > left && wall.top < bottom && wall.bottom > perch.top
		return isBehindTail && !wall.isPicture
	})
}

/**
 * Keeps a cat's feet away from the ends of a perch.
 *
 * @param perch - The perch
 * @param spot - Where the cat wants to be
 * @param size - The size of the cat
 * @returns The closest spot that is safely on the perch
 */
export function keepOnPerch(perch: Perch, spot: number, size: number) {
	const margin = Math.min(size * 0.27, perch.width / 2)
	return Math.max(margin, Math.min(perch.width - margin, spot))
}

/**
 * Measures a straight line between two points.
 *
 * @param a - One point
 * @param b - The other point
 * @returns The distance
 */
export function measureDistance(a: Point, b: Point) {
	return Math.hypot(a.x - b.x, a.y - b.y)
}

/**
 * Finds the best perch for following the cursor. Cats prefer one just under it.
 *
 * @param mouse - Where the cursor is
 * @param perches - The perches to choose from
 * @returns The perch, if one is close enough
 */
export function nearestPerch(mouse: Point, perches: readonly Perch[]): Perch | undefined {
	return perches
		.map((perch) => ({ effort: measureEffort(mouse, perch), perch }))
		.filter(({ effort }) => effort < chaseReach)
		.sort((a, b) => a.effort - b.effort)
		.map(({ perch }) => perch)[0]
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Checks whether another cat is already there, or on the way.
 *
 * @param cat - The cat that wants the spot
 * @param perch - The perch
 * @param spot - How far along the perch
 * @param world - The page
 * @returns Whether the spot is taken
 */
function isTaken(cat: Cat, perch: Perch, spot: number, { cats, size }: World) {
	const neighbor = cats.find((other) => {
		const place = other.goal === null ? other.spot : other.goal
		return other !== cat && other.perch === perch.key && Math.abs(place - spot) <= size * 0.46
	})
	return Boolean(neighbor)
}

/**
 * Scores how far a perch is from the cursor. A perch above the cursor counts as further away than one below it.
 *
 * @param mouse - Where the cursor is
 * @param perch - The perch
 * @returns The score. Lower is better.
 */
function measureEffort(mouse: Point, perch: Perch) {
	const across = Math.max(perch.left - mouse.x, 0, mouse.x - perch.left - perch.width)
	const down = perch.top - mouse.y
	const vertical = down < -20 ? -down * 1.6 : Math.abs(down)
	return across + vertical
}
