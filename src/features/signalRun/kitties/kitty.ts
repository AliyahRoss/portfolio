// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from "three"
import { newCollar, type Collar } from "@/shared/catModel/catCollar"
import { newCatHead, type CatHead } from "@/shared/catModel/catHead"
import { catLooks } from "@/shared/catModel/catLooks"
import { newCatRig, type CatRig } from "@/shared/catModel/catRig"
import type { Pose } from "@/shared/catMotions/catPoses"
import { CatName } from "@/shared/cats/catName"
import type { Spot } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const sizes: Readonly<Record<CatName, number>> = {
	[CatName.kaneki]: 1.75,
	[CatName.lady]: 1.7,
	[CatName.muffin]: 1.8
}

// The open mouth: the size, the place and the color of each piece.
const mouthPieces: readonly MouthPiece[] = [
	{ at: [0, -4, 0], color: "#7a1f2c", size: [3.2, 3, 1.4] },
	{ at: [-1.1, -3, 0.1], color: "#ffffff", size: [0.7, 1.2, 1.5] },
	{ at: [1.1, -3, 0.1], color: "#ffffff", size: [0.7, 1.2, 1.5] },
	{ at: [0, -5, 0.2], color: "#f08a9a", size: [1.8, 1, 1.5] }
]
const mouthDepth = { others: 8.6, small: 7.6 } // How far in front of the middle of the head the mouth is.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// One of my kitties, in the size that she or he has in the game.
export class Kitty {
	readonly group = new Group()
	readonly name: CatName
	readonly sitting: Pose
	readonly size: number

	private readonly collar: Collar | null
	private readonly head: CatHead
	private readonly mouth: Group
	private readonly rig: CatRig

	private areEyesShut = false

	constructor(name: CatName) {
		const look = catLooks.find((item) => item.name === name) || catLooks[0]
		this.collar = newCollar(name)
		this.head = newCatHead(look)
		this.mouth = createMouth(name)
		this.name = name
		this.rig = newCatRig(look)
		this.size = sizes[name]
		this.sitting = this.rig.findSit()
		this.putTogether()
	}

	/**
	 * @param isOpen - Whether the mouth is open
	 */
	meow(isOpen: boolean) {
		this.mouth.visible = isOpen
	}

	/**
	 * @param pose - How to hold itself
	 */
	pose(pose: Pose) {
		const { collar, group, rig } = this
		if (collar) collar.bend(pose)
		// The rig looks for the lowest paw in the world, so it has to be in the middle of the world while it bends.
		rig.root.parent = null
		rig.bend(pose, 0)
		rig.root.parent = group
	}

	/**
	 * @param areShut - Whether the eyes are shut
	 */
	shutEyes(areShut: boolean) {
		if (areShut === this.areEyesShut) return
		this.areEyesShut = areShut
		this.head.shutEyes(areShut)
	}

	private putTogether() {
		const { collar, group, head, mouth, rig, size } = this
		head.group.add(mouth)
		rig.neck.add(head.group)
		if (collar) rig.bib.add(collar.group)
		group.add(rig.root)
		group.rotation.order = "YXZ"
		group.scale.setScalar(size)
	}
}

/**
 * @param name - Which one
 * @returns The kitty
 */
export function newKitty(name: CatName) {
	return new Kitty(name)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type MouthPiece = {
	at: Spot
	color: string
	size: Spot
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param name - The kitty
 * @returns Its open mouth, which doesn't show yet
 */
function createMouth(name: CatName) {
	const group = new Group()
	for (let i = 0, len = mouthPieces.length; i < len; i++) {
		const { at, color, size } = mouthPieces[i]
		const piece = new Mesh(new BoxGeometry(...size), new MeshStandardMaterial({ color }))
		piece.position.set(...at)
		group.add(piece)
	}
	group.position.z = name === CatName.muffin ? mouthDepth.small : mouthDepth.others
	group.visible = false
	return group
}
