// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { expect, test } from "vitest"
import { isChanging } from "./catClothes"
import { think } from "./catMind"
import { move } from "./catMoves"
import type { Outfit } from "./catTypes"
import { createLoneMind, createWorld, shelf } from "./testWorld"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
/**
 * Lets a cat arrive somewhere, and writes down what it does with its clothes.
 *
 * @param before - What it wears when it arrives
 * @param after - What cats wear there
 * @returns Every change, and what it wears in the end
 */
function arrive(before: Outfit | null, after: Outfit | null) {
	const world = createWorld({ perches: [{ ...shelf, outfit: after }] })
	const mind = createLoneMind()
	const [cat] = world.cats
	const acts = new Set<string>()
	for (const other of world.cats) other.outfit = after
	cat.outfit = before
	for (let step = 0; step < 20; step++) {
		think(mind, world, () => 0.5)
		if (isChanging(cat)) acts.add(`${cat.act} ${cat.outfit}`)
		world.now += 0.25
		move(cat, 0.25, world)
	}
	return { acts: [...acts], outfit: cat.outfit }
}

test("a graduate throws its cap, drops the gown and picks up its glasses", () => {
	const acts = ["toss graduate", "disrobe scholar"]
	expect(arrive("graduate", "scholar")).toEqual({ acts, outfit: "scholar" })
})

test("a scholar puts the gown on again, and then the cap", () => {
	expect(arrive("scholar", "graduate")).toEqual({ acts: ["robe scholar", "dress graduate"], outfit: "graduate" })
})

test("a cat takes off its clothes where they don't belong", () => {
	expect(arrive("scholar", null)).toEqual({ acts: ["undress scholar"], outfit: null })
})

test("a hungry cat has nothing to put on", () => {
	expect(arrive(null, "hungry")).toEqual({ acts: [], outfit: "hungry" })
})

test("with reduced motion, clothes change right away", () => {
	const world = createWorld({ isStill: true, perches: [{ ...shelf, outfit: "graduate" }] })
	think(createLoneMind(), world, () => 0.5)
	expect(world.cats.map(({ act, outfit }) => `${act} ${outfit}`)).toEqual(Array(3).fill("sit graduate"))
})
