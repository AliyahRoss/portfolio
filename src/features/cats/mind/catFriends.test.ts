// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { Act } from "@/features/cats/cat/cat"
import { pet } from "@/features/cats/cat/catMoves"
import { createWorld, moveCats } from "@/features/cats/world/testWorld"
import { think } from "./catMind"
import { newMind } from "./mind"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param roll - The number that decides what they do together
 * @param seconds - How long
 * @returns The page, what the cats remember and everything they did
 */
function live(roll: number, seconds: number) {
	const world = createWorld({})
	const mind = newMind()
	let acts = new Set<Act>()
	for (let step = 0; step < seconds * 20; step++) {
		world.now += 0.05
		if (step % 5 === 0) think(mind, world, () => roll)
		moveCats(world, 0.05)
		acts = new Set([...acts, ...world.cats.map((cat) => cat.act)])
	}
	return { acts, mind, world }
}

test.each([[Act.nuzzle, 0.2], [Act.patty, 0.4], [Act.groom, 0.55], [Act.cuddle, 0.9]])("two cats %s", (act, roll) => {
	const { mind, world } = live(roll, 5)
	const { playdate } = mind
	const pair = playdate ? playdate.cats : []
	expect(pair.map((cat) => cat.act)).toEqual([act, act])
	expect(pair.map((cat) => cat.direction).sort()).toEqual([-1, 1])
	expect(world.cats.filter((cat) => cat.isFriendly)).toHaveLength(2)
})

test("a game of tag ends with a nuzzle, not with a fight", () => {
	const { acts } = live(0, 22)
	expect([...acts]).toEqual(expect.arrayContaining([Act.run, Act.nuzzle]))
	expect(acts).not.toContain(Act.fight)
	expect(acts).not.toContain(Act.growl)
})

test("petting one of the two cats ends it, and both are free again", () => {
	const { mind, world } = live(0.2, 5)
	const [cat] = mind.playdate ? mind.playdate.cats : []
	if (cat) pet(cat, world.now)
	think(mind, world, () => 0.2)
	expect(mind.playdate).toBeNull()
	expect(world.cats.filter(({ isFriendly }) => isFriendly)).toHaveLength(0)
})
