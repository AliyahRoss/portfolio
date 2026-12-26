// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Mind } from "./catMind"
import { jumpTo, startAct } from "./catMoves"
import { calmRoom, findPerch, findSpot, isPathClear, isRestful, isUpset, keepOnPerch } from "./catRules"
import type { Act, Cat, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const fightSeconds = 2.6
const growlSeconds = 1.5
const hissSeconds = 1.4

/** Cats that do this don't fight. A cat that was just put down stares at the visitor first. */
const peacefulActs: readonly Act[] = ["belly", "glare", "held", "land"]

/** How long the cats leave each other alone after a fight. */
const peaceSeconds = 25

/** Cats closer than this get angry, compared to the size of their pictures. It has to be less than closeRoom. */
const tooClose = 0.72

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes cats that are too close to each other angry. They growl, then they hiss, and then they fight. Lady doesn't need
 * a reason: she hisses at everyone who comes near her, even if they're only walking by.
 *
 * @param mind - What the cats remember
 * @param world - The page
 */
export function quarrel(mind: Mind, world: World) {
	const { fight, now } = world
	if (fight && now >= fight.end) endFight(fight.cats, mind, world)
	if (fight || now < mind.peaceUntil) return
	const pair = findAngryPair(world)
	const isPassingBy = pair && pair.find((cat) => cat.goal !== null)
	if (!pair || isPassingBy) mind.standoff = null
	if (!pair) return
	if (isPassingBy) hissAtVisitor(pair, now)
	else standOff(pair, mind, world)
}

/**
 * Sends a cat to sit right next to another one. That rarely ends well.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns Whether it went
 */
export function visit(cat: Cat, world: World) {
	const { cats, now, perches, size } = world
	const perch = findPerch(cat, perches)
	const friend = cats.find((other) => other !== cat && other.perch === cat.perch && !other.jump && !isUpset(other))
	if (!perch || !friend) return false
	const side = cat.spot < friend.spot ? -1 : 1
	const spot = keepOnPerch(perch, friend.spot + side * size * 0.6, size)
	if (!isRestful(cat, perch, spot, world) || !isPathClear(perch, cat.spot, spot, world)) return false
	startAct(cat, "walk", now, Infinity)
	cat.goal = spot
	cat.isPlaced = false
	return true
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Ends a fight. One cat jumps away and the other one stays, and both sulk about it. Lady never leaves.
 *
 * @param pair - The cats
 * @param mind - What the cats remember
 * @param world - The page
 */
function endFight(pair: readonly [Cat, Cat], mind: Mind, world: World) {
	const { now, perches, size } = world
	const loser = pair[1].traits.isGrumpy ? pair[0] : pair[1]
	const winner = loser === pair[0] ? pair[1] : pair[0]
	const perch = findPerch(loser, perches)
	const side = loser.spot < winner.spot ? -1 : 1
	const spot = perch && findSpot(loser, perch, loser.spot + side * size * 1.2, calmRoom, world)
	world.fight = null
	mind.peaceUntil = now + peaceSeconds
	mind.standoff = null
	startAct(loser, "sulk", now, 3)
	startAct(winner, "glare", now, 1.6)
	if (!perch || typeof spot !== "number") return
	jumpTo(loser, perch, spot, loser, now)
	if (loser.jump) loser.jump.next = "glare"
}

/**
 * Turns two cats toward each other.
 *
 * @param pair - The cats
 */
function faceEachOther([first, second]: readonly [Cat, Cat]) {
	first.direction = second.x < first.x ? -1 : 1
	second.direction = first.direction === 1 ? -1 : 1
}

/**
 * Finds two cats that are too close to each other. Walking by only bothers a grumpy cat.
 *
 * @param world - The page
 * @returns The cats, if there are any
 */
function findAngryPair({ cats, size }: World): readonly [Cat, Cat] | undefined {
	const _isThere = (cat: Cat) => !cat.isFriendly && !cat.isHidden && !cat.jump && !peacefulActs.includes(cat.act)
	const present = cats.filter(_isThere)
	for (const cat of present) {
		const other = present.find((neighbor) => {
			const isNear = neighbor.perch === cat.perch && Math.abs(neighbor.spot - cat.spot) < size * tooClose
			const isWalking = cat.goal !== null || (neighbor.goal !== null && !cat.traits.isGrumpy)
			return neighbor !== cat && isNear && !isWalking
		})
		if (other) return [cat, other]
	}
	return undefined
}

/**
 * Lets a grumpy cat hiss at one that only walks by.
 *
 * @param pair - The cats
 * @param now - The time
 */
function hissAtVisitor(pair: readonly [Cat, Cat], now: number) {
	const grumpy = pair.find((cat) => cat.traits.isGrumpy && cat.act !== "hiss")
	if (!grumpy) return
	const other = grumpy === pair[0] ? pair[1] : pair[0]
	startAct(grumpy, "hiss", now, hissSeconds)
	grumpy.direction = other.x < grumpy.x ? -1 : 1
}

/**
 * Shows that a fight is coming. Both cats face each other and growl, then they arch their backs and hiss.
 *
 * @param pair - The cats
 * @param mind - What the cats remember
 * @param world - The page
 */
function standOff(pair: readonly [Cat, Cat], mind: Mind, world: World) {
	const { now } = world
	const isNew = !mind.standoff || !pair.includes(mind.standoff.cats[0]) || !pair.includes(mind.standoff.cats[1])
	if (isNew) mind.standoff = { cats: pair, start: now }
	const passed = mind.standoff ? now - mind.standoff.start : 0
	const act = passed < growlSeconds ? "growl" : "hiss"
	if (passed >= growlSeconds + hissSeconds) {
		startFight(pair, world)
		return
	}
	faceEachOther(pair)
	// Each act lasts a little longer than it's needed, so that nothing else comes in between
	for (const cat of pair) if (cat.act !== act) startAct(cat, act, now, growlSeconds + 0.5)
}

/**
 * Starts a fight.
 *
 * @param pair - The cats
 * @param world - The page
 */
function startFight(pair: readonly [Cat, Cat], world: World) {
	const end = world.now + fightSeconds
	for (const cat of pair) startAct(cat, "fight", world.now, Infinity)
	world.fight = { cats: pair, end, start: world.now }
}
