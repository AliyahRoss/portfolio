// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Group } from "three"
import { addVoxel, fillBox, type Spot, type Voxels } from "@/shared/voxels"
import { extraColors, type CatName } from "./catLooks"
import { addBlob, choose, createCatMesh } from "./catShapes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const petals = [0, 1, 2, 3, 4]

const scale = 0.78

/** Where each collar goes. Muffin doesn't wear one. */
const wear: Partial<Record<CatName, Pick<Collar, "seated" | "sitting" | "standing">>> = {
	Kaneki: { seated: [0, 15.5, 9.6], sitting: 7.4, standing: 3.2 },
	Lady: { seated: [0, 10, 10.4], sitting: 8.6, standing: 3 }
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Collar = {
	/** The part that swings, if there is one. */
	bell: Group | null
	group: Group
	/** Its place on the solid sitting cat. */
	seated: Spot
	/** How far in front of the neck it hangs, when the cat's back is upright. */
	sitting: number
	/** The same, when the cat stands. */
	standing: number
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a cat's collar.
 *
 * @param name - The cat
 * @returns The collar, or null for a cat without one
 */
export function createCollar(name: CatName): Collar | null {
	const places = wear[name]
	if (!places) return null
	const isBow = name === "Kaneki"
	const group = new Group()
	const voxels: Voxels = new Map()
	addStrap(voxels, choose(isBow, extraColors.bowStrap, extraColors.flowerStrap))
	if (isBow) addBow(voxels)
	else addFlower(voxels)
	const bell = isBow ? createBell() : null
	if (bell) group.add(bell)
	group.add(createCatMesh(voxels).mesh)
	group.scale.setScalar(scale)
	return { bell, group, ...places }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Adds the blue bow.
 *
 * @param voxels - The collar
 */
function addBow(voxels: Voxels) {
	for (const x of [1, 2, 3, 4, 5]) {
		const height = Math.min(3, Math.floor(x / 2) + 1)
		for (const side of [-1, 1]) fillBox(voxels, [side * x, -height, 1], [side * x, height, 2], (_, y) => {
			return choose(Math.abs(y) === height || x === 2, extraColors.bowEdge, extraColors.bow)
		})
	}
	fillBox(voxels, [0, -1, 1], [0, 1, 3], extraColors.bowKnot)
}

/**
 * Adds the pink flower.
 *
 * @param voxels - The collar
 */
function addFlower(voxels: Voxels) {
	for (const petal of petals) {
		const turn = (petal / petals.length + 0.25) * Math.PI * 2
		addBlob(voxels, [Math.cos(turn) * 2.5, Math.sin(turn) * 2.5, 1], [1.7, 1.7, 0.9], (x, y) => {
			return choose(Math.hypot(x, y) < 2, extraColors.flowerInside, extraColors.flower)
		}, 2)
	}
	addBlob(voxels, [0, 0, 2], [1.3, 1.3, 0.9], () => extraColors.flowerMiddle, 2)
}

/**
 * Adds the strap, which goes around the front of the neck.
 *
 * @param voxels - The collar
 * @param color - Its color
 */
function addStrap(voxels: Voxels, color: string) {
	for (let degrees = -100; degrees <= 100; degrees += 4) {
		const angle = degrees * Math.PI / 180
		addVoxel(voxels, [Math.round(6.6 * Math.sin(angle)), 0, Math.round(6.6 * Math.cos(angle) - 6.6)], color)
	}
}

/**
 * Creates the golden bell under the bow.
 *
 * @returns The bell, which turns around the place it hangs from
 */
function createBell() {
	const bell = new Group()
	const voxels: Voxels = new Map()
	addBlob(voxels, [0, -2, 0], [1.8, 1.8, 1.8], (x, y) => {
		return choose(y === -3 && x === 0, extraColors.bellHole, extraColors.bell)
	}, 2.4)
	bell.add(createCatMesh(voxels).mesh)
	bell.position.set(0, -1, 3)
	return bell
}
