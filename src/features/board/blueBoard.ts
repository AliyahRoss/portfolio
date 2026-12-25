// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Color, Group, PointLight, type InstancedMesh, type MeshLambertMaterial } from "three"
import { boardColors, lightColors } from "./boardColors"
import { createPushButton } from "./pushButton"
import { addLine, addVoxel, createSlab, createVoxelMesh, fillBox, type Spot, type Voxels } from "./voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The left side of each of the six blocks of holes. */
const blocks = [-41, -27, -13, 2, 16, 30] as const

/** The left side of each button. */
const buttons = [-7, 6, 14, 21, 29, 36] as const

const cornerHoles = [[-40, -32], [-40, 2], [38, -32], [41, 2]] as const

/** Where the red wires go: from under the red board to the resistor of each light. */
const lightWires: readonly (readonly Spot[])[] = [
	[[-10, 1, -4], [-10, 1, 9]],
	[[5, 1, -4], [5, 1, 9]],
	[[17, 1, -4], [17, 1, 6], [19, 1, 6], [19, 1, 9]],
	[[21, 1, -14], [33, 1, -14], [33, 1, 9]]
]

/** The other blocks of holes: the left side, the back, and how many columns and rows. */
const sideHoles = [[-20, 0, 18, 3], [-33, -33, 3, 10], [25, -33, 3, 10]] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Light = {
	glow: Color
	lamp: PointLight
	material: MeshLambertMaterial
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the blue board I wired by hand, with its four lights and six buttons.
 *
 * @returns The board, its buttons and its lights
 */
export function createBlueBoard() {
	const group = new Group()
	const face = createVoxelMesh(createFace(), "whole")
	const solder = createVoxelMesh(createSolder(), "whole")
	face.position.y = -1
	// Sticks out a little below the board
	solder.position.y = -2.2
	group.add(face, solder, createSlab("whole", [89, 1, 76], [0, -1.5, 1.5], boardColors.blueEdge))

	const lights = lightColors.map(({ glow, off }, index) => {
		const x = Number(blocks[index + 2]) + 3
		const { bulb, light } = createLight(x + 4, off, glow)
		group.add(bulb, light.lamp, ...createResistor(x))
		return light
	})
	const pushButtons = buttons.map((x) => createPushButton("buttons", [x, 0, 28]))
	for (const button of pushButtons) group.add(button.group)
	group.add(...createWires())
	return { group, lights, pushButtons }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the top of the board: blue, with copper holes and light blue outlines.
 *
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

	for (const spot of findHoles()) addVoxel(face, spot, boardColors.copper)
	return face
}

/**
 * Creates one light.
 *
 * @param x - How far across
 * @param off - Its color when it's off
 * @param glow - The light it gives
 * @returns The bulb, and what's needed to switch it
 */
function createLight(x: number, off: string, glow: string) {
	const dome: Voxels = new Map()
	for (const [y, radius] of [2.4, 2.1, 2.1, 2.1, 1.6, 0.8].entries())
		fillDisk(dome, y, radius, off)
	const bulb: InstancedMesh<InstancedMesh["geometry"], MeshLambertMaterial> = createVoxelMesh(dome, "leds")
	const lamp = new PointLight(glow, 0, 26, 1.6)
	bulb.position.set(x, 1, 20)
	lamp.position.set(x, 8, 20)
	return { bulb, light: { glow: new Color(glow), lamp, material: bulb.material } }
}

/**
 * Creates the resistor next to a light, with its colored bands and metal legs.
 *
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
	return [createVoxelMesh(body, "resistors"), createVoxelMesh(legs, "resistors")]
}

/**
 * Creates the solder on the back of the board, one drop for each hole.
 *
 * @returns The cubes
 */
function createSolder() {
	const solder: Voxels = new Map()
	for (const spot of findHoles()) addVoxel(solder, spot, boardColors.silver)
	return solder
}

/**
 * Creates the wires: one for each button and light, and a black one for ground.
 *
 * @returns The wires
 */
function createWires() {
	const ground: Voxels = new Map()
	const signals: Voxels = new Map()
	for (const [index, x] of buttons.entries()) {
		const color = index % 2 ? boardColors.wireLight : boardColors.wire
		const back = index - 12
		const front = index + 34
		const left = -30 - index
		const end = x + 2
		addLine(signals, [[-22, 1, back], [left, 1, back], [left, 1, front], [end, 1, front], [end, 1, 33]], color)
	}
	for (const corners of lightWires) addLine(signals, corners, boardColors.wire)
	addLine(ground, [[21, 1, -22], [43, 1, -22], [43, 1, 22], [40, 1, 22]], boardColors.black)
	return [createVoxelMesh(signals, "wires"), createVoxelMesh(ground, "wires")]
}

/**
 * Fills a flat circle with cubes.
 *
 * @param voxels - Where to add the cubes
 * @param y - How far up
 * @param radius - The size of the circle
 * @param color - The color
 */
function fillDisk(voxels: Voxels, y: number, radius: number, color: string) {
	for (let x = -2; x <= 2; x++)
		for (let z = -2; z <= 2; z++)
			if (Math.hypot(x, z) <= radius) addVoxel(voxels, [x, y, z], color)
}

/**
 * Lists every hole in the board, block by block.
 *
 * @returns The place of each hole
 */
function findHoles() {
	const holes: Spot[] = []
	const areas = [...blocks.map((left) => [left, 9, 5, 14] as const), ...sideHoles]
	for (const [left, back, columns, rows] of areas)
		for (let column = 0; column < columns; column++)
			for (let row = 0; row < rows; row++) holes.push([left + column * 2, 0, back + row * 2])
	return holes
}

/**
 * Checks whether a place is on one of the outlines around the holes.
 *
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
