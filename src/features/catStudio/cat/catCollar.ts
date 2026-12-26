// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group } from "three"
import { degree, type Pose } from "@/features/catStudio/motions/catPoses"
import { CatName } from "@/shared/cats/catName"
import { addVoxel, fillBox, type Spot, type Voxels } from "@/shared/models/voxels"
import { extraColors } from "./catLooks"
import { newCatMesh } from "./catMesh"
import { addBlob, choose } from "./catShapes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const drop = -7.4 // How far below the neck a collar hangs.
const strapRadius = 6.6
// Where each collar goes. Muffin doesn't wear one.
const wear: ReadonlyMap<CatName, CollarPlaces> = new Map([
	[CatName.kaneki, { seated: [0, 15.5, 9.6], sitting: 7.4, standing: 3.2 }],
	[CatName.lady, { seated: [0, 10, 10.4], sitting: 8.6, standing: 3 }]
])

const petals = [0, 1, 2, 3, 4]
const scale = 0.78

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

export class Collar {
	readonly group = new Group()
	private readonly bell: Group | null // The part that swings, if there is one.
	private readonly places: CollarPlaces

	constructor(name: CatName, places: CollarPlaces) {
		const isBow = name === CatName.kaneki
		const voxels: Voxels = new Map()
		addStrap(voxels, choose(isBow, extraColors.bowStrap, extraColors.flowerStrap))
		if (isBow) addBow(voxels)
		else addFlower(voxels)
		this.bell = isBow ? createBell() : null
		this.places = places
		if (this.bell) this.group.add(this.bell)
		this.group.add(newCatMesh(voxels).mesh)
		this.group.scale.setScalar(scale)
	}

	/**
	 * Moves the collar of a jointed cat forward when its back is upright, and swings the bell.
	 *
	 * @param pose - The cat's pose
	 */
	bend(pose: Pose) {
		const { sitting, standing } = this.places
		const upright = Math.min(1.1, Math.max(0, -(pose.pitch + pose.chest) / 48))
		this.group.position.set(0, drop, standing + (sitting - standing) * upright)
		if (this.bell) this.bell.rotation.set(pose.bounce * degree, 0, pose.bounceSide * 1.6 * degree)
	}

	sit() {
		this.group.position.set(...this.places.seated)
	}
}

/**
 * @param name - The cat
 * @returns Its collar, or null for a cat without one
 */
export function newCollar(name: CatName) {
	const places = wear.get(name)
	if (!places) return null
	return new Collar(name, places)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type CollarPlaces = {
	seated: Spot // Its place on the solid sitting cat.
	sitting: number // How far in front of the neck it hangs, when the cat's back is upright.
	standing: number // The same, when the cat stands.
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param voxels - The collar
 */
function addBow(voxels: Voxels) {
	const _addLoop = (side: number) => {
		const columns = [1, 2, 3, 4, 5]
		for (let i = 0, len = columns.length; i < len; i++) {
			const x = columns[i]
			const height = Math.min(3, Math.floor(x / 2) + 1)
			fillBox(voxels, [side * x, -height, 1], [side * x, height, 2], (_x, y) => {
				return choose(Math.abs(y) === height || x === 2, extraColors.bowEdge, extraColors.bow)
			})
		}
	}

	_addLoop(-1)
	_addLoop(1)
	fillBox(voxels, [0, -1, 1], [0, 1, 3], extraColors.bowKnot)
}

/**
 * @param voxels - The collar
 */
function addFlower(voxels: Voxels) {
	for (let i = 0, len = petals.length; i < len; i++) {
		const petal = petals[i]
		const turn = (petal / petals.length + 0.25) * Math.PI * 2
		addBlob(voxels, [Math.cos(turn) * 2.5, Math.sin(turn) * 2.5, 1], [1.7, 1.7, 0.9], (x, y) => {
			return choose(Math.hypot(x, y) < 2, extraColors.flowerInside, extraColors.flower)
		}, 2)
	}
	addBlob(voxels, [0, 0, 2], [1.3, 1.3, 0.9], () => extraColors.flowerMiddle, 2)
}

/**
 * @param voxels - The collar
 * @param color - Its color
 */
function addStrap(voxels: Voxels, color: string) {
	for (let degrees = -100; degrees <= 100; degrees += 4) {
		const angle = degrees * degree
		const x = Math.round(strapRadius * Math.sin(angle))
		const z = Math.round(strapRadius * Math.cos(angle) - strapRadius)
		addVoxel(voxels, [x, 0, z], color)
	}
}

/**
 * @returns The golden bell under the bow, which turns around the place it hangs from
 */
function createBell() {
	const bell = new Group()
	const voxels: Voxels = new Map()
	addBlob(voxels, [0, -2, 0], [1.8, 1.8, 1.8], (x, y) => {
		return choose(y === -3 && x === 0, extraColors.bellHole, extraColors.bell)
	}, 2.4)
	bell.add(newCatMesh(voxels).mesh)
	bell.position.set(0, -1, 3)
	return bell
}
