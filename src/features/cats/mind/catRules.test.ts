// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { describe, expect, test } from "vitest"
import { Act } from "@/features/cats/cat/cat"
import { createWorld, shelf } from "@/features/cats/world/testWorld"
import {
	calmRoom,
	chooseChaser,
	findSpot,
	isClear,
	isInView,
	isPathClear,
	isRestful,
	keepOnPerch,
	nearestPerch
} from "./catRules"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

const text = { bottom: 480, isPicture: false, left: 590, right: 610, top: 460 }

describe("a spot", () => {
	test("is not clear with text behind the cat", () => {
		const world = createWorld({ walls: [text] })
		expect(isClear(shelf, 500, world)).toBe(false)
		expect(isClear(shelf, 700, world)).toBe(true)
	})

	test("is not clear with text behind the ears", () => {
		const behindEars = { ...text, bottom: 400, top: 380 }
		expect(isClear(shelf, 500, createWorld({ walls: [behindEars] }))).toBe(false)
	})

	test("stays clear when the text is below the perch or far above it", () => {
		const below = { ...text, bottom: 540, top: 510 }
		const above = { ...text, bottom: 380, top: 360 }
		expect(isClear(shelf, 500, createWorld({ walls: [above, below] }))).toBe(true)
	})

	test("is never too close to the end of a perch", () => {
		expect(keepOnPerch(shelf, -50, 200)).toBe(54)
		expect(keepOnPerch(shelf, 5000, 200)).toBe(946)
		expect(keepOnPerch({ ...shelf, width: 60 }, 0, 200)).toBe(30)
	})

	test("moves over when another cat is there", () => {
		const world = createWorld({})
		const spot = Number(findSpot(world.cats[0], shelf, 500, calmRoom, world))
		expect(Math.abs(spot - 500)).toBeGreaterThan(160)
	})

	test("moves over when text is there", () => {
		const world = createWorld({ walls: [text] })
		const spot = Number(findSpot(world.cats[1], shelf, 500, calmRoom, world))
		expect(isClear(shelf, spot, world)).toBe(true)
	})

	test("doesn't exist on a perch full of text", () => {
		const world = createWorld({ walls: [{ ...text, left: 0, right: 2000 }] })
		expect(findSpot(world.cats[0], shelf, 500, calmRoom, world)).toBeNull()
	})
})

test("a long tail may hang over a picture, but not over text", () => {
	const world = createWorld({})
	const [cat] = world.cats
	const heading = { bottom: 545, isPicture: false, left: 630, right: 700, top: 520 }
	const withText = { ...world, walls: [heading] }
	expect(isRestful(cat, shelf, 500, withText)).toBe(true)
	cat.traits.hasLongTail = true
	expect(isRestful(cat, shelf, 500, withText)).toBe(false)
	expect(isRestful(cat, shelf, 500, { ...world, walls: [{ ...heading, isPicture: true }] })).toBe(true)
})

test("a path with text in the middle is not clear", () => {
	const world = createWorld({ walls: [text] })
	expect(isPathClear(shelf, 200, 800, world)).toBe(false)
	expect(isPathClear(shelf, 700, 900, world)).toBe(true)
})

test("a perch at the very top of the screen has no room for a cat", () => {
	expect(isInView(shelf, createWorld({}))).toBe(true)
	expect(isInView(shelf, createWorld({ view: { bottom: 1300, top: 450 } }))).toBe(false)
	expect(isInView(shelf, createWorld({ view: { bottom: 400, top: 0 } }))).toBe(false)
})

describe("the cursor", () => {
	test("draws cats to the perch just under it", () => {
		const above = { ...shelf, key: {}, top: 300 }
		expect(nearestPerch({ x: 500, y: 400 }, [above, shelf])).toBe(shelf)
	})

	test("is ignored when it's far from every perch", () => {
		expect(nearestPerch({ x: 500, y: 1200 }, [shelf])).toBeUndefined()
	})

	test("is chased by the closest cat that isn't being petted", () => {
		const { cats } = createWorld({})
		expect(chooseChaser({ x: 300, y: 500 }, cats)).toBe(cats[0])
		cats[0].act = Act.belly
		expect(chooseChaser({ x: 300, y: 500 }, cats)).toBe(cats[1])
	})
})
