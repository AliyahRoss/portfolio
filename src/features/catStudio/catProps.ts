// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Group } from "three"
import type { Spot } from "@/shared/voxels"
import { extraColors } from "./catLooks"
import { sway } from "./catPoses"
import { createBlock, createFlatBlock } from "./catShapes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** A heart made of blocks: the width of each row and how high it is. */
const heartRows: readonly { at: number, width: number, y: number }[] = [
	{ at: -1.5, width: 2, y: 2 },
	{ at: 1.5, width: 2, y: 2 },
	{ at: 0, width: 5, y: 1 },
	{ at: 0, width: 5, y: 0 },
	{ at: 0, width: 3, y: -1 },
	{ at: 0, width: 1, y: -2 }
]

/** How far apart the lines of the treadmill are, and how long all of them are together. */
const lineGap = 7.8
const lineCount = 5

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the chip that a cat pushes off its stand.
 *
 * @returns The chip
 */
export function createChip() {
	const chip = new Group()
	chip.add(
		createBlock([5, 1.6, 5], [0, 1.2, 0], extraColors.chip),
		createFlatBlock([1, 0.2, 1], [-1.4, 2.05, -1.4], extraColors.chipMark)
	)
	for (const side of [-1, 1])
		for (const z of [-1.6, 0, 1.6]) chip.add(createBlock([1.4, 1, 0.7], [side * 3, 0.6, z], extraColors.chipPin))
	return chip
}

/**
 * Creates a heart, for a cat that is being petted.
 *
 * @returns The heart
 */
export function createHeart() {
	const heart = new Group()
	for (const { at, width, y } of heartRows)
		heart.add(createFlatBlock([width, 1, 0.8], [at, y, 0], extraColors.heart))
	return heart
}

/**
 * Creates the moth that a cat hunts.
 *
 * @returns The moth, and a function that flaps its wings
 */
export function createMoth() {
	const moth = new Group()
	const wings = [-1, 1].map((side) => {
		const wing = new Group()
		wing.add(
			createBlock([3.2, 0.4, 2.4], [side * 2, 0, 0.5], extraColors.mothLight),
			createBlock([2.2, 0.4, 1.6], [side * 1.5, 0, -1.3], extraColors.mothWing),
			createBlock([1, 0.5, 1], [side * 2.4, 0.02, 0.6], extraColors.mothDark)
		)
		return { side, wing }
	})
	moth.add(createBlock([1, 1, 3.4], [0, 0, 0], extraColors.mothBody), ...wings.map(({ wing }) => wing))
	const _flap = (time: number) => {
		for (const { side, wing } of wings) wing.rotation.z = side * Math.sin(time * 26) * 0.8
	}
	return { flap: _flap, moth }
}

/**
 * Creates the letter Z, for a cat that sleeps.
 *
 * @returns The letter
 */
export function createSleepLetter() {
	const letter = new Group()
	const middle = createFlatBlock([0.8, 3, 0.7], [0, 0, 0], extraColors.sleep)
	middle.rotation.z = -0.75
	letter.add(
		createFlatBlock([3, 0.7, 0.7], [0, 1.4, 0], extraColors.sleep),
		middle,
		createFlatBlock([3, 0.7, 0.7], [0, -1.4, 0], extraColors.sleep)
	)
	return letter
}

/**
 * Creates the lines that move under a cat while it walks in place.
 *
 * @returns The lines, and a function that moves them
 */
export function createTreadmill() {
	const treadmill = new Group()
	for (let line = 0; line < lineCount; line++)
		treadmill.add(createBlock([25, 0.3, 1.2], [0, 0.06, 0], extraColors.treadmill))
	const _roll = (distance: number) => {
		for (const [index, line] of treadmill.children.entries())
			line.position.z = 19 - (index * lineGap + distance) % (lineCount * lineGap)
	}
	return { roll: _roll, treadmill }
}

/**
 * Creates a cat's whiskers.
 *
 * @returns The whiskers, for the front of the head
 */
export function createWhiskers() {
	const whiskers = new Group()
	for (const side of [-1, 1])
		for (const row of [-1, 0, 1]) {
			const whisker = createFlatBlock([7, 0.16, 0.16], [side * 6.4, row * 0.8 - 2, 5.6], extraColors.whisker)
			whisker.rotation.set(0, side * 0.25, side * row * 0.16)
			whiskers.add(whisker)
		}
	return whiskers
}

/**
 * Lets small signs rise from a cat, one after another.
 *
 * @param signs - The hearts or letters
 * @param time - The time, in seconds
 * @param start - Where the first one appears
 */
export function floatUp(signs: readonly Group[], time: number, [x, y, z]: Spot) {
	for (const [index, sign] of signs.entries()) {
		const share = (time * 0.35 + index / signs.length) % 1
		sign.position.set(x + share * 5 + sway(share, 1.4, 0) * 1.2, y + share * 16, z)
		sign.scale.setScalar(Math.max(0.001, Math.sin(share * Math.PI) * (0.6 + share * 0.6)))
	}
}
