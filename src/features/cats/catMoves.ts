// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { findPerch, findSpot, isPathClear, keepOnPerch, measureDistance } from "./catRules"
import type { Act, Cat, Perch, Point, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const runSpeed = 430
const walkSpeed = 130

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a cat that hasn't come onto the page yet.
 *
 * @param order - Which cat it is: 0, 1 or 2
 * @param hasLongTail - Whether the tail hangs below the perch
 * @returns The cat
 */
export function createCat(order: number, hasLongTail: boolean): Cat {
	return {
		act: "sit",
		actEnd: 0,
		actStart: 0,
		direction: 1,
		goal: null,
		hasLongTail,
		isChasing: false,
		isHeld: false,
		isHidden: true,
		jump: null,
		missed: 0,
		order,
		perch: null,
		spot: 0,
		x: 0,
		y: 0
	}
}

/**
 * Sends a cat to a spot. It walks or runs if the way is clear, and jumps if it isn't.
 *
 * @param cat - The cat
 * @param perch - The perch to go to
 * @param x - Where to go, measured from the left of the page
 * @param world - The page
 */
export function goTo(cat: Cat, perch: Perch, x: number, world: World) {
	const spot = findSpot(cat, perch, x - perch.left, world)
	if (spot === null) return
	const distance = Math.abs(spot - cat.spot)
	const isSamePerch = cat.perch === perch.key
	if (isSamePerch && distance < 26) return
	if (!isSamePerch || !isPathClear(perch, cat.spot, spot, world)) {
		jumpTo(cat, perch, spot, cat, world.now)
		return
	}
	const act = distance > 230 ? "run" : "walk"
	startAct(cat, act, world.now, Infinity)
	cat.goal = spot
}

/**
 * Starts a jump.
 *
 * @param cat - The cat
 * @param perch - The perch to land on
 * @param spot - Where to land on it
 * @param from - Where the jump starts
 * @param now - The time
 */
export function jumpTo(cat: Cat, perch: Perch, spot: number, from: Point, now: number) {
	const landing = { x: perch.left + spot, y: perch.top }
	const distance = measureDistance(from, landing)
	startAct(cat, "jump", now, Infinity)
	cat.direction = landing.x >= from.x ? 1 : -1
	cat.isHidden = false
	cat.jump = {
		duration: Math.max(0.45, Math.min(0.95, distance / 1000)),
		from: { x: from.x, y: from.y },
		height: 50 + Math.min(120, distance * 0.16),
		start: now
	}
	cat.perch = perch.key
	cat.spot = spot
	cat.x = from.x
	cat.y = from.y
}

/**
 * Moves a cat a little. This runs for every frame.
 *
 * @param cat - The cat
 * @param elapsed - The time since the last frame
 * @param world - The page
 */
export function move(cat: Cat, elapsed: number, world: World) {
	const perch = findPerch(cat, world.perches)
	if (!perch) {
		cat.jump = null
		return
	}
	if (cat.goal !== null) walk(cat, cat.goal, elapsed, world.now)
	const landing = { x: perch.left + keepOnPerch(perch, cat.spot, world.size), y: perch.top }
	if (cat.jump) fly(cat, cat.jump, landing, world.now)
	else Object.assign(cat, landing)
}

/**
 * Rolls a cat onto its back. A cat in the middle of a jump can't be petted.
 *
 * @param cat - The cat
 * @param now - The time
 */
export function pet(cat: Cat, now: number) {
	if (!cat.jump) startAct(cat, "belly", now, 2.6)
}

/**
 * Makes a cat do something new, on the spot.
 *
 * @param cat - The cat
 * @param act - What to do
 * @param now - The time
 * @param seconds - How long to do it for
 */
export function startAct(cat: Cat, act: Act, now: number, seconds: number) {
	cat.act = act
	cat.actEnd = now + seconds
	cat.actStart = now
	cat.goal = null
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Moves a cat along its jump.
 *
 * @param cat - The cat
 * @param jump - The jump
 * @param landing - Where it ends. The page can move during a jump, so this is measured again every time.
 * @param now - The time
 */
function fly(cat: Cat, jump: NonNullable<Cat["jump"]>, landing: Point, now: number) {
	const progress = Math.min(1, (now - jump.start) / jump.duration)
	cat.x = jump.from.x + (landing.x - jump.from.x) * progress
	cat.y = jump.from.y + (landing.y - jump.from.y) * progress - Math.sin(Math.PI * progress) * jump.height
	if (progress < 1) return
	cat.jump = null
	cat.y = landing.y
	startAct(cat, "sit", now, 4)
}

/**
 * Moves a cat along its perch. A cat that caught up with the cursor wiggles, ready to pounce.
 *
 * @param cat - The cat
 * @param goal - Where it's going
 * @param elapsed - The time since the last frame
 * @param now - The time
 */
function walk(cat: Cat, goal: number, elapsed: number, now: number) {
	const speed = cat.act === "run" ? runSpeed : walkSpeed
	const gap = goal - cat.spot
	cat.direction = gap > 0 ? 1 : -1
	if (Math.abs(gap) > speed * elapsed) {
		cat.spot += cat.direction * speed * elapsed
		return
	}
	cat.spot = goal
	if (cat.isChasing) startAct(cat, "wiggle", now, 0.9)
	else startAct(cat, "sit", now, 4)
	cat.isChasing = false
}
