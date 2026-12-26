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

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const cube = new BoxGeometry(1, 1, 1)
const neighbors: readonly Spot[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Spot = readonly [x: number, y: number, z: number]

export type Paint = (...spot: Spot) => string

// Small cubes, each with a color.
export type Voxels = Map<string, { color: string, spot: Spot }>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param voxels - Where to add the cubes
 * @param corners - Every corner of the line, including both ends
 * @param color - The color
 */
export function addLine(voxels: Voxels, corners: readonly Spot[], color: string) {
	const _addSection = (from: Spot, to: Spot) => {
		const steps = Math.max(1, ...to.map((value, axis) => Math.abs(value - Number(from[axis]))))
		for (let step = 0; step <= steps; step++) {
			const [x, y, z] = from.map((value, axis) => Math.round(value + (Number(to[axis]) - value) * step / steps))
			addVoxel(voxels, [Number(x), Number(y), Number(z)], color)
		}
	}

	for (let i = 0, len = corners.length; i < len; i++) {
		const corner = corners[i]
		_addSection(corners[i - 1] || corner, corner)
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
 * @param name - What it's part of
 * @param size - The width, height and depth
 * @param at - The place of its center
 * @param color - The color
 * @returns The block
 */
export function createSlab(name: string, size: Spot, at: Spot, color: string) {
	const slab = new Mesh(new BoxGeometry(...size), new MeshLambertMaterial({ color }))
	slab.castShadow = true
	slab.name = name
	slab.position.set(...at)
	slab.receiveShadow = true
	return slab
}

/**
 * @param name - What it's part of
 * @param size - The width, height and depth
 * @param at - The place of its center
 * @param color - The color
 * @returns The block
 */
export function createLamp(name: string, size: Spot, at: Spot, color: string) {
	const lamp = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color }))
	lamp.name = name
	lamp.position.set(...at)
	return lamp
}

/**
 * Turns cubes into one mesh. Cubes with neighbors on every side can't be seen, so they're left out.
 *
 * @param voxels - The cubes
 * @param name - What they're part of
 * @returns The mesh
 */
export function createVoxelMesh(voxels: Voxels, name: string) {
	const visible = [...voxels.values()].filter(({ spot }) => !isBuried(voxels, spot))
	const mesh = new InstancedMesh(cube, new MeshLambertMaterial(), visible.length)
	const place = new Matrix4()
	for (let i = 0, len = visible.length; i < len; i++) {
		const { color, spot: [x, y, z] } = visible[i]
		// Tiny differences in color make the surface look less flat
		const shade = 0.94 + scatter(x, y, z) * 0.12
		mesh.setMatrixAt(i, place.makeTranslation(x, y + 0.5, z))
		mesh.setColorAt(i, new Color(color).multiplyScalar(shade))
	}
	mesh.castShadow = true
	mesh.name = name
	mesh.receiveShadow = true
	return mesh
}

/**
 * @param voxels - Where to add the cubes
 * @param from - One corner
 * @param to - The opposite corner
 * @param paint - The color, or a function that picks one for each cube
 */
export function fillBox(voxels: Voxels, from: Spot, to: Spot, paint: Paint | string) {
	const spots = listSpots(from, to)
	for (let i = 0, len = spots.length; i < len; i++) {
		const spot = spots[i]
		const color = typeof paint === "string" ? paint : paint(...spot)
		addVoxel(voxels, spot, color)
	}
}

/**
 * Lists every place in a box. This takes the place of three loops inside each other.
 *
 * @param from - One corner
 * @param to - The opposite corner
 * @returns The places, column by column
 */
export function listSpots(from: Spot, to: Spot): Spot[] {
	const [width, height, depth] = [to[0] - from[0] + 1, to[1] - from[1] + 1, to[2] - from[2] + 1]
	const spots: Spot[] = []
	if (width <= 0 || height <= 0 || depth <= 0) return spots
	for (let index = 0; index < width * height * depth; index++) {
		const x = Math.floor(index / (height * depth))
		const y = Math.floor(index / depth) % height
		spots.push([from[0] + x, from[1] + y, from[2] + index % depth])
	}
	return spots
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
 * @param voxels - All the cubes
 * @param spot - The place of the cube
 * @returns Whether it can't be seen
 */
function isBuried(voxels: Voxels, [x, y, z]: Spot) {
	return !neighbors.find(([across, up, forward]) => !voxels.has([x + across, y + up, z + forward].join()))
}
