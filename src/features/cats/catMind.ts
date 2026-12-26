// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { changeClothes, isChanging } from "./catClothes"
import { playTogether, stopPlaydate, type Playdate } from "./catFriends"
import { goTo, jumpTo, startAct } from "./catMoves"
import { play, playAlone, type Game } from "./catPlay"
import { quarrel, visit } from "./catQuarrels"
import {
	calmRoom,
	closeRoom,
	chooseChaser,
	findCatUnder,
	findHome,
	findPerch,
	findSpot,
	isInView,
	isRestful,
	isUpset,
	measureDistance,
	nearestPerch,
	roomyWidth
} from "./catRules"
import type { Cat, Perch, Point, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** After a chase the cats stay calm this long, unless the cursor goes further than calmReach. */
const calmReach = 260
const calmSeconds = 3.5

/** The cats look around first, before they play together. */
const firstPlaydate = 6

/** How long a cat sleeps in the nook, if nobody wakes it up. */
const nookSeconds = 30

/** How many times in a row a cat can lose sight of its perch before it comes back to the visitor. */
const patience = 3

/** Cats keep their distance if they can, and sit closer together if they have to. */
const rooms = [calmRoom, closeRoom]

/** How much room a toy needs, compared to the size of a cat's picture. */
const toyReach = 0.18

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** What the cats remember about the cursor, the toys and each other. */
export type Mind = {
	calmUntil: number
	chaser: Cat | null
	chaserUntil: number
	/** The cats don't look for company before this time. */
	friendsAfter: number
	game: Game | null
	lastChase: Point
	/** The nook that a cat already slept in. */
	lastNook: object | null
	/** The cats don't fight before this time. */
	peaceUntil: number
	/** The cats don't start a new game before this time. */
	playAfter: number
	/** Two cats that are getting along. */
	playdate: Playdate | null
	/** Two cats that are about to fight, and since when. */
	standoff: { cats: readonly [Cat, Cat], start: number } | null
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates an empty memory, for when the page opens.
 *
 * @returns The memory
 */
export function createMind(): Mind {
	const lastChase = { x: -Infinity, y: -Infinity }
	return {
		calmUntil: 0,
		chaser: null,
		chaserUntil: 0,
		friendsAfter: firstPlaydate,
		game: null,
		lastChase,
		lastNook: null,
		peaceUntil: 0,
		playAfter: 0,
		playdate: null,
		standoff: null
	}
}

/**
 * Lets every cat decide what to do next. This runs a few times a second.
 *
 * @param mind - What the cats remember
 * @param world - The page
 * @param random - Gives a number from 0 up to 1, like Math.random
 */
export function think(mind: Mind, world: World, random: () => number) {
	fillNook(mind, world, random)
	if (world.isNapping || world.isStill) {
		world.fight = null
		mind.game = null
		mind.standoff = null
		stopPlaydate(mind)
		settle(world)
		return
	}
	const seen = world.perches.filter((perch) => isInView(perch, world))
	quarrel(mind, world)
	playTogether(mind, seen, world, random)
	play(mind, seen, world, random)
	chase(mind, seen, world)
	for (const cat of world.cats) decide(cat, mind, seen, world, random)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Brings a cat back to the part of the page on the screen. It jumps in from the edge it's closest to.
 *
 * @param cat - The cat
 * @param perch - The perch it's on, if that still exists
 * @param seen - The perches on the screen
 * @param world - The page
 */
function bringBack(cat: Cat, perch: Perch | undefined, seen: readonly Perch[], world: World) {
	cat.missed++
	if (perch && cat.missed < patience) return
	const place = findQuietPlace(cat, seen, world)
	if (!place && !perch) hide(cat)
	if (!place) return
	const isAbove = Boolean(perch) && cat.y < world.view.top + 90
	const edge = isAbove ? world.view.top - 60 : world.view.bottom + 110
	const isOnScreen = !cat.isHidden && cat.y > world.view.top && cat.y < world.view.bottom
	// It climbs in from the edge, or jumps if that's not far
	const from = isOnScreen ? cat : { x: place.perch.left + place.spot + (cat.order - 1) * 60, y: edge }
	jumpTo(cat, place.perch, place.spot, from, world.now)
}

/**
 * Sends one cat after the cursor. It stops beside it, never on top of it.
 * A cat with the cursor on it waits, because someone is about to pet it.
 *
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 */
function chase(mind: Mind, seen: readonly Perch[], world: World) {
	const { isTyping, mouse, now, size, toys } = world
	// A cat at home stays there, and so does one that someone put down
	const cats = world.cats.filter((cat) => {
		const isStaying = cat.isPlaced || Boolean(findHome(cat, seen))
		return !isStaying && (!mind.game || cat !== mind.game.cat)
	})
	// The others would only be in the way of the cat that plays with the visitor
	const isWithToy = Boolean(toys.find((toy) => toy.state === "held" || now < toy.interestingUntil))
	if (!mouse || isTyping || isWithToy || now - mouse.movedAt > 1.6) return
	const touched = findCatUnder(mouse, world)
	const isPlaying = mind.game !== null && mind.game.cat === touched
	if (touched && touched.goal !== null && !isPlaying && !touched.isFriendly) startAct(touched, "sit", now, 4)
	if (touched) return
	if (now < mind.calmUntil && measureDistance(mouse, mind.lastChase) < calmReach) return
	const perch = nearestPerch(mouse, seen)
	if (!perch) return
	const isReady = mind.chaser && cats.includes(mind.chaser) && chooseChaser(mouse, [mind.chaser])
	if (!isReady || now > mind.chaserUntil) {
		mind.chaser = chooseChaser(mouse, cats) || null
		mind.chaserUntil = now + 5
	}
	const { chaser } = mind
	if (!chaser || chaser.jump) return
	const side = chaser.x < mouse.x ? -1 : 1
	goTo(chaser, perch, mouse.x + side * size * 0.62, world)
	chaser.isChasing = chaser.goal !== null
	mind.calmUntil = now + calmSeconds
	mind.lastChase = { x: mouse.x, y: mouse.y }
}

/**
 * Picks what a cat does when nothing is going on. Once in a while it plays, or goes to see another cat. Hungry cats
 * and scholars mostly keep doing that.
 *
 * @param cat - The cat
 * @param isStaying - Whether it should stay where it is
 * @param mind - What the cats remember
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function chooseAct(cat: Cat, isStaying: boolean, mind: Mind, world: World, random: () => number) {
	const { mouse, now } = world
	const roll = random()
	const isPosing = cat.outfit === "hungry" || cat.outfit === "scholar"
	const isSocial = !isStaying && roll > 0.92 && now > mind.peaceUntil
	const isQuiet = !mouse || now - mouse.movedAt > 9
	if (cat.act === "glare") startAct(cat, "sulk", now, 2.6)
	else if (cat.act !== "sit") startAct(cat, "sit", now, 3 + roll * 4)
	else if (isPosing && roll < 0.8) startAct(cat, "sit", now, 4 + roll * 4)
	else if (isSocial && visit(cat, world)) return
	else if (isQuiet && roll < 0.45) startAct(cat, "nap", now, 9)
	else if (roll < 0.35) startAct(cat, "wash", now, 4.5)
	else if (roll < 0.6) startAct(cat, "loaf", now, 4.5)
	else if (!isStaying && playAlone(cat, mind, world)) return
	else startAct(cat, "stretch", now, 1.8)
}

/**
 * Decides what one cat does next.
 *
 * @param cat - The cat
 * @param mind - What the cats remember
 * @param seen - The perches on the screen
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function decide(cat: Cat, mind: Mind, seen: readonly Perch[], world: World, random: () => number) {
	if (cat.jump || cat.act === "fight" || cat.act === "held" || cat.act === "land") return
	if (cat.isInNook && isNookQuiet(cat, world)) return
	cat.isInNook = false
	const perch = findPerch(cat, world.perches)
	const isSeen = perch && (isInView(perch, world) || (cat.isPlaced && isOnScreen(perch, world)))
	if (!perch || !isSeen) {
		bringBack(cat, perch, seen, world)
		return
	}
	cat.missed = 0
	const isPlaying = mind.game !== null && mind.game.cat === cat
	const isDressing = isChanging(cat) && world.now < cat.actEnd
	if (cat.goal !== null || cat.isFriendly || isDressing) return
	const home = findHome(cat, seen)
	const isAway = home && home.key !== perch.key && !cat.isPlaced && !isPlaying && !isUpset(cat)
	if (home && isAway) goTo(cat, home, home.left + home.width / 2, world)
	if (cat.jump) return
	if (!isPlaying && (isChanging(cat) || !isUpset(cat))) changeClothes(cat, perch, world.now)
	const isInTheWay = !cat.isPlaced && !isRestful(cat, perch, cat.spot, world)
	const isStaying = cat.isPlaced || Boolean(home)
	if (cat.act !== "belly" && isInTheWay) moveAside(cat, perch, seen, world)
	// Only the nap button and reduced motion make an act last forever, so this cat was just woken up.
	else if (cat.actEnd === Infinity) startAct(cat, "stretch", world.now, 1.8)
	else if (world.now >= cat.actEnd && !cat.isFocused && !isPlaying) chooseAct(cat, isStaying, mind, world, random)
}

/**
 * Puts a random cat to sleep in the nook when a page with one opens.
 *
 * @param mind - What the cats remember
 * @param world - The page
 * @param random - Gives a number from 0 up to 1
 */
function fillNook(mind: Mind, { cats, nook, now, size, view }: World, random: () => number) {
	if (!nook || nook.key === mind.lastNook) return
	mind.lastNook = nook.key
	const free = cats.filter((cat) => cat.act !== "held")
	const cat = free[Math.floor(random() * free.length)]
	if (!cat || nook.y < view.top || nook.y > view.bottom) return
	startAct(cat, "nap", now, nookSeconds)
	const place = { isInNook: true, perch: null, scale: nook.size / size, x: nook.x, y: nook.y }
	Object.assign(cat, { ...place, isHidden: false, jump: null })
}

/**
 * Finds the first perch in a list with room for a cat.
 *
 * @param cat - The cat
 * @param perches - The perches, best first
 * @param x - Where the cat would like to be, measured from the left of the page
 * @param world - The page
 * @returns The perch and the spot on it, or null if they're all full
 */
function findPlace(cat: Cat, perches: readonly Perch[], x: number, world: World) {
	for (const room of rooms)
		for (const perch of perches) {
			const spot = findSpot(cat, perch, x - perch.left, room, world)
			if (spot !== null) return { perch, spot }
		}
	return null
}

/**
 * Finds a place on the perch with the fewest cats. Each cat likes a different part of it.
 *
 * @param cat - The cat
 * @param perches - The perches to choose from
 * @param world - The page
 * @returns The perch and the spot on it, or null if they're all full
 */
function findQuietPlace(cat: Cat, perches: readonly Perch[], world: World) {
	const _countCats = (perch: Perch) => world.cats.filter((other) => other.perch === perch.key).length
	const sorted = [...perches].sort((a, b) => _countCats(a) - _countCats(b) || a.top - b.top)
	for (const room of rooms)
		for (const perch of sorted) {
			const page = room === calmRoom ? withToys(perch, world) : world
			const spot = findSpot(cat, perch, perch.width * (0.2 + 0.3 * cat.order), room, page)
			if (spot !== null) return { perch, spot }
		}
	return null
}

/**
 * Takes a cat off the page until there's somewhere to sit.
 *
 * @param cat - The cat
 */
function hide(cat: Cat) {
	cat.isHidden = true
	cat.perch = null
}

/**
 * Checks whether the cat in the nook can keep sleeping. Petting it wakes it up.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns Whether it stays
 */
function isNookQuiet({ actEnd }: Cat, { nook, now, view }: World) {
	const isSeen = nook !== null && nook.y > view.top && nook.y < view.bottom
	return isSeen && now < actEnd && actEnd !== Infinity
}

/**
 * Checks that a perch is on the screen, even if a cat on it would stick out at the top.
 *
 * @param perch - The perch
 * @param world - The page
 * @returns Whether the visitor can see it
 */
function isOnScreen({ top }: Perch, { view }: World) {
	return top > view.top && top < view.bottom
}

/**
 * Moves a cat that ended up in front of something, for example because the page changed.
 *
 * @param cat - The cat
 * @param perch - The perch it's on
 * @param seen - The perches on the screen
 * @param world - The page
 */
function moveAside(cat: Cat, perch: Perch, seen: readonly Perch[], world: World) {
	const others = [...world.perches].sort((a, b) => Math.abs(a.top - perch.top) - Math.abs(b.top - perch.top))
	const place = findPlace(cat, [perch, ...seen, ...others], cat.x, world)
	if (place) jumpTo(cat, place.perch, place.spot, cat, world.now)
	else hide(cat)
}

/**
 * Keeps every cat still, asleep or sitting. A cat with nowhere to sit is moved without a jump.
 *
 * @param world - The page
 */
function settle(world: World) {
	const { cats, isNapping, isStill, nook, now, perches } = world
	const act = isNapping ? "nap" : "sit"
	for (const cat of cats) {
		const isBusy = Boolean(cat.jump) && !isStill
		const isReacting = cat.act !== "fight" && isUpset(cat) && now < cat.actEnd
		if (isBusy || isReacting) continue
		if (cat.isInNook && nook && cat.act === "nap") {
			cat.actEnd = Infinity
			continue
		}
		if (cat.isInNook && nook) {
			startAct(cat, "nap", now, Infinity)
			continue
		}
		cat.isInNook = false
		const perch = findPerch(cat, perches)
		cat.goal = null
		cat.jump = null
		const isFine = perch && (cat.isPlaced || isRestful(cat, perch, cat.spot, world))
		if (!isFine) sitSomewhere(cat, world)
		if (cat.act !== act) startAct(cat, act, now, Infinity)
		cat.actEnd = Infinity
		const place = findPerch(cat, perches)
		if (place) cat.outfit = place.outfit
	}
}

/**
 * Puts a cat on a free perch right away, on the screen if possible.
 *
 * @param cat - The cat
 * @param world - The page
 */
function sitSomewhere(cat: Cat, world: World) {
	const seen = world.perches.filter((perch) => isInView(perch, world))
	const place = findQuietPlace(cat, seen, world) || findQuietPlace(cat, world.perches, world)
	if (!place) {
		hide(cat)
		return
	}
	cat.isHidden = false
	cat.isPlaced = false
	cat.perch = place.perch.key
	cat.spot = place.spot
}

/**
 * Makes cats treat the toys on a perch like bowls, so that nobody sits down on one. A narrow perch has no room for
 * that.
 *
 * @param perch - The perch
 * @param world - The page
 * @returns The page for the cat that is looking for a place
 */
function withToys(perch: Perch, world: World): World {
	if (perch.width < world.size * roomyWidth) return world
	const toys = world.toys
		.filter(({ perch: key, state }) => state === "resting" && key === perch.key)
		.map(({ spot }) => ({ perch: perch.key, reach: toyReach, share: spot / perch.width }))
	return { ...world, things: [...world.things, ...toys] }
}
