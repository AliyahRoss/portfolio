// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { expect, test } from "vitest"
import { choosePose } from "./catPoses"
import type { Act } from "./catTypes"
import { createWorld } from "./testWorld"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************
const acts: Act[] = [
	"bat",
	"belly",
	"climb",
	"fall",
	"fight",
	"glare",
	"growl",
	"held",
	"hiss",
	"jump",
	"land",
	"loaf",
	"nap",
	"run",
	"sit",
	"stretch",
	"sulk",
	"walk",
	"wash",
	"wiggle"
]

test.each(acts)("%s always stays inside the sprite sheet", (act) => {
	const world = createWorld({})
	const [cat] = world.cats
	Object.assign(cat, { act, actStart: 10 })
	for (let now = 10; now < 20; now += 0.05) {
		const { column, row } = choosePose(cat, { ...world, now })
		expect([0, 1, 2, 3, 4, 5, 6, 7, 8]).toContain(row)
		expect([0, 1, 2, 3, 4, 5, 6, 7]).toContain(column)
	}
})

test("a sitting cat looks toward the cursor", () => {
	const world = createWorld({})
	const [cat] = world.cats
	const _look = (x: number, y: number) => choosePose(cat, { ...world, mouse: { movedAt: 10, x, y } }).column
	expect([_look(-400, 450), _look(300, 450), _look(900, 450)]).toEqual([0, 2, 4])
	expect([_look(300, 100), _look(300, 700)]).toEqual([6, 7])
})

test("only cats seen from the side are mirrored", () => {
	const world = createWorld({})
	const [cat] = world.cats
	cat.direction = -1
	expect(choosePose(cat, world).isFlipped).toBe(false)
	cat.act = "walk"
	expect(choosePose(cat, world).isFlipped).toBe(true)
	cat.act = "hiss"
	expect(choosePose(cat, world).isFlipped).toBe(true)
	cat.act = "glare"
	expect(choosePose(cat, world).isFlipped).toBe(false)
})

test("reduced motion shows one picture and holds it", () => {
	const world = createWorld({ isStill: true })
	const [cat] = world.cats
	cat.act = "nap"
	const columns = [10, 11, 12.5, 14].map((now) => choosePose(cat, { ...world, now }).column)
	expect(new Set(columns).size).toBe(1)
})

test("a hungry cat begs instead of sitting, and always faces the visitor", () => {
	const world = createWorld({})
	const [cat] = world.cats
	Object.assign(cat, { direction: -1, outfit: "hungry" })
	const pose = choosePose(cat, world)
	expect(pose).toMatchObject({ isFlipped: false, row: 8 })
	expect(pose.column).toBeGreaterThanOrEqual(4)
})

test("a graduate looks up at its flying cap, and then the gown comes off", () => {
	const world = createWorld({})
	const [cat] = world.cats
	Object.assign(cat, { act: "undress", actStart: world.now, outfit: "graduate" })
	const columns = [0.1, 0.9, 1.1, 1.64, 3].map((time) => choosePose(cat, { ...world, now: world.now + time }).column)
	expect(columns).toEqual([1, 1, 7, 0, 0])
})
