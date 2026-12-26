// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, PointLight } from "three"
import {
	addVoxel,
	createLamp,
	createSlab,
	createVoxelMesh,
	fillBox,
	scatter,
	type Voxels
} from "@/shared/models/voxels"
import { LightColor, boardColors, lightColors } from "./boardColors"
import { Part } from "./boardParts"
import { newLight, type Light } from "./light"
import { newPushButton } from "./pushButton"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The tiny parts that are scattered over the board.
const smallParts = [
	[9, -4],
	[11, -2],
	[10, 1],
	[-5, 12],
	[-2, 12],
	[1, -14],
	[12, -10],
	[-4, -21],
	[-1, -23],
	[-12, -14]
] as const

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The red board with the processor, a TI LaunchPad. It stands on the blue board.
export class RedBoard {
	readonly blueLight: Light
	readonly group = new Group()
	readonly resetSwitch = newPushButton(Part.switches, [13, 1, -16])

	constructor() {
		const bulb: Voxels = new Map()
		fillBox(bulb, [0, 0, 0], [1, 1, 1], lightColors[LightColor.blue].off)
		this.blueLight = newLight(LightColor.blue, bulb, [6, 1, 15])
		this.group.add(
			createVoxelMesh(createFace(), Part.launchpad),
			createSlab(Part.launchpad, [43, 1, 51], [0, -0.5, 0], boardColors.redEdge),
			createVoxelMesh(createPins(), Part.pins),
			createVoxelMesh(createSmallParts(), Part.launchpad),
			createVoxelMesh(createPorts(), Part.usb),
			this.blueLight.bulb,
			this.blueLight.lamp,
			...createChips(),
			...createPowerLight(),
			this.resetSwitch.group,
			newPushButton(Part.switches, [-14, 1, 17]).group, // My program doesn't use these two
			newPushButton(Part.switches, [11, 1, 17]).group
		)
		this.group.position.set(-1, 8, -29)
	}
}

/**
 * @returns The board
 */
export function newRedBoard() {
	return new RedBoard()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param part - The part of the board it is
 * @param half - Half of its width
 * @returns The chip
 */
function createChip(part: Part, half: number) {
	const chip: Voxels = new Map()
	fillBox(chip, [-half, 1, -half], [half, 3, half], boardColors.chip)
	addVoxel(chip, [2 - half, 3, 2 - half], boardColors.chipMark)
	const side = half + 1
	for (let leg = 1 - half; leg < half; leg += 2) {
		addVoxel(chip, [leg, 1, -side], boardColors.silver)
		addVoxel(chip, [-side, 1, leg], boardColors.silver)
		addVoxel(chip, [leg, 1, side], boardColors.silver)
		addVoxel(chip, [side, 1, leg], boardColors.silver)
	}
	return createVoxelMesh(chip, part)
}

/**
 * @returns The debug chip, and the processor that sits at an angle
 */
function createChips() {
	const debug = createChip(Part.debug, 4)
	const processor = createChip(Part.processor, 6)
	debug.position.set(5, 0, -18)
	processor.position.set(0, 0, 4)
	processor.rotation.y = Math.PI / 4
	return [debug, processor]
}

/**
 * @returns The cubes
 */
function createFace() {
	const face: Voxels = new Map()
	fillBox(face, [-21, 0, -25], [21, 0, 25], (x, _y, z) => {
		const across = Math.abs(x)
		const isArrow = z > 16 && z < 23 && x > -7 && x < 1 && Math.abs(x + 3 + z - 19) < 2
		const isLabel = across > 11 && across < 15 && z > -7 && z < 13 && z % 2 === 0
		const isLongText = z === 14 && x > -8 && x < 10 && scatter(x, 1, z) < 0.8
		const isShortText = (z === 19 || z === 21) && x > 1 && x < 10 && scatter(x, 2, z) < 0.75
		const isStripe = z % 3 === 0 && z > -6 && z < 14 && across < 11
		if (z === -11 && x > -13) return boardColors.redLine
		if (isLabel) return boardColors.redLight
		if (isLongText || isShortText) return boardColors.lettering
		if (isArrow) return boardColors.arrow
		if (isStripe) return boardColors.redShade
		return boardColors.red
	})

	const rings: [x: number, z: number][] = [[-18, -17], [-16, -17], [-14, -17], [-2, -3], [4, -2]]
	for (let x = -1; x <= 11; x += 2) rings.push([x, -9])
	const rows = [17, 19, 21]
	for (let i = 0, len = rows.length; i < len; i++) {
		const z = rows[i]
		rings.push([-20, z], [20, z])
	}
	for (let i = 0, len = rings.length; i < len; i++) {
		const [x, z] = rings[i]
		addVoxel(face, [x, 0, z], boardColors.ring)
	}
	return face
}

/**
 * @returns The cubes
 */
function createPins() {
	const pins: Voxels = new Map()
	fillBox(pins, [-19, -8, -7], [-16, -2, 12], boardColors.plastic)
	fillBox(pins, [16, -8, -7], [19, -2, 12], boardColors.plastic)
	const _addRow = (x: number) => {
		for (let z = -6; z <= 12; z += 2) {
			addVoxel(pins, [x, 1, z], boardColors.plastic)
			fillBox(pins, [x, 2, z], [x, 4, z], boardColors.copper)
		}
	}

	const columns = [-19, -17, 17, 19]
	for (let i = 0, len = columns.length; i < len; i++) _addRow(columns[i])
	return pins
}

/**
 * @returns The cubes
 */
function createPorts() {
	const ports: Voxels = new Map()
	fillBox(ports, [-11, 1, -27], [-6, 3, -23], boardColors.silver)
	fillBox(ports, [-10, 2, -27], [-7, 2, -27], boardColors.black)
	fillBox(ports, [-23, 1, -14], [-19, 3, -9], boardColors.silver)
	fillBox(ports, [-23, 2, -13], [-23, 2, -10], boardColors.black)
	return ports
}

/**
 * @returns The small light that shows the power is on, and its glow
 */
function createPowerLight() {
	const glow = new PointLight(boardColors.powerLight, 10, 14, 1.6)
	glow.position.set(-4, 5, -18)
	return [createLamp(Part.usb, [2, 1.4, 1.4], [-4, 1.6, -18], boardColors.powerLight), glow]
}

/**
 * @returns The cubes
 */
function createSmallParts() {
	const parts: Voxels = new Map()
	fillBox(parts, [-20, 1, -24], [-13, 2, -22], boardColors.silver)
	fillBox(parts, [-17, 3, -23], [-15, 3, -23], boardColors.black)
	const columns = [-19, -17, -15]
	for (let i = 0, len = columns.length; i < len; i++) {
		const x = columns[i]
		fillBox(parts, [x, 1, -21], [x, 1, -20], boardColors.silver)
	}
	fillBox(parts, [-8, 1, -15], [-6, 5, -13], boardColors.plastic)
	fillBox(parts, [-12, 1, -5], [-6, 2, -4], boardColors.silver)
	fillBox(parts, [-9, 1, -2], [-5, 2, 0], boardColors.chip)
	fillBox(parts, [13, 1, -21], [15, 2, -18], boardColors.chip)
	for (let i = 0, len = smallParts.length; i < len; i++) {
		const [x, z] = smallParts[i]
		addVoxel(parts, [x, 1, z], boardColors.partLight)
		addVoxel(parts, [x + 1, 1, z], boardColors.partDark)
	}
	return parts
}
