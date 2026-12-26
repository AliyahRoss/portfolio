// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import {
	addLine,
	addVoxel,
	createSlab,
	createVoxelMesh,
	fillBox,
	listSpots,
	type Spot,
	type Voxels
} from "@/shared/models/voxels"
import { LightColor, boardColors, lightColors } from "./boardColors"
import { Part } from "./boardParts"
import { newLight, type Light } from "./light"
import { newPushButton, type PushButton } from "./pushButton"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const blocks = [-41, -27, -13, 2, 16, 30] as const // The left side of each of the six blocks of holes.
// The other blocks of holes: the left side, the back, and how many columns and rows.
const sideHoles = [[-20, 0, 18, 3], [-33, -33, 3, 10], [25, -33, 3, 10]] as const
const cornerHoles = [[-40, -32], [-40, 2], [38, -32], [41, 2]] as const

const buttons = [-7, 6, 14, 21, 29, 36] as const // The left side of each button.
// The lights, from left to right.
const colors = [LightColor.green, LightColor.yellow, LightColor.orange, LightColor.red]
// Where the red wires go: from under the red board to the resistor of each light.
const lightWires: readonly (readonly Spot[])[] = [
	[[-10, 1, -4], [-10, 1, 9]],
	[[5, 1, -4], [5, 1, 9]],
	[[17, 1, -4], [17, 1, 6], [19, 1, 6], [19, 1, 9]],
	[[21, 1, -14], [33, 1, -14], [33, 1, 9]]
]

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The blue board that I soldered by hand, with its four lights and six buttons.
export class BlueBoard {
	readonly group = new Group()
	readonly lights: readonly Light[]
	readonly pushButtons: readonly PushButton[]

	constructor() {
		const face = createVoxelMesh(createFace(), Part.whole)
		const solder = createVoxelMesh(createSolder(), Part.whole)
		face.position.y = -1
		solder.position.y = -2.2 // Sticks out a little below the board
		this.lights = colors.map((color, index) => {
			return newLight(color, createDome(lightColors[color].off), [findResistor(index) + 4, 1, 20])
		})
		this.pushButtons = buttons.map((x) => newPushButton(Part.buttons, [x, 0, 28]))
		this.group.add(face, solder, createSlab(Part.whole, [89, 1, 76], [0, -1.5, 1.5], boardColors.blueEdge))
		for (let i = 0, len = this.lights.length; i < len; i++) {
			const { bulb, lamp } = this.lights[i]
			this.group.add(bulb, lamp, ...createResistor(findResistor(i)))
		}
		for (let i = 0, len = this.pushButtons.length; i < len; i++) {
			const { group } = this.pushButtons[i]
			this.group.add(group)
		}
		this.group.add(...createWires())
	}
}

/**
 * @returns The board
 */
export function newBlueBoard() {
	return new BlueBoard()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param color - Its color when it's off
 * @returns The cubes
 */
function createDome(color: string) {
	const dome: Voxels = new Map()
	const radii = [2.4, 2.1, 2.1, 2.1, 1.6, 0.8]
	for (let i = 0, len = radii.length; i < len; i++) fillDisk(dome, i, radii[i], color)
	return dome
}

/**
 * @returns The cubes
 */
function createFace() {
	const face: Voxels = new Map()
	fillBox(face, [-44, 0, -36], [44, 0, 39], (x, _y, z) => {
		const hole = cornerHoles.find(([holeX, holeZ]) => Math.hypot(x - holeX, z - holeZ) < 1.6)
		const isLabel = x > -28 && x < -25 && z > -34 && z < -14 && z % 2 !== 0
		if (hole) return boardColors.hole
		if (isOutline(x, z)) return boardColors.outline
		if (isLabel) return boardColors.silk
		return boardColors.blue
	})

	const holes = findHoles()
	for (let i = 0, len = holes.length; i < len; i++) addVoxel(face, holes[i], boardColors.copper)
	return face
}

/**
 * @param x - How far across
 * @returns The resistor and its legs
 */
function createResistor(x: number) {
	const bands = new Map<number, string>([
		[12, boardColors.resistorBrown],
		[13, boardColors.resistorRed],
		[15, boardColors.resistorGold]
	])
	const body: Voxels = new Map()
	const legs: Voxels = new Map()
	fillBox(body, [x, 1, 11], [x + 1, 2, 15], (_x, _y, z) => bands.get(z) || boardColors.resistor)
	fillBox(legs, [x, 0, 9], [x, 1, 10], boardColors.silver)
	fillBox(legs, [x, 0, 16], [x, 1, 17], boardColors.silver)
	fillBox(legs, [x + 3, 0, 20], [x + 3, 1, 20], boardColors.silver)
	return [createVoxelMesh(body, Part.resistors), createVoxelMesh(legs, Part.resistors)]
}

/**
 * @returns The cubes
 */
function createSolder() {
	const solder: Voxels = new Map()
	const holes = findHoles()
	for (let i = 0, len = holes.length; i < len; i++) addVoxel(solder, holes[i], boardColors.silver)
	return solder
}

/**
 * @returns The wires
 */
function createWires() {
	const ground: Voxels = new Map()
	const signals: Voxels = new Map()
	for (let i = 0, len = buttons.length; i < len; i++) {
		const x = buttons[i]
		const color = i % 2 ? boardColors.wireLight : boardColors.wire
		const back = i - 12
		const front = i + 34
		const left = -30 - i
		const end = x + 2
		addLine(signals, [[-22, 1, back], [left, 1, back], [left, 1, front], [end, 1, front], [end, 1, 33]], color)
	}
	for (let i = 0, len = lightWires.length; i < len; i++) addLine(signals, lightWires[i], boardColors.wire)
	addLine(ground, [[21, 1, -22], [43, 1, -22], [43, 1, 22], [40, 1, 22]], boardColors.black)
	return [createVoxelMesh(signals, Part.wires), createVoxelMesh(ground, Part.wires)]
}

/**
 * @param voxels - Where to add the cubes
 * @param y - How far up
 * @param radius - The size of the circle
 * @param color - The color
 */
function fillDisk(voxels: Voxels, y: number, radius: number, color: string) {
	const spots = listSpots([-2, y, -2], [2, y, 2]).filter(([x, , z]) => Math.hypot(x, z) <= radius)
	for (let i = 0, len = spots.length; i < len; i++) addVoxel(voxels, spots[i], color)
}

/**
 * @returns The place of each hole
 */
function findHoles() {
	const areas = [...blocks.map((left) => [left, 9, 5, 14] as const), ...sideHoles]
	return areas
		.map(([left, back, columns, rows]) => {
			const spots = listSpots([0, 0, 0], [columns - 1, 0, rows - 1])
			return spots.map(([column, , row]): Spot => [left + column * 2, 0, back + row * 2])
		})
		.flat()
}

/**
 * @param light - Which light it is, from left to right
 * @returns How far across the resistor next to it is
 */
function findResistor(light: number) {
	return Number(blocks[light + 2]) + 3
}

/**
 * @param x - How far across
 * @param z - How far forward
 * @returns Whether it's on an outline
 */
function isOutline(x: number, z: number) {
	const _isEdge = (left: number, right: number, back: number, front: number) => {
		const isInside = x >= left && x <= right && z >= back && z <= front
		return isInside && (x === left || x === right || z === back || z === front)
	}
	const block = blocks.find((left) => _isEdge(left - 1, left + 9, 8, 36))
	return block !== undefined || _isEdge(-21, 15, -1, 5)
}
