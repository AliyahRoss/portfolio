// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"
import { calmRoom, findPerch, findSpot, isPathClear, keepOnPerch, measureDistance } from "./catRules"
import type { Act, Cat, Jump, Perch, Point, Traits, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How long a cat does something after it lands, unless it's 1.6 seconds. */
const landingSeconds: Partial<Record<Act, number>> = { land: 0.32, sit: 4 }

/** A cat climbs when it has to go up or down further than this many pixels. No cat can jump that high. */
const climbHeight = 230
const climbSpeed = 460

const runSpeed = 430
const walkSpeed = 130

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a cat that hasn't come onto the page yet.
 *
 * @param order - Which cat it is: 0, 1 or 2
 * @param traits - What makes it different from the others
 * @returns The cat
 */
export function createCat(order: number, traits: Traits): Cat {
	return {
		act: "sit",
		actEnd: 0,
		actStart: 0,
		direction: 1,
		goal: null,
		isChasing: false,
		isFocused: false,
		isFriendly: false,
		isHidden: true,
		isInNook: false,
		isPlaced: false,
		jump: null,
		ledge: null,
		missed: 0,
		order,
		outfit: null,
		perch: null,
		scale: 1,
		spot: 0,
		traits,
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
	const spot = findSpot(cat, perch, x - perch.left, calmRoom, world)
	if (spot === null) return
	const distance = Math.abs(spot - cat.spot)
	const isSamePerch = cat.perch === perch.key
	if (isSamePerch && distance < 26) return
	if (!isSamePerch || !isPathClear(perch, cat.spot, spot, world)) {
		jumpTo(cat, perch, spot, cat, world.now)
		return
	}
	const act = distance > 230 ? "run" : "walk"
	// A cat that is already on its way keeps its rhythm
	if (cat.act !== act) startAct(cat, act, world.now, Infinity)
	cat.goal = spot
	cat.isPlaced = false
}

/**
 * Starts a jump. If the way up or down is too far for that, the cat climbs with its claws.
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
	const isClimb = Math.abs(landing.y - from.y) > climbHeight
	const act = isClimb ? "climb" : "jump"
	startAct(cat, act, now, Infinity)
	cat.direction = landing.x >= from.x ? 1 : -1
	// A cat that comes onto the page is already dressed for it
	if (cat.isHidden) cat.outfit = perch.outfit
	cat.isHidden = false
	cat.isInNook = false
	cat.isPlaced = false
	cat.jump = {
		duration: limit(distance / 1000, 0.45, 0.95),
		from: { x: from.x, y: from.y },
		height: 50 + Math.min(120, distance * 0.16),
		next: "sit",
		start: now
	}
	if (isClimb) Object.assign(cat.jump, { duration: limit(distance / climbSpeed, 0.6, 1.9), height: 0 })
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
	grow(cat, elapsed, world)
	// Whoever holds the cat moves it
	if (cat.act === "held") return
	if (cat.act === "land" && world.now >= cat.actEnd) startAct(cat, "glare", world.now, 1.6)
	if (cat.isInNook && world.nook) {
		cat.x = world.nook.x
		cat.y = world.nook.y
		return
	}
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
 * Rolls a cat onto its back. A cat that is jumping, fighting or being held can't be petted.
 *
 * @param cat - The cat
 * @param now - The time
 */
export function pet(cat: Cat, now: number) {
	const isBusy = Boolean(cat.jump) || cat.act === "fight" || cat.act === "held"
	if (!isBusy) startAct(cat, "belly", now, 2.6)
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
function fly(cat: Cat, jump: Jump, landing: Point, now: number) {
	const progress = Math.min(1, (now - jump.start) / jump.duration)
	// A cat that is let go falls faster and faster
	const isFalling = !jump.height && cat.act !== "climb"
	const fallen = isFalling ? progress ** 2 : progress
	cat.x = jump.from.x + (landing.x - jump.from.x) * progress
	cat.y = jump.from.y + (landing.y - jump.from.y) * fallen - Math.sin(Math.PI * progress) * jump.height
	if (progress < 1) return
	cat.jump = null
	cat.y = landing.y
	startAct(cat, jump.next, now, landingSeconds[jump.next] || 1.6)
}

/**
 * Changes a cat's size little by little, for the moment when it leaves a nook.
 *
 * @param cat - The cat
 * @param elapsed - The time since the last frame
 * @param world - The page
 */
function grow(cat: Cat, elapsed: number, { isStill, nook, size }: World) {
	const goal = cat.isInNook && nook ? nook.size / size : 1
	const step = isStill ? 1 : Math.min(1, elapsed * 5)
	cat.scale += (goal - cat.scale) * step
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
