// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry } from "three"
import type { Dice } from "@/shared/helpers/dice"
import { Print } from "./prints"
import { newShapes, type Shapes } from "./shapes"
import { Surface } from "./surfaces"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum Lid {
	closed = "closed",
	none = "none",
	open = "open"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const card = { surface: Surface.cardboard } as const
const colors = ["#c8925a", "#bd8650", "#d3a06a"] as const
const inside = "#6b4526"
const ink = "#4a2c17"
const tape = "#e9d9b0"
// How high the words and the paw are, and how large the paw is, compared to the height of the box.
const printSpots = {
	closed: { paw: 0.26, pawSize: 2.4, words: 0.6 },
	open: { paw: 0.18, pawSize: 1.7, words: 0.47 }
}

const wall = 1.3 // How thick the cardboard is.

const flapDrop = 0.62 // How far an open flap hangs down, in radians.
const flapShare = 0.4 // How long a flap is, compared to the shorter side of the box.

const boxPrints = [
	Print.empty,
	Print.fits,
	Print.fragile,
	Print.perishable,
	Print.up,
	Print.yarn
] as const

const loose = { least: 20, most: 34 } // How large the boxes beside the road are.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type BoxPlan = {
	color: string
	hasFloor: boolean
	lid: Lid
	print: Print
	size: readonly [width: number, height: number, depth: number]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param plan - What the box is like
 * @returns The box. It stands on the ground, in the middle.
 */
export function createBox(plan: BoxPlan) {
	const { hasFloor, lid, size: [width, height, depth] } = plan
	const shapes = newShapes()
	if (lid === Lid.closed) addClosedBox(shapes, plan)
	else addWalls(shapes, plan)
	if (lid === Lid.open) addFlaps(shapes, plan)
	if (hasFloor) shapes.shade(width, depth, [0, 0, 0])
	addPrints(shapes, plan)
	// The strip that shows where the box was glued together.
	shapes.box([4, height, 0.3], [width / 2 - 5, 0, depth / 2 + 0.1], "#b67f49", card)
	return shapes
}

/**
 * @param dice - The dice
 * @returns A box that nobody sits in
 */
export function createLooseBox(dice: Dice) {
	const _roll = () => dice.between(loose.least, loose.most)
	const lid = dice.isLucky(0.72) ? Lid.closed : Lid.open
	return createBox({
		color: dice.pick(colors),
		hasFloor: true,
		lid,
		print: dice.pick(boxPrints),
		size: [_roll(), _roll(), _roll()]
	})
}

/**
 * @param dice - The dice
 * @returns A few boxes on top of each other
 */
export function createPile(dice: Dice) {
	const shapes = createLooseBox(dice)
	const color = dice.pick(colors)
	const size = [dice.between(34, 46), dice.between(26, 36), dice.between(34, 46)] as const
	const lower = createBox({ color, hasFloor: true, lid: Lid.closed, print: dice.pick(boxPrints), size })
	return lower.place(shapes, [dice.between(-3, 3), size[1], dice.between(-3, 3)], dice.between(-0.4, 0.4))
}

/**
 * @param index - Any whole number
 * @returns One of the colors of cardboard
 */
export function findCardColor(index: number) {
	return colors[index % colors.length]
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param shapes - Where to add it
 * @param plan - What the box is like
 */
function addClosedBox(shapes: Shapes, { color, size }: BoxPlan) {
	const [width, height, depth] = size
	shapes
		.box(size, [0, 0, 0], color, { round: 0.7, surface: Surface.cardboard })
		.box([width, 0.4, 0.5], [0, height, 0], ink, card)
		.box([7, 0.5, depth + 0.8], [0, height, 0], tape)
		.box([7, height * 0.28, 0.4], [0, height * 0.72, depth / 2], tape)
		.box([7, height * 0.28, 0.4], [0, height * 0.72, -depth / 2], tape)
}

/**
 * @param shapes - Where to add it
 * @param plan - What the box is like
 */
function addFlaps(shapes: Shapes, { color, size: [width, height, depth] }: BoxPlan) {
	const length = Math.min(width, depth) * flapShare
	for (let side = 0; side < 4; side++) {
		const isFront = side % 2 === 0
		const across = isFront ? width : depth
		const away = isFront ? depth : width
		const drop = flapDrop + (side % 3) * 0.16
		const flap = new BoxGeometry(across - 1, 0.9, length)
			.translate(0, 0, length / 2)
			.rotateX(drop)
			.translate(0, height, away / 2 - wall / 2)
			.rotateY(side * Math.PI / 2)
		shapes.add(flap, [0, 0, 0], color, Surface.cardboard)
	}
}

/**
 * @param shapes - Where to add it
 * @param plan - What the box is like
 */
function addPrints(shapes: Shapes, { lid, print, size: [width, height, depth] }: BoxPlan) {
	// The flaps of an open box hang over its upper part.
	const { paw, pawSize, words } = lid === Lid.open ? printSpots.open : printSpots.closed
	const front = depth / 2 + 0.5
	const side = width / 2 + 0.3
	shapes
		.print(print, width * 0.86, [0, height * words, front], ink)
		.print(print, depth * 0.86, [side, height * words, 0], ink, { yaw: Math.PI / 2 })
		.print(print, depth * 0.86, [-side, height * words, 0], ink, { yaw: -Math.PI / 2 })
		.print(Print.paw, height * pawSize, [0, height * paw, front], ink)
		.print(Print.paw, height * pawSize, [side, height * paw, 0], ink, { yaw: Math.PI / 2 })
		.print(Print.paw, height * pawSize, [-side, height * paw, 0], ink, { yaw: -Math.PI / 2 })
}

/**
 * Four walls, which are darker on the inside.
 *
 * @param shapes - Where to add it
 * @param plan - What the box is like
 */
function addWalls(shapes: Shapes, { color, hasFloor, size: [width, height, depth] }: BoxPlan) {
	for (let side = -1; side <= 1; side += 2) {
		const x = side * (width - wall) / 2
		const z = side * (depth - wall) / 2
		shapes
			.box([wall, height, depth], [x, 0, 0], color, card)
			.box([width, height, wall], [0, 0, z], color, card)
			.box([0.3, height - 1, depth - 2], [x - side * wall * 0.6, 0.5, 0], inside, card)
			.box([width - 2, height - 1, 0.3], [0, 0.5, z - side * wall * 0.6], inside, card)
	}
	if (hasFloor) shapes.box([width - 2, 0.6, depth - 2], [0, 0.4, 0], inside, card)
}
