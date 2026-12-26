// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshStandardMaterial } from "three"
import { listSpots, scatter, type Spot, type Voxels } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const around = listSpots([-1, -1, -1], [1, 1, 1]) // The cubes around a cube, and the cube itself.

const cube = new BoxGeometry(1, 1, 1)

// How light the cubes are. Each neighbor after the first few makes a cube a little darker.
const shade = { brightest: 1.06, difference: 0.1, freeNeighbors: 11, lowest: 0.95, perNeighbor: 0.022 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Cubes as one mesh. Cubes in corners are a little darker, which makes the shape easier to see.
export class CatMesh {
	readonly mesh: InstancedMesh
	// The color and the number of each cube, by its place.
	private readonly places = new Map<string, { color: string, index: number }>()

	constructor(voxels: Voxels) {
		const visible = [...voxels.values()]
			.map(({ color, spot }) => ({ color, neighbors: countNeighbors(voxels, spot), spot }))
			.filter(({ neighbors }) => neighbors < around.length)
		const matrix = new Matrix4()
		this.mesh = new InstancedMesh(cube, new MeshStandardMaterial({ roughness: 0.9 }), visible.length)
		for (let i = 0, len = visible.length; i < len; i++) {
			const { color, neighbors, spot } = visible[i]
			const [x, y, z] = spot
			this.mesh.setMatrixAt(i, matrix.makeTranslation(x, y + 0.5, z))
			this.mesh.setColorAt(i, new Color(color).multiplyScalar(findShade(neighbors, spot)))
			this.places.set(spot.join(), { color, index: i })
		}
		this.mesh.castShadow = true
		this.mesh.frustumCulled = false
		this.mesh.receiveShadow = true
	}

	/**
	 * @param keys - The places of some cubes
	 * @param color - Their new color, or null for the one they started with
	 */
	paint(keys: readonly string[], color: string | null) {
		for (let i = 0, len = keys.length; i < len; i++) {
			const key = keys[i]
			const place = this.places.get(key)
			if (place) this.mesh.setColorAt(place.index, new Color(color || place.color))
		}
		if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
	}
}

/**
 * @param voxels - The cubes
 * @returns The mesh. Cubes that nobody can see are left out.
 */
export function newCatMesh(voxels: Voxels) {
	return new CatMesh(voxels)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param voxels - All the cubes
 * @param spot - The place of a cube
 * @returns How many cubes are around it, with the cube itself
 */
function countNeighbors(voxels: Voxels, [x, y, z]: Spot) {
	return around.filter(([across, up, forward]) => voxels.has([x + across, y + up, z + forward].join())).length
}

/**
 * @param neighbors - How many cubes are around a cube
 * @param spot - Its place
 * @returns How light it is. 1 is its own color.
 */
function findShade(neighbors: number, [x, y, z]: Spot) {
	const light = shade.brightest - Math.max(0, neighbors - shade.freeNeighbors) * shade.perNeighbor
	return light * (shade.lowest + scatter(z, y, x) * shade.difference)
}
