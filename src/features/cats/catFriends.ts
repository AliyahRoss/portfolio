// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Mind } from "./catMind"
import { goTo, jumpTo, startAct } from "./catMoves"
import { findHome, isClear, isPathClear, isRestful, isUpset, keepOnPerch } from "./catRules"
import type { Act, Cat, Perch, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How close two cats sit for each thing they do together, compared to the size of their pictures. */
const closeness = { cuddle: 0.44, groom: 0.34, nuzzle: 0.34, patty: 0.42, tag: 0.62 }

/** How long they do it. A game of tag ends after a number of rounds instead. */
const togetherSeconds = { cuddle: 8, groom: 4.5, nuzzle: 3.5, patty: 4.5, tag: 16 }

const kinds: readonly FriendlyAct[] = ["tag", "nuzzle", "patty", "groom", "tag", "cuddle"]

/** A cat that takes longer than this to come over isn't coming. */
const meetingSeconds = 10

/** After some time together the cats don't fight for a while, and later they look for company again. */
const peaceSeconds = 14
const restSeconds = 9

/** A cat runs this far at most in a game of tag, and it needs at least this much room, compared to its picture. */
const tagReach = 4
const tagRoom = 1.4
const tagRounds = 4

/** Cats that do this don't want company. */
const privateActs: readonly Act[] = ["bat", "nap", "wiggle"]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type FriendlyAct = "cuddle" | "groom" | "nuzzle" | "patty" | "tag"

/** Two cats that spend time together. The first one waits, and the second one comes over. */
export type Playdate = {
	cats: readonly [Cat, Cat]
	end: number
	hasMet: boolean
	kind: FriendlyAct
	/** How many rounds of tag are left. */
	rounds: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Lets two cats get along once in a while: they play tag or patty-cake, rub their heads together, groom each other, or
 * fall asleep side by side.
 *
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function playTogether(mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	const { playdate } = mind
	if (playdate && isOver(playdate, seen, world)) {
		sayGoodbye(playdate, seen, world)
		stopPlaydate(mind)
		mind.friendsAfter = world.now + restSeconds + random() * restSeconds
		mind.peaceUntil = Math.max(mind.peaceUntil, world.now + peaceSeconds)
	} else if (playdate) keepGoing(playdate, seen, world)
	else if (world.now >= mind.friendsAfter) invite(mind, seen, world, random)
}

/**
 * Ends the time two cats spend together right away.
 *
 * @param mind - What the cats remember
 */
export function stopPlaydate(mind: Mind) {
	if (!mind.playdate) return
	for (const cat of mind.playdate.cats) cat.isFriendly = false
	mind.playdate = null
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Sends a cat to sit close to another one.
 *
 * @param guest - The cat that goes
 * @param host - The cat that waits
 * @param perch - The perch the host is on
 * @param distance - How close to sit
 * @param world - The page
 * @returns Whether there's room
 */
function comeOver(guest: Cat, host: Cat, perch: Perch, distance: number, world: World) {
	const { cats, now, size, toys } = world
	const side = guest.x < host.x ? -1 : 1
	const [spot] = [side, -side]
		.map((direction) => host.spot + direction * distance)
		.filter((place) => keepOnPerch(perch, place, size) === place && isRestful(guest, perch, place, world))
		.filter((place) => !cats.find((other) => {
			const isThere = other.perch === perch.key && Math.abs(other.spot - place) < size * 0.6
			return isThere && other !== guest && other !== host
		}))
	if (spot === undefined) return false
	// Nobody sits down in the middle of a toy
	const toy = toys.find(({ perch: key, spot: place, state }) => {
		const distance = Math.min(Math.abs(place - spot), Math.abs(place - host.spot))
		return state === "resting" && key === perch.key && distance < size * 0.4
	})
	if (toy) return false
	if (guest.perch !== perch.key || !isPathClear(perch, guest.spot, spot, world)) {
		jumpTo(guest, perch, spot, guest, now)
		return true
	}
	runTo(guest, spot, "walk", now)
	return true
}

/**
 * Finds how far a cat can run along a perch without covering anything.
 *
 * @param cat - The cat
 * @param perch - The perch
 * @param side - Where it runs: -1 is left and 1 is right
 * @param world - The page
 * @returns The last free spot
 */
function findEnd(cat: Cat, perch: Perch, side: number, world: World) {
	const { size } = world
	let end = cat.spot
	for (let step = 0.2; step <= tagReach; step += 0.2) {
		const spot = cat.spot + side * step * size
		if (keepOnPerch(perch, spot, size) !== spot || !isClear(perch, spot, world)) return end
		end = spot
	}
	return end
}

/**
 * Looks for two cats with nothing better to do, and brings them together.
 *
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function invite(mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	const { now, size } = world
	const free = world.cats.filter((cat) => isFree(cat, mind, seen))
	const host = free[Math.floor(random() * free.length)]
	const perch = host && seen.find(({ key }) => key === host.perch)
	if (!host || !perch) return
	const [guest] = free
		.filter((cat) => cat !== host && !cat.isPlaced && cat.outfit === host.outfit)
		.sort((a, b) => Math.hypot(a.x - host.x, a.y - host.y) - Math.hypot(b.x - host.x, b.y - host.y))
	const wish = kinds[Math.floor(random() * kinds.length)] || "nuzzle"
	// A cat that someone put down doesn't run away
	const kind = wish === "tag" && host.isPlaced ? "nuzzle" : wish
	mind.friendsAfter = now + 2
	if (!guest || !comeOver(guest, host, perch, closeness[kind] * size, world)) return
	const cats = [host, guest] as const
	for (const cat of cats) Object.assign(cat, { isChasing: false, isFriendly: true })
	startAct(host, "sit", now, meetingSeconds)
	mind.chaser = null
	mind.playdate = { cats, end: now + meetingSeconds, hasMet: false, kind, rounds: tagRounds }
}

/**
 * Checks that a cat is in the mood for company. A cat at its own place stays there.
 *
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @returns Whether it's free
 */
function isFree(cat: Cat, { game }: Mind, seen: readonly Perch[]) {
	const perch = seen.find(({ key }) => key === cat.perch)
	const isSettled = perch !== undefined && perch.outfit === cat.outfit && !cat.jump && cat.goal === null
	const isBusy = isUpset(cat) || privateActs.includes(cat.act) || (game !== null && game.cat === cat)
	return isSettled && !isBusy && !cat.isFocused && !cat.isHidden && !cat.isInNook && !findHome(cat, seen)
}

/**
 * Checks whether the time together is over, because it's late or because something happened to one of the cats.
 *
 * @param playdate - The two cats
 * @param seen - The perches on the screen
 * @param world - The page
 * @returns Whether it's over
 */
function isOver({ cats, end }: Playdate, seen: readonly Perch[], { now }: World) {
	const missing = cats.find((cat) => {
		const isSeen = seen.find(({ key }) => key === cat.perch)
		return !isSeen || isUpset(cat) || cat.isFocused || cat.isHidden
	})
	return now >= end || Boolean(missing)
}

/**
 * Decides what two cats do next. Once they're together, they turn to each other and start.
 *
 * @param playdate - The two cats
 * @param seen - The perches on the screen
 * @param world - The page
 */
function keepGoing(playdate: Playdate, seen: readonly Perch[], world: World) {
	const { cats: [host, guest], hasMet, kind } = playdate
	const { now } = world
	const perch = seen.find(({ key }) => key === host.perch)
	const isMoving = Boolean(host.jump) || Boolean(guest.jump) || host.goal !== null || guest.goal !== null
	if (isMoving || !perch) return
	if (!hasMet) playdate.end = now + togetherSeconds[kind]
	playdate.hasMet = true
	if (kind === "tag") {
		runAround(playdate, perch, world)
		return
	}
	if (hasMet) return
	host.direction = guest.spot < host.spot ? -1 : 1
	guest.direction = host.direction === 1 ? -1 : 1
	for (const cat of playdate.cats) startAct(cat, kind, now, togetherSeconds[kind] + 0.5)
}

/**
 * Plays a round of tag. The cat that was chased becomes the one that chases, and in the end they rub their heads
 * together.
 *
 * @param playdate - The two cats
 * @param perch - The perch they're on
 * @param world - The page
 */
function runAround(playdate: Playdate, perch: Perch, world: World) {
	const { cats: [chased, chasing], rounds } = playdate
	const { now, size } = world
	const side = chasing.spot < chased.spot ? -1 : 1
	const end = findEnd(chasing, perch, side, world)
	const hasRoom = Math.abs(end - chasing.spot) > size * tagRoom
	if (rounds > 0 && hasRoom) {
		runTo(chasing, end, "run", now)
		runTo(chased, end - side * size * closeness.tag, "run", now)
		playdate.cats = [chasing, chased]
		playdate.rounds--
		return
	}
	const isTogether = comeOver(chasing, chased, perch, closeness.nuzzle * size, world)
	const seconds = isTogether ? meetingSeconds : 0
	Object.assign(playdate, { end: now + seconds, hasMet: false, kind: "nuzzle" })
}

/**
 * Makes a cat walk or run to a spot on its perch.
 *
 * @param cat - The cat
 * @param spot - The spot
 * @param act - Walk or run
 * @param now - The time
 */
function runTo(cat: Cat, spot: number, act: "run" | "walk", now: number) {
	startAct(cat, act, now, Infinity)
	cat.goal = spot
	cat.isPlaced = false
}

/**
 * Sends the guest a few steps away, so that the cats have their own space again.
 *
 * @param playdate - The two cats
 * @param seen - The perches on the screen
 * @param world - The page
 */
function sayGoodbye({ cats: [host, guest] }: Playdate, seen: readonly Perch[], world: World) {
	const perch = seen.find(({ key }) => key === guest.perch)
	for (const cat of [host, guest]) if (!isUpset(cat) && !cat.jump) startAct(cat, "sit", world.now, 3)
	if (!perch || isUpset(guest) || guest.jump || guest.perch !== host.perch) return
	const side = guest.spot < host.spot ? -1 : 1
	goTo(guest, perch, guest.x + side * world.size * 0.7, world)
}
