// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { expect, test } from "vitest"
import { think } from "./catMind"
import { move } from "./catMoves"
import { playAlone } from "./catPlay"
import { createToys, letGo, moveToy } from "./catToys"
import type { Toy, World } from "./catTypes"
import { createLoneMind, createWorld, shelf } from "./testWorld"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const half = () => 0.5

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
test("a thrown toy draws the closest cat, which walks over and bats at it", () => {
	const { toy, world } = createPlayroom()
	const mind = createLoneMind()
	Object.assign(toy, { state: "held", x: 430, y: 480 })
	letGo(toy, world.now)
	const seen = watch(world, mind, 6)
	expect(seen.acts[0]).toContain("bat")
	expect(seen.acts[2]).not.toContain("bat")
	expect(Math.abs(toy.x - 430)).toBeGreaterThan(60)
})

test("the cursor that just threw a toy doesn't stop the cat", () => {
	const { toy, world } = createPlayroom()
	const mind = createLoneMind()
	Object.assign(toy, { state: "held", x: 430, y: 480 })
	letGo(toy, world.now)
	world.mouse = { movedAt: world.now, x: 400, y: 460 }
	expect(watch(world, mind, 3).acts[0]).toContain("bat")
})

test("a cat goes to the other side of a toy when another cat is in the way", () => {
	const { toy, world } = createPlayroom()
	const mind = createLoneMind()
	const [kaneki, lady, muffin] = world.cats
	Object.assign(lady, { spot: 900, x: 1000 })
	Object.assign(muffin, { spot: 380, x: 480 })
	Object.assign(toy, { spot: 500, x: 600 })
	playAlone(kaneki, mind, world)
	expect(watch(world, mind, 4).acts[0]).toContain("bat")
})

test("a cat leaps up at a toy that is held above it", () => {
	const { toy, world } = createPlayroom()
	const [kaneki] = world.cats
	const hand = { x: kaneki.x + 20, y: 350 }
	Object.assign(toy, { hand, state: "held", ...hand })
	const seen = watch(world, createLoneMind(), 3)
	expect(seen.acts[0]).toContain("jump")
	expect(seen.highest).toBeLessThan(shelf.top - 80)
	expect(toy.state).toBe("held")
})

test("a bored cat plays with a toy that lies around, but not right after a game", () => {
	const { world } = createPlayroom()
	const [kaneki] = world.cats
	const mind = createLoneMind()
	expect(playAlone(kaneki, { ...mind, playAfter: 20 }, world)).toBe(false)
	expect(playAlone(kaneki, mind, world)).toBe(true)
	expect(mind.game).toMatchObject({ cat: kaneki })
})

test("a game ends when the cat gets angry", () => {
	const { world } = createPlayroom()
	const [kaneki] = world.cats
	const mind = createLoneMind()
	playAlone(kaneki, mind, world)
	kaneki.act = "hiss"
	think(mind, world, half)
	expect(mind.game).toBeNull()
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a page with all three cats and a ball of yarn next to the first one.
 *
 * @returns The page and the toy
 */
function createPlayroom() {
	const [toy] = createToys()
	if (!toy) throw new Error("There are no toys.")
	Object.assign(toy, { perch: shelf.key, spot: 360, state: "resting", x: shelf.left + 360, y: shelf.top })
	return { toy, world: createWorld({ toys: [toy] }) }
}

/**
 * Lets the cats play for a while.
 *
 * @param world - The page
 * @param mind - What the cats remember
 * @param seconds - How long
 * @returns What each cat did, and how high they jumped
 */
function watch(world: World, mind: ReturnType<typeof createLoneMind>, seconds: number) {
	const acts = world.cats.map(() => new Set<string>())
	const toys: readonly Toy[] = world.toys
	let highest = Infinity
	for (let step = 0; step < seconds * 60; step++) {
		world.now += 1 / 60
		if (step % 15 === 0) think(mind, world, half)
		for (const [order, cat] of world.cats.entries()) {
			move(cat, 1 / 60, world)
			const own = acts[order]
			if (own) own.add(cat.act)
		}
		for (const toy of toys) moveToy(toy, 1 / 60, world)
		for (const { y } of world.cats) highest = Math.min(highest, y)
	}
	return { acts, highest }
}
