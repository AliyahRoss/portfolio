// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, CylinderGeometry, TorusGeometry } from "three"
import type { Dice } from "@/shared/helpers/dice"
import type { Spot } from "@/shared/models/voxels"
import { Print } from "./prints"
import { newShapes, tones, type Shapes } from "./shapes"
import { Surface } from "./surfaces"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const metal = { surface: Surface.metal } as const
const bandColors = ["#7a3b1c", "#1b1a1c", "#c8322a", "#d9a628"] as const
const coilStep = 5.6 // How far apart the turns of a coil are.
const fanBlades = 7
const pinGap = 13

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param shapes - Where to add it
 * @param at - Where it stands
 * @param radius - How far it is from the middle to the outside
 * @param height - How tall it is
 * @param color - Its color
 */
export function addCapacitor(shapes: Shapes, [x, y, z]: Spot, radius: number, height: number, color: string) {
	const top = y + height + 3
	shapes
		.shade(radius * 2.2, radius * 2.2, [x, y, z])
		.box([radius * 2.3, 2.6, radius * 2.3], [x, y, z], tones.ink, { round: 1 })
		.can(radius, height, [x, y + 3, z], color, Surface.plastic)
		.ring(radius * 0.99, radius * 0.07, [x, y + 5, z], color, Surface.plastic)
		.ring(radius * 0.98, radius * 0.06, [x, y + height * 0.9, z], tones.ink, Surface.plastic)
		.ring(radius * 0.93, radius * 0.08, [x, top - 0.4, z], color, Surface.plastic)
		.can(radius * 0.88, 0.8, [x, top - 0.6, z], tones.silver, Surface.metal)
		.box([radius * 1.4, 0.5, radius * 0.12], [x, top, z], "#6d747d", metal)
		.box([radius * 0.12, 0.5, radius * 1.4], [x, top, z], "#6d747d", metal)
		.box([radius * 0.5, height * 0.78, 1.2], [x - radius * 0.42, y + 7, z + radius * 0.88], "#dfe6ee")
	for (let i = 0; i < 3; i++) {
		const dash: Spot = [x - radius * 0.42, y + height * (0.24 + i * 0.22), z + radius * 0.88 + 0.7]
		shapes.box([radius * 0.28, height * 0.035, 0.4], dash, tones.ink)
	}
	shapes.print(Print.capacitor, radius * 1.7, [x + radius * 0.28, y + height * 0.55, z + radius + 0.5], "#ffffff")
}

/**
 * @param shapes - Where to add it
 * @param at - Where it stands
 * @param size - How wide, tall and deep it is
 * @param print - What it says
 * @param body - Its color
 */
export function addChip(shapes: Shapes, [x, y, z]: Spot, size: Spot, print: Print, body: string) {
	const [width, height, depth] = size
	const waist = y + 4 + height * 0.45
	shapes
		.shade(width + 14, depth + 6, [x, y, z])
		.box([width, height * 0.45, depth], [x, y + 4, z], body, { round: 1.6 })
		.box([width + 1.6, 1.2, depth + 1.6], [x, waist, z], "#46434f")
		.box([width - 1.4, height * 0.55, depth - 1.4], [x, waist + 1, z], body, { round: 2.4 })
		.box([width * 0.84, 0.7, depth * 0.84], [x, y + height + 5, z], "#3a3742", { round: 0.3 })
		.can(3.4, 0.6, [x - width / 2 + 10, y + height + 5.4, z + depth / 2 - 10], "#a7a29c", Surface.plastic)
	const pins = Math.max(3, Math.floor(depth / pinGap))
	for (let i = 0; i < pins; i++) {
		const along = z - depth / 2 + (i + 0.5) * depth / pins
		addPin(shapes, [x - width / 2, y, along], waist - y, -1)
		addPin(shapes, [x + width / 2, y, along], waist - y, 1)
	}
	const front = z + depth / 2 + 0.3
	shapes
		.print(print, width * 0.82, [x, y + height * 0.74 + 4, front], "#dcd6d0")
		.print(Print.paw, width * 0.5, [x, y + height * 0.24 + 4, front], "#8e8a96")
	for (let side = -1; side <= 1; side += 2) {
		const yaw = side * Math.PI / 2
		const face = x + side * (width / 2 + 0.3)
		shapes.print(print, depth * 0.8, [face, y + height * 0.76 + 4, z], "#dcd6d0", { yaw })
	}
}

/**
 * @param shapes - Where to add it
 * @param at - Where it stands
 * @param radius - How far it is from the middle to the wire
 * @param turns - How many times the wire goes around
 */
export function addCoil(shapes: Shapes, [x, y, z]: Spot, radius: number, turns: number) {
	const height = turns * coilStep
	shapes
		.shade(radius * 2.6, radius * 2.6, [x, y, z])
		.can(radius * 1.28, 3, [x, y, z], tones.ink, Surface.plastic)
		.can(radius * 1.16, 2, [x, y + 3, z], "#3a343e", Surface.plastic)
		.can(radius * 0.8, height + 6, [x, y + 4, z], "#2c2730", Surface.plastic)
		.can(radius * 1.22, 3, [x, y + height + 8, z], tones.ink, Surface.plastic)
		.can(radius * 0.5, 2.4, [x, y + height + 11, z], tones.silver, Surface.metal)
	for (let i = 0; i < turns; i++)
		shapes.ring(radius, coilStep * 0.46, [x, y + 8 + i * coilStep, z], tones.copper, Surface.metal)
}

