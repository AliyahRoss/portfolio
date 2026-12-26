// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Group } from "three"
import {
	addCapacitor,
	addChip,
	addCoil,
	addCrystal,
	addHeatSink,
	addMemory,
	addResistor,
	addTinyPart,
	createFanBlades,
	createFanFrame
} from "@/features/signalRun/models/boardParts"
import { createPile } from "@/features/signalRun/models/cardboard"
import { createHalo } from "@/features/signalRun/models/halo"
import { Print } from "@/features/signalRun/models/prints"
import { newShapes, tones, type Shapes } from "@/features/signalRun/models/shapes"
import { Surface, type Surfaces } from "@/features/signalRun/models/surfaces"
import { Place, laneWidth } from "@/features/signalRun/road/places"
import type { Dice } from "@/shared/helpers/dice"
import type { Spot } from "@/shared/models/voxels"
import { placeLooks } from "./placeLooks"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const blockLength = 300 // How long one piece of a place is.

const half = blockLength / 2
const roadEdge = 43 // How far the edge of the road is from its middle.
const buildingsFrom = 90
const plot = { gap: 7, least: 70, most: 112 } // How much of the road one building takes.

const chipPrints = [
	Print.belly,
	Print.bus,
	Print.lap,
	Print.lunch,
	Print.meow,
	Print.nap,
	Print.purr,
	Print.whisker,
	Print.zoomies
] as const
const capacitorColors = ["#2b6ca8", "#a5332e", "#2c7a60"] as const
const cableColors = ["#d14b70", "#e6b04c", "#55b888", "#4a92d0", "#9a74e0"] as const
const lightColors = ["#ff7a6e", "#6dffa8", "#ffc05a", "#7cc8ff", "#ff9fd0"] as const
const memoryLights = ["#6ff0e0", "#ff8fd0", "#ffd86a", "#9fa8ff"] as const

