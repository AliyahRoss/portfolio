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
const hissSeconds = 1.2

/** Cats that do this don't fight. A cat that was just put down stares at the visitor first. */
const peacefulActs: readonly Act[] = ["belly", "glare", "held"]

/** How long the cats leave each other alone after a fight. */
const peaceSeconds = 25

/** Cats closer than this get angry, compared to the size of their pictures. It has to be less than calmRoom. */
const tooClose = 0.72

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes cats that are too close to each other angry. First they hiss, then they fight. Lady doesn't need a reason: she
 * hisses at everyone who comes near her, even if they're only walking by.
 *
 * @param mind - What the cats remember
 * @param world - The page
 */
export function quarrel(mind: Mind, world: World) {
	const { fight, now } = world
	if (fight && now >= fight.end) endFight(fight.cats, mind, world)
	if (fight || now < mind.peaceUntil) return
	const pair = findAngryPair(world)
	if (!pair) return
	const grumpy = pair.filter((cat) => cat.traits.isGrumpy)
	const hissing = grumpy.length ? grumpy : pair
	const calm = hissing.filter((cat) => cat.act !== "hiss")
	for (const cat of calm) {
		const other = cat === pair[0] ? pair[1] : pair[0]
		startAct(cat, "hiss", now, hissSeconds)
		cat.direction = other.x < cat.x ? -1 : 1
	}
	const isPassingBy = pair.find((cat) => cat.goal !== null)
	const isWarning = hissing.find((cat) => now < cat.actEnd)
	if (!isPassingBy && !isWarning) startFight(pair, world)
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
	startAct(loser, "sulk", now, 3)
	startAct(winner, "glare", now, 1.6)
	if (!perch || typeof spot !== "number") return
	jumpTo(loser, perch, spot, loser, now)
	if (loser.jump) loser.jump.next = "glare"
}

/**
 * Finds two cats that are too close to each other. Walking by only bothers a grumpy cat.
 *
 * @param world - The page
 * @returns The cats, if there are any
 */
function findAngryPair({ cats, size }: World): readonly [Cat, Cat] | undefined {
	const _isThere = (cat: Cat) => !cat.isHidden && !cat.jump && !peacefulActs.includes(cat.act)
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
