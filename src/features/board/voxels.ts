// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import {
	BoxGeometry,
	Color,
	InstancedMesh,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshLambertMaterial
} from "three"
import type { boardParts } from "./boardParts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const cube = new BoxGeometry(1, 1, 1)
const neighbors: readonly Spot[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** The name of a mesh says which part of the board it belongs to. */
export type Part = keyof typeof boardParts | "buttons" | "switches"

export type Spot = readonly [x: number, y: number, z: number]

type Paint = (...spot: Spot) => string

/** Small cubes, each with a color. */
export type Voxels = Map<string, { color: string, spot: Spot }>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Adds a line of cubes that follows a list of corners, like a wire.
 *
 * @param voxels - Where to add the cubes
 * @param corners - Every corner of the line, including both ends
 * @param color - The color
 */
export function addLine(voxels: Voxels, corners: readonly Spot[], color: string) {
	for (const [index, to] of corners.entries()) {
		const from = corners[index - 1] || to
		const steps = Math.max(1, ...to.map((value, axis) => Math.abs(value - Number(from[axis]))))
		for (let step = 0; step <= steps; step++) {
			const [x, y, z] = from.map((value, axis) => Math.round(value + (Number(to[axis]) - value) * step / steps))
			addVoxel(voxels, [Number(x), Number(y), Number(z)], color)
		}
	}
}

/**
 * Adds one cube. It replaces a cube that's already there.
 *
 * @param voxels - Where to add the cube
 * @param spot - The place
 * @param color - The color
 */
export function addVoxel(voxels: Voxels, spot: Spot, color: string) {
	voxels.set(spot.join(), { color, spot })
}

/**
 * Creates one solid block, for large parts that don't need cubes.
 *
 * @param part - The part of the board it belongs to
 * @param size - The width, height and depth
 * @param at - The place of its center
 * @param color - The color
 * @returns The block
 */
export function createSlab(part: Part, size: Spot, at: Spot, color: string) {
	const slab = new Mesh(new BoxGeometry(...size), new MeshLambertMaterial({ color }))
	slab.castShadow = true
	slab.name = part
	slab.position.set(...at)
	slab.receiveShadow = true
	return slab
}

/**
 * Creates a block that always looks lit, like a small lamp.
 *
 * @param part - The part of the board it belongs to
 * @param size - The width, height and depth
 * @param at - The place of its center
 * @param color - The color
 * @returns The block
 */
export function createLamp(part: Part, size: Spot, at: Spot, color: string) {
	const lamp = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color }))
	lamp.name = part
	lamp.position.set(...at)
	return lamp
}

/**
 * Turns cubes into one mesh. Cubes with neighbors on every side can't be seen, so they're left out.
 *
 * @param voxels - The cubes
 * @param part - The part of the board they belong to
 * @returns The mesh
 */
export function createVoxelMesh(voxels: Voxels, part: Part) {
	const visible = [...voxels.values()].filter(({ spot }) => !isBuried(voxels, spot))
	const mesh = new InstancedMesh(cube, new MeshLambertMaterial(), visible.length)
	const place = new Matrix4()
	for (const [index, { color, spot: [x, y, z] }] of visible.entries()) {
		// Tiny differences in color make the surface look less flat
		const shade = 0.94 + scatter(x, y, z) * 0.12
		mesh.setMatrixAt(index, place.makeTranslation(x, y + 0.5, z))
		mesh.setColorAt(index, new Color(color).multiplyScalar(shade))
	}
	mesh.castShadow = true
	mesh.name = part
	mesh.receiveShadow = true
	return mesh
}

/**
 * Fills a box with cubes.
 *
 * @param voxels - Where to add the cubes
 * @param from - One corner
 * @param to - The opposite corner
 * @param paint - The color, or a function that picks one for each cube
 */
export function fillBox(voxels: Voxels, from: Spot, to: Spot, paint: Paint | string) {
	for (let x = from[0]; x <= to[0]; x++)
		for (let y = from[1]; y <= to[1]; y++)
			for (let z = from[2]; z <= to[2]; z++) {
				const color = typeof paint === "string" ? paint : paint(x, y, z)
				addVoxel(voxels, [x, y, z], color)
			}
}

/**
 * Gives a number that looks random but is always the same for the same place.
 *
 * @param x - How far across
 * @param y - How far up
 * @param z - How far forward
 * @returns A number from 0 up to 1
 */
export function scatter(x: number, y: number, z: number) {
	const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
	return value - Math.floor(value)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Checks whether a cube has neighbors on every side.
 *
 * @param voxels - All the cubes
 * @param spot - The place of the cube
 * @returns Whether it can't be seen
 */
function isBuried(voxels: Voxels, [x, y, z]: Spot) {
	return !neighbors.find(([across, up, forward]) => !voxels.has([x + across, y + up, z + forward].join()))
}