/**
 * @param shapes - Where to add it
 * @param at - Where it stands
 */
export function addCrystal(shapes: Shapes, [x, y, z]: Spot) {
	shapes
		.shade(26, 46, [x, y, z])
		.box([24, 2.6, 46], [x, y, z], "#b9c0ca", { round: 1.2, surface: Surface.metal })
		.box([19, 14, 41], [x, y + 2.4, z], tones.silver, { round: 6, surface: Surface.metal })
		.print(Print.crystal, 32, [x, y + 16.8, z], "#3d424b", { isFlat: true, yaw: Math.PI / 2 })
}

/**
 * @param shapes - Where to add it
 * @param at - Where it stands
 * @param size - How wide, tall and deep it is
 */
export function addHeatSink(shapes: Shapes, [x, y, z]: Spot, [width, height, depth]: Spot) {
	const fins = Math.floor(depth / 9)
	shapes
		.shade(width + 4, depth + 4, [x, y, z])
		.box([width + 6, 4, depth + 4], [x, y, z], tones.ink, { round: 1 })
		.box([width, 8, depth], [x, y + 4, z], "#9aa3af", { round: 1, surface: Surface.metal })
	for (let i = 0; i < fins; i++) {
		const along = z - depth / 2 + (i + 0.5) * depth / fins
		const color = i % 2 ? "#aeb6c1" : "#c6cdd6"
		shapes.box([width * 0.96, height - i % 2 * 3, 2.4], [x, y + 11, along], color, metal)
	}
	shapes.box([width * 0.16, height + 3, depth * 0.96], [x, y + 11, z], "#8d96a3", metal)
	for (let side = -1; side <= 1; side += 2)
		shapes.can(2.6, 3, [x + side * width * 0.46, y + 11, z + depth / 2 + 0.6], tones.gold, Surface.metal)
}

/**
 * @param shapes - Where to add it
 * @param at - Where it stands
 * @param height - How tall it is
 * @param depth - How deep it is
 * @param light - The color of the strip on top
 */
export function addMemory(shapes: Shapes, [x, y, z]: Spot, height: number, depth: number, light: string) {
	shapes
		.shade(26, depth + 14, [x, y, z])
		.box([22, 8, depth + 12], [x, y, z], "#1a1630", { round: 1.6 })
		.box([15, 4, depth + 4], [x, y + 7, z], "#2b2546", { round: 1 })
		.box([5, height, depth], [x, y + 7, z], "#246250", { round: 0.6 })
		.box([5.6, 5, depth - 5], [x, y + 10, z], tones.gold, metal)
		.box([7.4, 3.4, depth + 1], [x, y + height + 5, z], "#1a1630", { round: 0.8 })
		.box([6, 2.4, depth - 3], [x, y + height + 8, z], light, { round: 0.8, surface: Surface.glow })
	for (let side = -1; side <= 1; side += 2) {
		const yaw = side * Math.PI / 2
		shapes
			.box([6, 18, 4], [x, y + 8, z + side * (depth / 2 + 3)], "#e8ebf0", { round: 1 })
			.print(Print.memory, depth * 0.6, [x + side * 2.9, y + height * 0.9, z], "#ffffff", { yaw })
		addMemoryChips(shapes, [x + side * 3.4, y + 8 + height * 0.26, z], height, depth)
	}
}

/**
 * @param shapes - Where to add it
 * @param at - Where it stands
 * @param width - How wide it is, without its legs
 */
export function addResistor(shapes: Shapes, [x, y, z]: Spot, width: number) {
	shapes
		.shade(width + 8, 9, [x, y, z])
		.log(1.2, width + 11, [x, y + 6, z], tones.silver, Surface.metal)
		.log(4.4, width - 10, [x, y + 6.5, z], "#e6cfa2", Surface.plastic)
	for (let side = -1; side <= 1; side += 2) {
		const foot = x + side * (width / 2 + 5)
		shapes
			.can(1.2, 6, [foot, y, z], tones.silver, Surface.metal)
			.can(3.2, 0.8, [foot, y, z], tones.gold, Surface.metal)
			.can(2, 1.6, [foot, y + 0.4, z], tones.silver, Surface.metal)
			.ball(5.4, [x + side * (width / 2 - 5), y + 6.5, z], "#dcc293", Surface.plastic)
	}
	for (let i = 0, len = bandColors.length; i < len; i++) {
		const band: Spot = [x + width * (i * 0.18 - 0.27), y + 6.5, z]
		shapes.log(4.75, width * 0.08, band, bandColors[i], Surface.plastic)
	}
}

/**
 * Something tiny that's soldered to the board.
 *
 * @param shapes - Where to add it
 * @param at - Where it lies
 * @param dice - The dice
 */
