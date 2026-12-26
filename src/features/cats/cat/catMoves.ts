// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { calmRoom, findPerch, findSpot, isPathClear, keepOnPerch, measureDistance } from "@/features/cats/mind/catRules"
import type { Perch, Point, World } from "@/features/cats/world/world"
import { limit } from "@/shared/helpers/numbers"
import { Act, Direction, actSeconds, findDirection, newJump, type Cat, type Jump } from "./cat"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// A cat climbs when it has to go up or down further than this many pixels. No cat can jump that high.
const climbHeight = 230
const climbSeconds = { least: 0.6, most: 1.9 } // The shortest and the longest climb, in seconds.

// A jump rises by this many pixels, and more if it goes far.
const jumpHeight = { least: 50, mostExtra: 120, share: 0.16 }
const jumpSeconds = { least: 0.45, most: 0.95 } // The shortest and the longest jump, in seconds.

// A cat runs if it has to go further than this many pixels, and doesn't bother to get up for less than the other.
const runDistance = 230
const leastDistance = 26

const growSpeed = 5 // How quickly a cat gets back to its normal size when it leaves a nook.
const speeds = { climb: 460, jump: 1000, run: 430, walk: 130 } // How fast cats are, in pixels per second.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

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
	if (isSamePerch && distance < leastDistance) return
	if (!isSamePerch || !isPathClear(perch, cat.spot, spot, world)) {
		jumpTo(cat, perch, spot, cat, world.now)
		return
	}
	const act = distance > runDistance ? Act.run : Act.walk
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
	const act = isClimb ? Act.climb : Act.jump
	startAct(cat, act, now, Infinity)
	cat.direction = findDirection(from.x, landing.x)
	// A cat that comes onto the page is already dressed for it
	if (cat.isHidden) cat.outfit = perch.outfit
	cat.isHidden = false
	cat.isInNook = false
	cat.isPlaced = false
	cat.jump = isClimb ? planClimb(from, distance, now) : planJump(from, distance, now)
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
	if (cat.act === Act.held) return
	if (cat.act === Act.land && world.now >= cat.actEnd) startAct(cat, Act.glare, world.now, actSeconds[Act.glare])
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
	else {
		cat.x = landing.x
		cat.y = landing.y
	}
}

/**
 * Rolls a cat onto its back. A cat that is jumping, fighting or being held can't be petted.
 *
 * @param cat - The cat
 * @param now - The time
 */
export function pet(cat: Cat, now: number) {
	const isBusy = Boolean(cat.jump) || cat.act === Act.fight || cat.act === Act.held
	if (!isBusy) startAct(cat, Act.belly, now, actSeconds[Act.belly])
}

/**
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
 * @param cat - The cat
 * @param jump - The jump
 * @param landing - Where it ends. The page can move during a jump, so this is measured again every time.
 * @param now - The time
 */
function fly(cat: Cat, jump: Jump, landing: Point, now: number) {
	const progress = Math.min(1, (now - jump.start) / jump.duration)
	// A cat that is let go falls faster and faster
	const isFalling = !jump.height && cat.act !== Act.climb
	const fallen = isFalling ? progress ** 2 : progress
	cat.x = jump.from.x + (landing.x - jump.from.x) * progress
	cat.y = jump.from.y + (landing.y - jump.from.y) * fallen - Math.sin(Math.PI * progress) * jump.height
	if (progress < 1) return
	cat.jump = null
	cat.y = landing.y
	startAct(cat, jump.next, now, actSeconds[jump.next])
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
	const step = isStill ? 1 : Math.min(1, elapsed * growSpeed)
	cat.scale += (goal - cat.scale) * step
}

/**
 * @param from - Where it starts
 * @param distance - How far it is
 * @param now - The time
 * @returns The climb, which goes in a straight line
 */
function planClimb(from: Point, distance: number, now: number) {
	return newJump(from, now, limit(distance / speeds.climb, climbSeconds.least, climbSeconds.most), 0)
}

/**
 * @param from - Where it starts
 * @param distance - How far it is
 * @param now - The time
 * @returns The jump
 */
function planJump(from: Point, distance: number, now: number) {
	const duration = limit(distance / speeds.jump, jumpSeconds.least, jumpSeconds.most)
	const height = jumpHeight.least + Math.min(jumpHeight.mostExtra, distance * jumpHeight.share)
	return newJump(from, now, duration, height)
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
	const speed = cat.act === Act.run ? speeds.run : speeds.walk
	const gap = goal - cat.spot
	cat.direction = gap > 0 ? Direction.right : Direction.left
	if (Math.abs(gap) > speed * elapsed) {
		cat.spot += cat.direction * speed * elapsed
		return
	}
	cat.spot = goal
	if (cat.isChasing) startAct(cat, Act.wiggle, now, actSeconds[Act.wiggle])
	else startAct(cat, Act.sit, now, actSeconds[Act.sit])
	cat.isChasing = false
}
