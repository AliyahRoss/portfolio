// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import { extraColors } from "@/features/catStudio/cat/catLooks"
import { createBlock, createFlatBlock } from "@/features/catStudio/cat/catShapes"
import { sway } from "@/features/catStudio/motions/catPoses"
import type { Spot } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// How a sign rises: how many times per second, how far it goes, and how much it swings to the side.
const floating = { across: 5, pace: 0.35, swing: 1.2, up: 16 }

// A heart made of blocks: the width of each row and how high it is.
const heartRows: readonly { at: number, width: number, y: number }[] = [
	{ at: -1.5, width: 2, y: 2 },
	{ at: 1.5, width: 2, y: 2 },
	{ at: 0, width: 5, y: 1 },
	{ at: 0, width: 5, y: 0 },
	{ at: 0, width: 3, y: -1 },
	{ at: 0, width: 1, y: -2 }
]

const sides = [-1, 1] as const

export const tiny = 0.001 // Too small to see. A size of 0 would confuse three.js.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The chip that a cat pushes off its seat
 */
export function createChip() {
	const chip = new Group()
	const pins = sides.map((side) => [-1.6, 0, 1.6].map((z): Spot => [side * 3, 0.6, z])).flat()
	chip.add(
		createBlock([5, 1.6, 5], [0, 1.2, 0], extraColors.chip),
		createFlatBlock([1, 0.2, 1], [-1.4, 2.05, -1.4], extraColors.chipMark),
		...pins.map((pin) => createBlock([1.4, 1, 0.7], pin, extraColors.chipPin))
	)
	return chip
}

/**
 * @returns A heart, for a cat that is being petted
 */
export function createHeart() {
	const heart = new Group()
	for (let i = 0, len = heartRows.length; i < len; i++) {
		const { at, width, y } = heartRows[i]
		heart.add(createFlatBlock([width, 1, 0.8], [at, y, 0], extraColors.heart))
	}
	return heart
}

/**
 * @returns The letter Z, for a cat that sleeps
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
 * @returns A cat's whiskers, for the front of the head
 */
export function createWhiskers() {
	const whiskers = new Group()
	const _addSide = (side: number) => {
		const rows = [-1, 0, 1]
		for (let i = 0, len = rows.length; i < len; i++) {
			const row = rows[i]
			const whisker = createFlatBlock([7, 0.16, 0.16], [side * 6.4, row * 0.8 - 2, 5.6], extraColors.whisker)
			whisker.rotation.set(0, side * 0.25, side * row * 0.16)
			whiskers.add(whisker)
		}
	}

	for (let i = 0, len = sides.length; i < len; i++) _addSide(sides[i])
	return whiskers
}

/**
 * @param signs - The hearts or letters
 * @param time - The time, in seconds
 * @param start - Where the first one appears
 */
export function floatUp(signs: readonly Group[], time: number, [x, y, z]: Spot) {
	const { across, pace, swing, up } = floating
	for (let i = 0, len = signs.length; i < len; i++) {
		const sign = signs[i]
		const share = (time * pace + i / signs.length) % 1
		sign.position.set(x + share * across + sway(share, 1.4, 0) * swing, y + share * up, z)
		sign.scale.setScalar(Math.max(tiny, Math.sin(share * Math.PI) * (0.6 + share * 0.6)))
	}
}