export function addTinyPart(shapes: Shapes, [x, y, z]: Spot, dice: Dice) {
	const tiny = newShapes()
	const color = dice.pick(["#23212a", "#8d6a4a", "#3a3f4a", "#c7a26e"])
	const long = dice.between(6, 13)
	tiny
		.shade(long + 5, 7, [0, 0, 0])
		.box([long + 5, 0.4, 6.4], [0, 0, 0], tones.gold, metal)
		.box([long, dice.between(2.6, 5), 5], [0, 0.4, 0], color, { round: 0.5 })
	for (let side = -1; side <= 1; side += 2)
		tiny.box([1.8, 3, 5.3], [side * long / 2, 0.4, 0], tones.silver, metal)
	shapes.place(tiny, [x, y, z], dice.pick([0, Math.PI / 2]))
}

/**
 * @param radius - How long the blades are
 * @returns The part of a fan that turns
 */
export function createFanBlades(radius: number) {
	const shapes = newShapes()
	for (let i = 0; i < fanBlades; i++) {
		const blade = new BoxGeometry(radius * 0.38, radius * 0.74, 1.6)
			.rotateY(0.62)
			.translate(0, radius * 0.52, 0)
			.rotateZ(i / fanBlades * Math.PI * 2)
		shapes.add(blade, [0, 0, 0], tones.white, Surface.plastic)
	}
	const hub = new CylinderGeometry(radius * 0.24, radius * 0.27, 9, 28).rotateX(Math.PI / 2)
	const cap = new CylinderGeometry(radius * 0.13, radius * 0.13, 10.4, 28).rotateX(Math.PI / 2)
	return shapes
		.add(hub, [0, 0, 1], "#e8808e", Surface.plastic)
		.add(cap, [0, 0, 1], tones.silver, Surface.metal)
}

/**
 * The frame of a fan. It looks to the right.
 *
 * @param radius - How long the blades are
 * @returns The frame
 */
export function createFanFrame(radius: number) {
	const side = radius * 2 + 12
	const shapes = newShapes().shade(20, side, [0, 0, 0])
	const _addRing = (size: number, tube: number, x: number, color: string, surface: Surface) => {
		const ring = new TorusGeometry(size, tube, 10, 44).rotateY(Math.PI / 2)
		shapes.add(ring, [x, side / 2 + 2, 0], color, surface)
	}
	shapes
		.box([5, side, side], [-7, 2, 0], "#c4ccd4", { round: 2 })
		.box([14, 6, side], [0, 2, 0], tones.white, { round: 2 })
		.box([14, 6, side], [0, side - 4, 0], tones.white, { round: 2 })
	for (let end = -1; end <= 1; end += 2)
		shapes
			.box([14, side, 6], [0, 2, end * (side / 2 - 3)], tones.white, { round: 2 })
			.log(2.4, 1.6, [7, 8, end * (side / 2 - 5)], tones.silver, Surface.metal)
			.log(2.4, 1.6, [7, side - 4, end * (side / 2 - 5)], tones.silver, Surface.metal)
	const back = new CylinderGeometry(radius, radius, 1, 40).rotateZ(Math.PI / 2)
	shapes.add(back, [-4, side / 2 + 2, 0], "#123243", Surface.plastic)
	_addRing(radius, 2.6, 5, "#3e72a0", Surface.plastic)
	_addRing(radius * 0.72, 0.6, 8.4, tones.silver, Surface.metal)
	_addRing(radius * 0.4, 0.6, 8.4, tones.silver, Surface.metal)
	const yaw = Math.PI / 2
	return shapes.print(Print.cool, side * 0.66, [7.3, side - 1, 0], "#2f5f8a", { yaw })
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param shapes - Where to add them
 * @param at - The middle of one side of the memory
 * @param height - How tall the memory is
 * @param depth - How deep the memory is
 */
function addMemoryChips(shapes: Shapes, [x, y, z]: Spot, height: number, depth: number) {
	const count = Math.max(2, Math.floor(depth / 24))
	for (let i = 0; i < count; i++) {
		const along = z - depth / 2 + (i + 0.5) * depth / count
		shapes
			.box([2.6, height * 0.42, 15], [x, y, along], "#17161e", { round: 0.6 })
			.box([1.4, height * 0.42, 17], [x, y, along], tones.silver, metal)
	}
}

/**
 * A leg of a chip: out of its side, down, and flat on the board.
 *
 * @param shapes - Where to add it
 * @param at - Where the side of the chip is
 * @param height - How high the leg starts
 * @param side - -1 for the left side of the chip, and 1 for the right
 */
function addPin(shapes: Shapes, [x, y, z]: Spot, height: number, side: number) {
	shapes
		.box([6, 1.6, 5], [x + side * 3, y + height - 0.4, z], tones.silver, metal)
		.box([1.6, height, 5], [x + side * 6, y + 0.6, z], tones.silver, metal)
		.box([6, 1.2, 5], [x + side * 8, y + 0.5, z], tones.silver, metal)
		.box([9, 0.5, 7.4], [x + side * 8, y, z], tones.gold, metal)
}