// What can stand beside the road. Something that's listed twice is seen twice as often.
const buildings: Readonly<Record<Place, readonly Builder[]>> = {
	[Place.mainBoard]: [buildChip, buildChip, buildChip, buildCapacitors, buildCrystal, buildPile],
	[Place.powerSupply]: [buildCoils, buildCoils, buildHeatSink, buildTransformer, buildTransformer, buildPile],
	[Place.memoryLane]: [buildMemory, buildMemory, buildMemory, buildMemory, buildPile],
	[Place.fanRoom]: [buildFan, buildFan, buildFan, buildCooler, buildPile]
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Block = {
	fans: readonly Group[]
	group: Group
}

type Builder = (plot: Plot) => void

type Plot = {
	depth: number
	dice: Dice
	fans: Group[]
	shapes: Shapes
	side: number // -1 is the left side of the road, and 1 the right.
	surfaces: Surfaces
	z: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param place - The place
 * @param surfaces - The surfaces
 * @param dice - The dice, so no two pieces are the same
 * @returns One piece of the place
 */
export function createBlock(place: Place, surfaces: Surfaces, dice: Dice): Block {
	const shapes = newShapes()
	const fans: Group[] = []
	const lights = [-1, 1].map((side) => addLight(shapes, side, dice))
	addRoad(shapes, place)
	for (let side = -1; side <= 1; side += 2) {
		addBuildings(place, { dice, fans, shapes, side, surfaces })
		addTowers(shapes, place, side, dice)
		addTinyParts(shapes, side, dice)
	}
	if (dice.isLucky(0.55)) addCables(shapes, dice)
	const group = shapes.build(surfaces)
	group.add(...fans, ...lights)
	return { fans, group }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param place - The place
 * @param plan - Everything a building needs, apart from its spot
 */
function addBuildings(place: Place, plan: Omit<Plot, "depth" | "z">) {
	const { dice } = plan
	let z = -half + 4
	while (z < half - plot.least) {
		const depth = Math.min(dice.between(plot.least, plot.most), half - z - 3)
		const build = dice.pick(buildings[place])
		build({ ...plan, depth, z: z + depth / 2 })
		z += depth + plot.gap
	}
}

/**
 * Flat cables that hang over the road.
 *
 * @param shapes - Where to add them
 * @param dice - The dice
 */
function addCables(shapes: Shapes, dice: Dice) {
	const z = dice.between(-110, 110)
	const height = dice.between(122, 142)
	for (let i = 0, len = cableColors.length; i < len; i++)
		shapes.box([300, 3.4, 4.6], [0, height + i % 2, z + i * 5], cableColors[i], { round: 1.4 })
	for (let side = -1; side <= 1; side += 2)
		shapes
			.box([8, height + 6, 30], [side * 86, 0, z + 10], "#2a2832", { round: 1 })
			.box([10, 5, 33], [side * 86, height - 3, z + 10], tones.silver, { round: 1, surface: Surface.metal })
}

/**
 * @param shapes - Where to add it
 * @param x - The middle of the lane
 * @param color - Its color
 * @param surface - What it's made of
 */
function addLane(shapes: Shapes, x: number, color: string, surface: Surface) {
	shapes
		.box([19, 0.9, blockLength], [x, 0.3, 0], darken(color, 0.62), { surface })
		.box([15.4, 1.1, blockLength], [x, 0.7, 0], color, { surface })
	for (let i = 0; i < 6; i++) {
		const z = -half + 25 + i * 50
		shapes
			.can(4.3, 0.4, [x, 1.7, z], darken(color, 0.72), Surface.plastic)
			.ring(3.3, 0.7, [x, 2, z], tones.gold, Surface.metal)
			.can(2.6, 0.2, [x, 2.1, z], "#0b0d14", Surface.plastic)
	}
}

/**
 * @param shapes - Where to add its lamp
 * @param side - The side of the road
 * @param dice - The dice
 * @returns The glow around the lamp
 */
function addLight(shapes: Shapes, side: number, dice: Dice) {
	const z = dice.between(-half + 20, half - 20)
	const x = side * 49
	const color = dice.pick(lightColors)
	shapes
		.shade(11, 11, [x, 0, z])
		.can(4.6, 1.6, [x, 0, z], tones.silver, Surface.metal)
		.can(3.6, 1, [x, 1.6, z], tones.white, Surface.plastic)
		.can(2.8, 7, [x, 2.4, z], color, Surface.glow)
		.ball(2.8, [x, 9.4, z], color, Surface.glow)
	const halo = createHalo(color, 34, 0.5)
	halo.position.set(x, 10, z)
	return halo
}

/**
 * @param shapes - Where to add it
 * @param place - The place
 */
function addRoad(shapes: Shapes, place: Place) {
	const { board, edge, glow, lane } = placeLooks[place]
	const isMetal = place !== Place.memoryLane
	const surface = isMetal ? Surface.track : Surface.plastic
	const line = isMetal ? Surface.plastic : Surface.glow
	shapes.box([roadEdge * 2, 0.4, blockLength], [0, 0, 0], darken(board, 0.42))
	for (let side = -1; side <= 1; side += 2) {
		const x = side * roadEdge
		shapes
			.box([4.6, 3.4, blockLength], [x, 0, 0], darken(board, 0.7), { round: 1 })
			.box([1.2, 0.5, blockLength], [x, 3.4, 0], edge, { surface: line })
			.box([1, 0.7, blockLength], [side * laneWidth / 2, 0.3, 0], glow, { surface: line })
	}
	for (let number = -1; number <= 1; number++) addLane(shapes, number * laneWidth, lane, surface)
}

/**
 * @param shapes - Where to add them
 * @param side - The side of the road
 * @param dice - The dice
 */
function addTinyParts(shapes: Shapes, side: number, dice: Dice) {
	for (let i = 0; i < 16; i++) {
		const z = -half + 10 + i * 18
		addTinyPart(shapes, [side * dice.between(50, 86), 0, z], dice)
	}
	for (let i = 0; i < 4; i++) {
		const z = -half + 30 + i * 75
		shapes
			.can(4.4, 0.5, [side * 84, 0, z], tones.gold, Surface.metal)
			.can(3, 2, [side * 84, 0.4, z], tones.silver, Surface.metal)
			.box([5, 0.4, 0.9], [side * 84, 2.3, z], "#4e545d")
	}
}

/**
 * The buildings far away, with lights in their windows.
 *
 * @param shapes - Where to add them
 * @param place - The place
 * @param side - The side of the road
 * @param dice - The dice
 */
function addTowers(shapes: Shapes, place: Place, side: number, dice: Dice) {
	const { glow, tower } = placeLooks[place]
	for (let i = 0; i < 3; i++) {
		const height = dice.between(130, 270)
		const x = side * dice.between(270, 370)
		const z = -100 + i * 100
		const width = dice.between(80, 120)
		shapes
			.box([width, height, 74], [x, 0, z], tower, { round: 3 })
			.box([width * 0.7, 14, 50], [x, height, z], darken(tower, 0.8), { round: 2 })
			.box([width + 3, 3, 77], [x, height * 0.62, z], darken(tower, 1.35))
		addWindows(shapes, [x - side * (width / 2 + 0.4), height, z], glow, dice)
	}
}

/**
 * @param shapes - Where to add them
 * @param at - The middle of the roof's edge
 * @param color - The color of the light
 * @param dice - The dice
 */
function addWindows(shapes: Shapes, [x, height, z]: Spot, color: string, dice: Dice) {
	for (let i = 0; i < 7; i++) {
		const at: Spot = [x, 40 + i * (height - 60) / 7, z + dice.between(-24, 24)]
		shapes.box([1, 5, dice.between(6, 20)], at, color, { surface: Surface.glow })
	}
}

/**
 * @param plot - Where it goes
 */
function buildCapacitors({ dice, shapes, side, z }: Plot) {
	for (let i = 0; i < 3; i++) {
		const x = side * (buildingsFrom + 24 + i % 2 * 34)
		const color = dice.pick(capacitorColors)
		addCapacitor(shapes, [x, 0, z - 28 + i * 28], dice.between(11, 14), dice.between(42, 92), color)
	}
}

/**
 * @param plot - Where it goes
 */
function buildChip({ depth, dice, shapes, side, z }: Plot) {
	const size = [dice.between(56, 70), dice.between(24, 92), depth - 16] as const
	addChip(shapes, [side * (buildingsFrom + 46), 0, z], size, dice.pick(chipPrints), dice.pick(["#24232b", "#2b2630", "#1f2530"]))
}

/**
 * @param plot - Where it goes
 */
function buildCoils({ dice, shapes, side, z }: Plot) {
	addCoil(shapes, [side * (buildingsFrom + 22), 0, z - 16], 18, Math.floor(dice.between(6, 12)))
	addCoil(shapes, [side * (buildingsFrom + 66), 0, z + 14], 17, Math.floor(dice.between(9, 17)))
	addResistor(shapes, [side * (buildingsFrom + 22), 0, z + 28], 28)
}

/**
 * @param plot - Where it goes
 */
function buildCooler({ depth, dice, shapes, side, z }: Plot) {
	addHeatSink(shapes, [side * (buildingsFrom + 32), 0, z], [50, dice.between(30, 58), depth - 12])
	addChip(shapes, [side * (buildingsFrom + 92), 0, z], [44, dice.between(80, 120), depth - 16], Print.zoomies, "#1b4252")
}

/**
 * @param plot - Where it goes
 */
function buildCrystal({ depth, dice, shapes, side, z }: Plot) {
	addCrystal(shapes, [side * (buildingsFrom + 12), 0, z - 16])
	addResistor(shapes, [side * (buildingsFrom + 14), 0, z + 24], 26)
	addChip(shapes, [side * (buildingsFrom + 72), 0, z], [52, dice.between(60, 110), depth - 16], Print.bus, "#24232b")
}

/**
 * @param plot - Where it goes
 */
function buildFan({ depth, fans, shapes, side, surfaces, z }: Plot) {
	const radius = Math.min(38, depth / 2 - 7)
	const x = side * (buildingsFrom + 10)
	const yaw = side > 0 ? Math.PI : 0
	shapes.place(createFanFrame(radius), [x, 0, z], yaw)
	const blades = createFanBlades(radius * 0.92).build(surfaces)
	blades.position.set(x - side * 2, radius + 8, z)
	blades.rotation.order = "YXZ"
	blades.rotation.y = -side * Math.PI / 2
	fans.push(blades)
	addHeatSink(shapes, [x + side * 46, 0, z], [44, radius * 1.4, depth - 18])
}

/**
 * @param plot - Where it goes
 */
function buildHeatSink({ depth, dice, shapes, side, z }: Plot) {
	addHeatSink(shapes, [side * (buildingsFrom + 40), 0, z], [66, dice.between(46, 96), depth - 12])
}

/**
 * @param plot - Where it goes
 */
function buildMemory({ depth, dice, shapes, side, z }: Plot) {
	for (let i = 0; i < 3; i++) {
		const x = side * (buildingsFrom + 12 + i * 34)
		addMemory(shapes, [x, 0, z + i % 2 * 6], 58 + i * 32 + dice.between(-8, 8), depth - 22, dice.pick(memoryLights))
	}
}

/**
 * @param plot - Where it goes
 */
function buildPile({ dice, shapes, side, z }: Plot) {
	const x = side * (buildingsFrom + 24)
	shapes
		.place(createPile(dice), [x, 0, z - 22], dice.between(-0.3, 0.3))
		.place(createPile(dice), [x + side * 10, 0, z + 26], dice.between(-0.3, 0.3))
		.place(createPile(dice), [x + side * 54, 0, z], dice.between(-0.3, 0.3))
}

/**
 * @param plot - Where it goes
 */
function buildTransformer({ depth, dice, shapes, side, z }: Plot) {
	const height = dice.between(54, 82)
	const x = side * (buildingsFrom + 38)
	const deep = depth - 18
	shapes
		.shade(78, depth - 6, [x, 0, z])
		.box([74, 5, depth - 8], [x, 0, z], tones.ink, { round: 1 })
		.box([66, height, deep], [x, 5, z], "#dcae34", { round: 2.4 })
	for (let i = 0; i < 6; i++)
		shapes.box([72, 1.7, depth - 11], [x, 15 + i * 3.2, z], "#565060", { surface: Surface.metal })
	for (let end = -1; end <= 1; end += 2)
		shapes
			.can(4, 5, [x + end * 26, height + 5, z + deep / 2 - 10], tones.copper, Surface.metal)
			.box([9, 3, 9], [x + end * 26, height + 4, z + deep / 2 - 10], tones.ink, { round: 1 })
	shapes.print(Print.voltage, 58, [x, height * 0.72 + 5, z + deep / 2 + 0.4], "#3a1410")
	const yaw = -side * Math.PI / 2
	shapes.print(Print.voltage, deep * 0.8, [x - side * 33.4, height * 0.72 + 5, z], "#3a1410", { yaw })
}

/**
 * @param color - A color, such as #1f5f9c
 * @param share - How much of its light is left. More than 1 makes it lighter.
 * @returns The new color
 */
function darken(color: string, share: number) {
	const parts = [1, 3, 5].map((start) => {
		const part = Math.min(255, Math.round(parseInt(color.slice(start, start + 2), 16) * share))
		return part.toString(16).padStart(2, "0")
	})
	return `#${parts.join("")}`
}
