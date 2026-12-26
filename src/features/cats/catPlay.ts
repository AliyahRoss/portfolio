// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"
import type { Mind } from "./catMind"
import { goTo, jumpTo, startAct } from "./catMoves"
import { calmRoom, chooseChaser, findCatUnder, findSpot, isUpset, nearestPerch } from "./catRules"
import type { Cat, Perch, Toy, World } from "./catTypes"
import { hitToy, isLively } from "./catToys"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const batSeconds = 0.55
const gameSeconds = 9

/** How far a cat can reach with its paw, and where it stops next to a toy, compared to the size of its picture. */
const reach = 0.5
const stopAt = 0.32

/** After a game the cats leave the toys alone for a while, unless the visitor throws one. */
const restSeconds = 14

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** One cat that plays with one toy. */
export type Game = {
	cat: Cat
	end: number
	/** The paw already touched the toy. */
	hasHit: boolean
	/** The cat doesn't leap at a held toy before this time. */
	nextLeap: number
	toy: Toy
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Lets a cat play. A toy that moves draws the closest cat, which bats at it, runs after it, and leaps up when the
 * visitor holds it in the air.
 *
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function play(mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	const { cats, now, toys } = world
	if (mind.game && isOver(mind.game, world)) {
		mind.game = null
		mind.playAfter = now + restSeconds
	}
	const lively = toys.filter((other) => isLively(other, now) && isOnScreen(other, world))
	const toy = lively.find(({ state }) => state === "held") || lively[0]
	const cat = toy && chooseChaser(toy, cats)
	const isTempting = toy && (toy.state === "held" || now >= mind.playAfter)
	if (!mind.game && cat && isTempting) startGame(cat, toy, mind, now)
	if (mind.game) keepPlaying(mind.game, seen, world, random)
}

/**
 * Starts a game with a toy that lies around on the screen, for a bored cat.
 *
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param world - The page
 * @returns Whether there was a toy to play with
 */
export function playAlone(cat: Cat, mind: Mind, world: World) {
	const [toy] = world.toys
		.filter((other) => other.state === "resting" && isOnScreen(other, world))
		.sort((a, b) => Math.hypot(a.x - cat.x, a.y - cat.y) - Math.hypot(b.x - cat.x, b.y - cat.y))
	if (!toy || mind.game || world.now < mind.playAfter) return false
	startGame(cat, toy, mind, world.now)
	return true
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Checks that a toy is on the screen.
 *
 * @param toy - The toy
 * @param world - The page
 * @returns Whether the visitor can see it
 */
function isOnScreen({ y }: Toy, { view }: World) {
	return y > view.top && y < view.bottom
}

/**
 * Checks whether a game is over. The cat got tired or angry, the toy is gone, or someone is about to pet the cat.
 *
 * @param game - The game
 * @param world - The page
 * @returns Whether to stop
 */
function isOver({ cat, end, toy }: Game, world: World) {
	const { mouse, now } = world
	const isHeld = toy.state === "held"
	// A toy that was thrown high up comes back
	const isOffScreen = toy.state === "resting" && !isOnScreen(toy, world)
	const isGone = toy.state === "away" || toy.state === "lost" || isOffScreen
	// Right after a throw, the cursor is still where the cat is going
	const isNoticed = mouse && now >= toy.interestingUntil && now - mouse.movedAt < 1
	const isTouched = Boolean(isNoticed) && !isHeld && findCatUnder(mouse || cat, world) === cat
	return isGone || isUpset(cat) || cat.isHidden || isTouched || (now >= end && !isHeld)
}

/**
 * Decides the cat's next move in a game.
 *
 * @param game - The game
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function keepPlaying(game: Game, seen: readonly Perch[], world: World, random: () => number) {
	const { cat, toy } = game
	const { now, size } = world
	const isHeld = toy.state === "held"
	const isBatting = cat.act === "bat" && now < cat.actEnd
	const direction = toy.x < cat.x ? -1 : 1
	const isNear = Math.abs(cat.x - toy.x) < size * reach
	if (isHeld) game.end = now + gameSeconds / 2
	const isPawDown = isBatting && !game.hasHit && now - cat.actStart >= 0.2
	const isInReach = toy.state === "resting" && toy.perch === cat.perch && isNear
	if (isPawDown) game.hasHit = true
	if (isPawDown && isInReach) hitToy(toy, direction, random)
	// While a toy flies, the cat waits to see where it lands
	if (cat.jump || isBatting || toy.state === "flying") return
	const perch = isHeld ? nearestPerch(toy, seen) : seen.find(({ key }) => key === toy.perch)
	if (!perch) return
	const height = perch.top - toy.y
	if (cat.perch !== perch.key || !isNear) {
		walkTo(game, perch, direction, world)
		return
	}
	const isAbove = isHeld && height > size * 0.3
	if (isAbove && now >= game.nextLeap) leap(game, perch, world, random)
	if (isAbove) return
	startAct(cat, "bat", now, batSeconds)
	cat.direction = direction
	game.hasHit = false
}

/**
 * Makes a cat leap up at a toy that the visitor holds above it.
 *
 * @param game - The game
 * @param perch - The perch the cat is on
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function leap(game: Game, perch: Perch, world: World, random: () => number) {
	const { cat, toy } = game
	const { now, size } = world
	const spot = findSpot(cat, perch, toy.x - perch.left, calmRoom, world)
	const landing = spot !== null && Math.abs(spot - cat.spot) < size ? spot : cat.spot
	const direction = toy.x < cat.x ? -1 : 1
	jumpTo(cat, perch, landing, cat, now)
	cat.direction = direction
	game.nextLeap = now + 1.1 + random() * 0.7
	if (cat.jump) Object.assign(cat.jump, {
		duration: 0.62,
		height: limit(perch.top - toy.y - size * 0.2, 30, size)
	})
}

/**
 * Starts a game.
 *
 * @param cat - The cat
 * @param toy - The toy
 * @param mind - What the cats remember
 * @param now - The time
 */
function startGame(cat: Cat, toy: Toy, mind: Mind, now: number) {
	mind.game = { cat, end: now + gameSeconds, hasHit: false, nextLeap: 0, toy }
	if (mind.chaser === cat) mind.chaser = null
	cat.isChasing = false
}

/**
 * Sends a cat to its toy. If another cat is in the way, it goes to the other side of the toy. A cat that is already on
 * its way only gets a new direction when the toy moved a lot.
 *
 * @param game - The game
 * @param perch - The perch the toy is on, or close to
 * @param direction - Where the toy is from the cat: -1 is left and 1 is right
 * @param world - The page
 */
function walkTo(game: Game, perch: Perch, direction: -1 | 1, world: World) {
	const { cat, toy } = game
	const { size } = world
	const isOnTheWay = cat.goal !== null && cat.perch === perch.key
	if (isOnTheWay && Math.abs((cat.goal || 0) + perch.left - toy.x) < size * reach) return
	const [spot] = [-direction, direction]
		.map((side) => findSpot(cat, perch, toy.x + side * size * stopAt - perch.left, calmRoom, world))
		.filter((place) => place !== null)
		.filter((place) => Math.abs(place + perch.left - toy.x) < size * reach)
	if (spot === undefined) game.end = 0
	else goTo(cat, perch, perch.left + spot, world)
}
