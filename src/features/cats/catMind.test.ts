// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { describe, expect, test } from "vitest"
import { createMind, think } from "./catMind"
import { createCat, move } from "./catMoves"
import { isClear } from "./catRules"
import { createWorld, shelf } from "./testWorld"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
const half = () => 0.5

describe("following the cursor", () => {
	test("sends one cat, which stops beside the cursor", () => {
		const world = createWorld({ mouse: { movedAt: 10, x: 690, y: 450 } })
		think(createMind(), world, half)
		expect(world.cats.map((cat) => cat.act)).toEqual(["sit", "walk", "sit"])
		expect(shelf.left + Number(world.cats[1].goal)).toBeCloseTo(690 - 124)
	})

	test("makes a cat wait when the cursor is on it", () => {
		const world = createWorld({ mouse: { movedAt: 10, x: 640, y: 450 } })
		world.cats[1].goal = 700
		think(createMind(), world, half)
		expect(world.cats[1]).toMatchObject({ act: "sit", goal: null })
		expect(world.cats.filter((cat) => cat.goal !== null || cat.jump)).toHaveLength(0)
	})

	test("stops while someone types", () => {
		const world = createWorld({ isTyping: true, mouse: { movedAt: 10, x: 480, y: 450 } })
		think(createMind(), world, half)
		expect(world.cats.filter((cat) => cat.act !== "sit")).toHaveLength(0)
	})

	test("stays calm after a chase, until the cursor goes far away", () => {
		const mind = createMind()
		const lastChase = { x: 480, y: 450 }
		Object.assign(mind, { calmUntil: 12, lastChase })
		const near = createWorld({ mouse: { movedAt: 10, x: 520, y: 450 } })
		think(mind, near, half)
		expect(near.cats.filter((cat) => cat.act !== "sit")).toHaveLength(0)
		const far = createWorld({ mouse: { movedAt: 10, x: 980, y: 450 } })
		think(mind, far, half)
		expect(far.cats.filter((cat) => cat.act !== "sit")).toHaveLength(1)
	})
})

describe("the page", () => {
	test("moves a cat aside when text appears behind it", () => {
		const world = createWorld({ walls: [{ bottom: 480, isPicture: false, left: 280, right: 320, top: 460 }] })
		think(createMind(), world, half)
		const [cat] = world.cats
		expect(cat.act).toBe("jump")
		expect(isClear(shelf, cat.spot, world)).toBe(true)
	})

	test("brings the cats along after scrolling", () => {
		const lower = { ...shelf, key: {}, top: 2000 }
		const world = createWorld({ perches: [shelf, lower], view: { bottom: 2300, top: 1400 } })
		const mind = createMind()
		think(mind, world, half)
		expect(world.cats[0].perch).toBe(shelf.key)
		think(mind, world, half)
		think(mind, world, half)
		for (const cat of world.cats) expect(cat).toMatchObject({ act: "climb", perch: lower.key })
	})

	test("hides cats that have nowhere to sit, and shows them again on the next page", () => {
		const world = createWorld({ perches: [] })
		think(createMind(), world, half)
		expect(world.cats.filter((cat) => cat.isHidden)).toHaveLength(3)
		think(createMind(), { ...world, perches: [shelf] }, half)
		expect(world.cats.filter((cat) => cat.isHidden)).toHaveLength(0)
	})

	test("gives each new cat its own spot", () => {
		const traits = { hasLongTail: false, isGrumpy: false, scruff: 0.2 }
		const { cats } = createWorld({ cats: [createCat(0, traits), createCat(1, traits), createCat(2, traits)] })
		think(createMind(), createWorld({ cats }), half)
		expect(new Set(cats.map((cat) => cat.spot)).size).toBe(3)
	})
})

describe("the nook", () => {
	const nook = { key: {}, size: 100, x: 250, y: 180 }

	test("has one sleeping cat in it when the page opens, which leaves later", () => {
		const world = createWorld({ nook })
		const mind = createMind()
		think(mind, world, half)
		const [kaneki, lady, muffin] = world.cats
		expect(lady).toMatchObject({ act: "nap", isInNook: true, scale: 0.5, x: 250, y: 180 })
		expect([kaneki.isInNook, muffin.isInNook]).toEqual([false, false])
		think(mind, { ...world, now: 41 }, half)
		think(mind, { ...world, now: 42 }, half)
		think(mind, { ...world, now: 43 }, half)
		expect(lady).toMatchObject({ act: "climb", isInNook: false, perch: shelf.key })
	})

	test("isn't left by a cat that sleeps, even when the cursor is near", () => {
		const world = createWorld({ mouse: { movedAt: 10, x: 330, y: 200 }, nook })
		think(createMind(), world, half)
		expect(world.cats[1].isInNook).toBe(true)
	})
})

describe("staying still", () => {
	test("puts every cat to sleep until they're woken up", () => {
		const world = createWorld({ isNapping: true, mouse: { movedAt: 10, x: 480, y: 450 } })
		const mind = createMind()
		for (const now of [10, 500, 1000]) think(mind, { ...world, now }, half)
		for (const cat of world.cats) expect(cat.act).toBe("nap")
		think(mind, { ...world, isNapping: false, now: 1001 }, half)
		for (const cat of world.cats) expect(cat.act).toBe("stretch")
	})

	test("never jumps with reduced motion, even on a new page", () => {
		const next = { ...shelf, key: {}, top: 600 }
		const world = createWorld({ isStill: true, perches: [next] })
		think(createMind(), world, half)
		for (const cat of world.cats) {
			move(cat, 1 / 60, world)
			expect(cat).toMatchObject({ act: "sit", jump: null, perch: next.key, y: 600 })
		}
	})

	test("lets a petted cat finish before it goes back to sleep", () => {
		const world = createWorld({ isNapping: true })
		Object.assign(world.cats[0], { act: "belly", actEnd: 12 })
		think(createMind(), world, half)
		expect(world.cats[0].act).toBe("belly")
		think(createMind(), { ...world, now: 13 }, half)
		expect(world.cats[0].act).toBe("nap")
	})

	test("makes a cat wait while someone reaches it with the keyboard", () => {
		const world = createWorld({ now: 200 })
		world.cats[0].isFocused = true
		think(createMind(), world, () => 0.9)
		expect(world.cats.map((cat) => cat.act)).toEqual(["sit", "stretch", "stretch"])
	})
})
