// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import {
	BoxGeometry,
	CatmullRomCurve3,
	Color,
	InstancedMesh,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	Vector3
} from "three"
import { addVoxel, scatter, type Paint, type Spot, type Voxels } from "@/shared/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const cube = new BoxGeometry(1, 1, 1)

/** The cubes around a cube, and the cube itself. */
const around = 27

const beside: readonly Spot[] = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]

/** How many pieces a tail is made of. They overlap, so it looks like one. */
const tailPieces = 60

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** A mesh made of cubes, and where to find each one to give it another color. */
export type CatMesh = {
	mesh: InstancedMesh
	places: Map<string, { color: string, index: number }>
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Adds a round shape.
 *
 * @param voxels - Where to add the cubes
 * @param center - The middle
 * @param radius - How far it reaches across, up and forward
 * @param paint - Picks the color of each cube
 * @param power - 2 makes a ball. Higher numbers make it more like a box.
 */
export function addBlob(voxels: Voxels, center: Spot, radius: Spot, paint: Paint, power: number) {
	const [middleX, middleY, middleZ] = center
	const [across, up, forward] = radius
	for (let x = Math.floor(middleX - across); x <= middleX + across; x++)
		for (let y = Math.floor(middleY - up); y <= middleY + up; y++)
			for (let z = Math.floor(middleZ - forward); z <= middleZ + forward; z++) {
				const distance = Math.abs((x - middleX) / across) ** power
					+ Math.abs((y - middleY) / up) ** power
					+ Math.abs((z - middleZ) / forward) ** power
				if (distance <= 1) addVoxel(voxels, [x, y, z], paint(x, y, z))
			}
}

/**
 * Makes the edge of a shape look fluffy, with loose cubes around it.
 *
 * @param voxels - The shape
 * @param chance - How many cubes get company, from 0 to 1
 */
export function addFluff(voxels: Voxels, chance: number) {
	for (const { color, spot: [x, y, z] } of [...voxels.values()]) {
		if (y < 2 || scatter(x, y, z) > chance) continue
		for (const [across, up, forward] of beside) {
			const spot: Spot = [x + across, y + up, z + forward]
			if (!voxels.has(spot.join())) addVoxel(voxels, spot, color)
		}
	}
}

/**
 * Adds a tail that bends along a few points.
 *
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
 * Picks one of two colors.
 *
 * @param isFirst - Whether it's the first one
 * @param first - The first color
 * @param second - The second color
 * @returns The color
 */
export function choose(isFirst: boolean, first: string, second: string) {
	if (isFirst) return first
	return second
}

/**
 * Turns cubes into one mesh. Cubes in corners get a little darker, which makes the shape easier to see.
 *
 * @param voxels - The cubes
 * @returns The mesh, and the place of each cube in it
 */
export function createCatMesh(voxels: Voxels): CatMesh {
	const visible = [...voxels.values()]
		.map(({ color, spot }) => ({ color, neighbors: countNeighbors(voxels, spot), spot }))
		.filter(({ neighbors }) => neighbors < around)
	const mesh = new InstancedMesh(cube, new MeshStandardMaterial({ roughness: 0.9 }), visible.length)
	const matrix = new Matrix4()
	const places: CatMesh["places"] = new Map()
	for (const [index, { color, neighbors, spot }] of visible.entries()) {
		const [x, y, z] = spot
		const shade = (1.06 - Math.max(0, neighbors - 11) * 0.022) * (0.95 + scatter(z, y, x) * 0.1)
		mesh.setMatrixAt(index, matrix.makeTranslation(x, y + 0.5, z))
		mesh.setColorAt(index, new Color(color).multiplyScalar(shade))
		places.set(spot.join(), { color, index })
	}
	mesh.castShadow = true
	mesh.frustumCulled = false
	mesh.receiveShadow = true
	return { mesh, places }
}

/**
 * Creates one solid block, for things that aren't made of cubes.
 *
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
 * Creates a block that shows its plain color, without light or shadow.
 *
 * @param size - The width, height and depth
 * @param at - The place of its center
 * @param color - The color
 * @returns The block
 */
export function createFlatBlock(size: Spot, at: Spot, color: string) {
	const block = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color }))
	block.position.set(...at)
	return block
}

/**
 * Gives the closest cube to the front another color.
 *
 * @param voxels - The cubes
 * @param x - How far across
 * @param y - How far up
 * @param color - The new color
 * @returns The key of the cube, or an empty text if there's none
 */
export function paintFront(voxels: Voxels, x: number, y: number, color: string) {
	for (let z = 14; z > -14; z--) {
		const spot: Spot = [x, y, z]
		if (!voxels.has(spot.join())) continue
		addVoxel(voxels, spot, color)
		return spot.join()
	}
	return ""
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Counts the cubes around a cube, and the cube itself.
 *
 * @param voxels - All the cubes
 * @param spot - The place of the cube
 * @returns How many there are, up to 27
 */
function countNeighbors(voxels: Voxels, [x, y, z]: Spot) {
	let count = 0
	for (const across of [-1, 0, 1])
		for (const up of [-1, 0, 1])
			for (const forward of [-1, 0, 1])
				if (voxels.has(`${x + across},${y + up},${z + forward}`)) count++
	return count
}
