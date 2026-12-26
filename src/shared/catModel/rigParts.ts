// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, Object3D } from "three"
import { CatName } from "@/shared/cats/catName"
import { fillBox, scatter, type Paint, type Spot, type Voxels } from "@/shared/models/voxels"
import { extraColors, type Build, type CatLook, type Coat } from "./catLooks"
import { newCatMesh } from "./catMesh"
import { addBlob, addFluff, choose } from "./catShapes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// Muffin's orange patches: where they are, and how far they reach.
const patches = [[7, 1, 3, 3.2], [-7, 0, -4, 3.4], [2, 5, -5, 3], [-4, 3, 5, 2.4], [5, -1, -8, 3]] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type JointedLeg = ReturnType<typeof createLeg>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param front - The cubes of the chest
 * @param back - The cubes of the hips
 * @param gap - How far they are from the middle
 * @param coat - The cat's colors
 */
export function addLongHair(front: Voxels, back: Voxels, gap: number, coat: Coat) {
	addBlob(front, [0, 1, gap + 4], [6.4, 6.6, 5], (...spot) => {
		return choose(scatter(...spot) < 0.4, coat.cream, coat.light)
	}, 2.4)
	addFluff(front, 0.3)
	addFluff(back, 0.3)
}

/**
 * @param parent - What it's attached to
 * @param voxels - Its cubes, or null for a joint with nothing on it
 * @param at - The place of the joint
 * @returns The part
 */
export function addPart(parent: Object3D, voxels: Voxels | null, at: Spot) {
	const part = new Group()
	part.position.set(...at)
	if (voxels) part.add(newCatMesh(voxels).mesh)
	parent.add(part)
	return part
}

/**
 * @param parent - What it's attached to
 * @param at - The place
 * @returns The mark, which can't be seen
 */
export function addPoint(parent: Object3D, at: Spot) {
	const point = new Object3D()
	point.position.set(...at)
	parent.add(point)
	return point
}

/**
 * @param parent - The chest or the hips
 * @param at - The place of the hip
 * @param isBack - Whether it's a back leg, which has a round thigh
 * @param look - The cat
 * @param paint - Picks the colors of the fur
 * @returns The leg
 */
export function createLeg(parent: Group, at: Spot, isBack: boolean, look: CatLook, paint: Paint) {
	const { build: { shin, thigh }, coat } = look
	const lower: Voxels = new Map()
	const upper: Voxels = new Map()
	if (isBack) addBlob(upper, [1.5, thigh / -2, 1.5], [3.2, thigh / 2 + 2.4, 4.2], paint, 2.4)
	else fillBox(upper, [0, -thigh, 0], [3, 0, 3], paint)
	fillBox(lower, [0, -shin, 0], [3, 0, 3], (x, y, z) => {
		if (y < 2 - shin) return coat.toes
		if ((y + 60) % 3 === 0) return coat.dark
		return choose(scatter(x, y, z) < 0.3, coat.light, coat.base)
	})
	fillBox(lower, [0, -shin, 4], [3, 1 - shin, 4], coat.toes)
	const hip = addPart(parent, upper, at)
	const knee = addPart(hip, lower, [0, -thigh, 0])
	// The cubes start at a corner, but the leg turns around its middle
	const meshes = [hip.children[0], knee.children[0]]
	for (let i = 0, len = meshes.length; i < len; i++) {
		const mesh = meshes[i]
		if (mesh) mesh.position.set(-1.5, 0, -1.5)
	}
	return { hip, knee, paw: addPoint(knee, [0, -shin, 0]) }
}

/**
 * @param look - The cat
 * @returns The function
 */
export function createPaint({ build: { height }, coat, name }: CatLook): Paint {
	return (x, y, z) => {
		const chance = scatter(x, y, z)
		const isBack = y > 2 + Math.abs(x) * 0.2 && z < 6
		const isPatch = Boolean(patches.find(([left, up, forward, reach]) => {
			return Math.hypot(x - left, y - up, z - forward) < reach + chance
		}))
		if (name === CatName.kaneki && y < -3) return choose(chance < 0.3, coat.light, coat.cream)
		if (name === CatName.lady && isBack) return choose(chance < 0.15, coat.base, coat.dark)
		if (name === CatName.muffin && isPatch) return extraColors.patch
		if (y > height - 2 && Math.abs(x) < 2) return coat.dark
		if (Math.sin(z * 0.92 + Math.abs(x) * 0.3 + Math.sin(y * 0.5)) > 0.5) return coat.dark
		return choose(chance < 0.3, coat.light, coat.base)
	}
}

/**
 * Creates Lady's pouch, which swings when she walks.
 *
 * @param hips - Her hips
 * @param build - Her size
 * @param coat - Her colors
 * @returns The pouch
 */
export function createPouch(hips: Group, { gap, height }: Build, coat: Coat) {
	const voxels: Voxels = new Map()
	const _paint: Paint = (x, y, z) => {
		if (Math.sin(z * 0.92) > 0.8) return coat.base
		return choose(scatter(x, y, z) < 0.55, extraColors.pouchLight, extraColors.pouch)
	}
	addBlob(voxels, [0, -1.4, 0], [7.4, 3.9, 7.4], _paint, 2.4)
	addBlob(voxels, [0, -3.6, -0.6], [5.8, 3.4, 5.8], _paint, 2.4)
	return addPart(hips, voxels, [0, height * -0.55, 4.5 - gap])
}

/**
 * @param hips - The cat's hips
 * @param look - The cat
 * @returns The joints
 */
export function createTail(hips: Group, { build, coat }: CatLook) {
	const { joints, length } = build.tail
	const tail: Group[] = []
	for (let joint = 0; joint < joints; joint++) {
		const last = tail.at(-1)
		const voxels = createTailPiece(joint, build, coat)
		const next = last
			? addPart(last, voxels, [0, 0, -length])
			: addPart(hips, voxels, [0, build.height * 0.3, 1.6 - build.gap - build.length])
		tail.push(next)
	}
	return tail
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param joint - Which piece of the tail it is, from 0 at the body
 * @param build - The cat's size
 * @param coat - Its colors
 * @returns The cubes. The tip is always dark.
 */
function createTailPiece(joint: number, { tail: { joints, length, plume, radius } }: Build, coat: Coat) {
	const share = joint / (joints - 1)
	const isDark = share > 0.8 || joint % 2 === 1
	const thickness = radius + Math.sin(share * Math.PI) * plume
	const voxels: Voxels = new Map()
	addBlob(voxels, [0, 0, -Math.round(length / 2)], [thickness, thickness, length / 2 + 1.6], (x, y, z) => {
		if (isDark) return coat.dark
		return choose(scatter(x, y + joint, z) < 0.4, coat.cream, coat.base)
	}, 2.2)
	return voxels
}
