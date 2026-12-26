// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { think } from "@/features/cats/mind/catMind"
import { createLoneMind, createWorld, shelf } from "@/features/cats/world/testWorld"
import { Outfit } from "@/shared/cats/outfit"
import { isChanging } from "./catClothes"
import { move } from "./catMoves"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param before - What it wears when it arrives
 * @param after - What cats wear there
 * @returns Every change, and what it wears in the end
 */
function arrive(before: Outfit, after: Outfit) {
	const world = createWorld({ perches: [{ ...shelf, outfit: after }] })
	const mind = createLoneMind()
	const [cat] = world.cats
	const acts = new Set<string>()
	for (let i = 0, len = world.cats.length; i < len; i++) world.cats[i].outfit = after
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
	expect(arrive(Outfit.graduate, Outfit.scholar)).toEqual({ acts, outfit: Outfit.scholar })
})

test("a scholar puts the gown on again, and then the cap", () => {
	expect(arrive(Outfit.scholar, Outfit.graduate)).toEqual({ acts: ["robe scholar", "dress graduate"], outfit: Outfit.graduate })
})

test("a cat takes off its clothes where they don't belong", () => {
	expect(arrive(Outfit.scholar, Outfit.none)).toEqual({ acts: ["undress scholar"], outfit: Outfit.none })
})

test("a hungry cat has nothing to put on", () => {
	expect(arrive(Outfit.none, Outfit.hungry)).toEqual({ acts: [], outfit: Outfit.hungry })
})

test("with reduced motion, clothes change right away", () => {
	const world = createWorld({ isStill: true, perches: [{ ...shelf, outfit: Outfit.graduate }] })
	think(createLoneMind(), world, () => 0.5)
	expect(world.cats.map(({ act, outfit }) => `${act} ${outfit}`)).toEqual(Array(3).fill("sit graduate"))
})
