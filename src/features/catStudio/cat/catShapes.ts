// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, CatmullRomCurve3, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from "three"
import { addVoxel, listSpots, scatter, type Paint, type Spot, type Voxels } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const beside: readonly Spot[] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]

const deepest = 14 // Nothing on a cat is further forward or back than this.

const tailPieces = 60 // How many pieces a tail is made of. They overlap, so it looks like one.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param voxels - Where to add the cubes
 * @param center - The middle
 * @param radius - How far it reaches across, up and forward
 * @param paint - Picks the color of each cube
 * @param power - 2 makes a ball. Higher numbers make it more like a box.
 */
export function addBlob(voxels: Voxels, center: Spot, radius: Spot, paint: Paint, power: number) {
	const [middleX, middleY, middleZ] = center
	const [across, up, forward] = radius
	const from: Spot = [Math.floor(middleX - across), Math.floor(middleY - up), Math.floor(middleZ - forward)]
	const to: Spot = [Math.floor(middleX + across), Math.floor(middleY + up), Math.floor(middleZ + forward)]
	const spots = listSpots(from, to)
	for (let i = 0, len = spots.length; i < len; i++) {
		const [x, y, z] = spots[i]
		const distance = Math.abs((x - middleX) / across) ** power
			+ Math.abs((y - middleY) / up) ** power
			+ Math.abs((z - middleZ) / forward) ** power
		if (distance <= 1) addVoxel(voxels, [x, y, z], paint(x, y, z))
	}
}

/**
 * @param voxels - The shape
 * @param chance - How many cubes get company, from 0 to 1
 */
export function addFluff(voxels: Voxels, chance: number) {
	const _addCompany = ([x, y, z]: Spot, color: string) => {
		for (let i = 0, len = beside.length; i < len; i++) {
			const [across, up, forward] = beside[i]
			const spot: Spot = [x + across, y + up, z + forward]
			if (!voxels.has(spot.join())) addVoxel(voxels, spot, color)
		}
	}

	const loose = [...voxels.values()].filter(({ spot }) => spot[1] >= 2 && scatter(...spot) <= chance)
	for (let i = 0, len = loose.length; i < len; i++) {
		const { color, spot } = loose[i]
		_addCompany(spot, color)
	}
}

/**
 * @param voxels - Where to add the cubes
 * @param points - The points, from the body to the tip
 * @param measure - How thick it is, at each share of its length
 * @param paint - Picks the color of each cube, from its share of the length and its place
 */
export function addTail(
	voxels: Voxels,
	points: readonly Spot[],
	measure: (share: number) => number,
	paint: (share: number, ...spot: Spot) => string
) {
	const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
	for (let piece = 0; piece <= tailPieces; piece++) {
		const share = piece / tailPieces
		const radius = measure(share)
		const { x, y, z } = curve.getPoint(share)
		addBlob(voxels, [x, y, z], [radius, radius, radius], (...spot) => paint(share, ...spot), 2)
	}
}

/**
 * @param isFirst - Whether it's the first color
 * @param first - The first color
 * @param second - The second color
 * @returns One of the two
 */
export function choose(isFirst: boolean, first: string, second: string) {
	if (isFirst) return first
	return second
}

/**
 * @param size - The width, height and depth
 * @param at - The place of its center
 * @param color - The color
 * @returns The block
 */
export function createBlock(size: Spot, at: Spot, color: string) {
	const block = new Mesh(new BoxGeometry(...size), new MeshStandardMaterial({ color, roughness: 0.85 }))
	block.castShadow = true
	block.position.set(...at)
	block.receiveShadow = true
	return block
}

/**
 * @param size - The width, height and depth
 * @param at - The place of its center
 * @param color - The color
 * @returns A block in its plain color, without light or shadow
 */
export function createFlatBlock(size: Spot, at: Spot, color: string) {
	const block = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color }))
	block.position.set(...at)
	return block
}

/**
 * @param voxels - The cubes
 * @param x - How far across
 * @param y - How far up
 * @param color - The new color
 * @returns The key of the cube, or an empty text if there's none
 */
export function paintFront(voxels: Voxels, x: number, y: number, color: string) {
	for (let z = deepest; z > -deepest; z--) {
		const spot: Spot = [x, y, z]
		if (!voxels.has(spot.join())) continue
		addVoxel(voxels, spot, color)
		return spot.join()
	}
	return ""
}
