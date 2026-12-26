// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Group, Object3D } from "three"
import { fillBox, scatter, type Paint, type Spot, type Voxels } from "@/shared/voxels"
import { extraColors, type Build, type CatLook, type Coat } from "./catLooks"
import type { Leg } from "./catPoses"
import { addBlob, addFluff, choose, createCatMesh } from "./catShapes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Which side each leg is on, and whether it's one of the back legs. */
const legPlaces: readonly { isBack: boolean, name: Leg, side: number }[] = [
	{ isBack: false, name: "frontLeft", side: 1 },
	{ isBack: false, name: "frontRight", side: -1 },
	{ isBack: true, name: "backLeft", side: 1 },
	{ isBack: true, name: "backRight", side: -1 }
]

/** Muffin's orange patches: where they are, and how far they reach. */
const patches = [[7, 1, 3, 3.2], [-7, 0, -4, 3.4], [2, 5, -5, 3], [-4, 3, 5, 2.4], [5, -1, -8, 3]] as const

/** How many places around the body are checked, so it never sinks into the ground. */
const roundChecks = 8

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** A cat with joints. Each group turns around its own joint. */
export type CatRig = {
	/** Follows the neck, but stays upright. The collar hangs here. */
	bib: Group
	build: Build
	chest: Group
	hips: Group
	legs: Record<Leg, JointedLeg>
	neck: Group
	/** Lady's pouch. */
	pouch: Group | null
	root: Group
	/** From the body to the tip. */
	tail: readonly Group[]
	/** Places that can touch the ground. */
	touchPoints: readonly Object3D[]
}

type JointedLeg = { hip: Group, knee: Group, paw: Object3D }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates a cat with joints, for every pose except the solid sitting one.
 *
 * @param look - The cat
 * @returns The cat, without its head and collar
 */
export function createCatRig(look: CatLook): CatRig {
	const { build, coat, name } = look
	const { gap, height, length, width } = build
	const paint = createPaint(look)
	const root = new Group()
	const touchPoints: Object3D[] = []
	root.rotation.order = "YXZ"

	const [back, front, middle]: Voxels[] = [new Map(), new Map(), new Map()]
	if (!back || !front || !middle) throw new Error("A cat needs a body.")
	addBlob(middle, [0, 0, 0], [width * 0.93, height * 0.93, gap + 3], paint, 2.4)
	addBlob(front, [0, 0, gap], [width * 0.93, height * 0.96, length], paint, 2.4)
	addBlob(back, [0, 0, -gap], [width, height, length], paint, 2.4)
	if (name === "Kaneki") addLongHair(front, back, gap, coat)
	addPart(root, middle, [0, 0, 0])
	const chest = addPart(root, front, [0, 0, 0])
	const hips = addPart(root, back, [0, 0, 0])

	const _addLeg = (index: number) => {
		const place = legPlaces[index]
		if (!place) throw new Error("A cat has four legs.")
		const forward = place.isBack ? -gap - 1.5 : gap + 2
		const parent = place.isBack ? hips : chest
		const leg = createLeg(parent, [place.side * width * 0.5, height * -0.42, forward], place.isBack, look, paint)
		touchPoints.push(leg.paw, addPoint(leg.knee, [0, -build.shin, 3]))
		return leg
	}
	const legs = { backLeft: _addLeg(2), backRight: _addLeg(3), frontLeft: _addLeg(0), frontRight: _addLeg(1) }

	for (const [parent, z] of [[chest, gap], [hips, -gap]] as const)
		for (let check = 0; check < roundChecks; check++) {
			const angle = check / roundChecks * Math.PI * 2
			touchPoints.push(addPoint(parent, [Math.cos(angle) * width, Math.sin(angle) * height, z]))
		}
	touchPoints.push(addPoint(hips, [0, height * -0.5, -gap - length * 0.8]))

	const bib = addPart(chest, null, build.neck)
	const neck = addPart(chest, null, build.neck)
	for (const [x, y] of [[0, -6], [0, 6], [7, 0], [-7, 0]] as const) touchPoints.push(addPoint(neck, [x, y, 0]))
	const pouch = name === "Lady" ? createPouch(hips, build, coat) : null
	return { bib, build, chest, hips, legs, neck, pouch, root, tail: createTail(hips, look), touchPoints }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes the chest and hips of a long-haired cat fluffy.
 *
 * @param front - The cubes of the chest
 * @param back - The cubes of the hips
 * @param gap - How far they are from the middle
 * @param coat - The cat's colors
 */
function addLongHair(front: Voxels, back: Voxels, gap: number, coat: Coat) {
	addBlob(front, [0, 1, gap + 4], [6.4, 6.6, 5], (...spot) => {
		return choose(scatter(...spot) < 0.4, coat.cream, coat.light)
	}, 2.4)
	addFluff(front, 0.3)
	addFluff(back, 0.3)
}

/**
 * Adds a part that can turn around its own joint.
 *
 * @param parent - What it's attached to
 * @param voxels - Its cubes, or null for a joint with nothing on it
 * @param at - The place of the joint
 * @returns The part
 */
function addPart(parent: Object3D, voxels: Voxels | null, at: Spot) {
	const part = new Group()
	part.position.set(...at)
	if (voxels) part.add(createCatMesh(voxels).mesh)
	parent.add(part)
	return part
}

/**
 * Marks a place that can touch the ground.
 *
 * @param parent - What it's attached to
 * @param at - The place
 * @returns The mark, which can't be seen
 */
function addPoint(parent: Object3D, at: Spot) {
	const point = new Object3D()
	point.position.set(...at)
	parent.add(point)
	return point
}

/**
 * Creates a leg that bends at the hip and the knee.
 *
 * @param parent - The chest or the hips
 * @param at - The place of the hip
 * @param isBack - Whether it's a back leg, which has a round thigh
 * @param look - The cat
 * @param paint - Picks the colors of the fur
 * @returns The leg
 */
function createLeg(parent: Group, at: Spot, isBack: boolean, look: CatLook, paint: Paint): JointedLeg {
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
	for (const mesh of [hip.children[0], knee.children[0]]) if (mesh) mesh.position.set(-1.5, 0, -1.5)
	return { hip, knee, paw: addPoint(knee, [0, -shin, 0]) }
}

/**
 * Creates the function that picks the colors of a cat's fur.
 *
 * @param look - The cat
 * @returns The function
 */
function createPaint({ build: { height }, coat, name }: CatLook): Paint {
	return (x, y, z) => {
		const chance = scatter(x, y, z)
		const isBack = y > 2 + Math.abs(x) * 0.2 && z < 6
		const isPatch = Boolean(patches.find(([left, up, forward, reach]) => {
			return Math.hypot(x - left, y - up, z - forward) < reach + chance
		}))
		if (name === "Kaneki" && y < -3) return choose(chance < 0.3, coat.light, coat.cream)
		if (name === "Lady" && isBack) return choose(chance < 0.15, coat.base, coat.dark)
		if (name === "Muffin" && isPatch) return extraColors.patch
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
function createPouch(hips: Group, { gap, height }: Build, coat: Coat) {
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
 * Creates the tail, one joint after another.
 *
 * @param hips - The cat's hips
 * @param look - The cat
 * @returns The joints
 */
function createTail(hips: Group, { build, coat }: CatLook) {
	const { joints, length, plume, radius } = build.tail
	const tail: Group[] = []
	for (let joint = 0; joint < joints; joint++) {
		const share = joint / (joints - 1)
		const thickness = radius + Math.sin(share * Math.PI) * plume
		const voxels: Voxels = new Map()
		const isDark = share > 0.8 || joint % 2 === 1
		addBlob(voxels, [0, 0, -Math.round(length / 2)], [thickness, thickness, length / 2 + 1.6], (x, y, z) => {
			if (isDark) return coat.dark
			return choose(scatter(x, y + joint, z) < 0.4, coat.cream, coat.base)
		}, 2.2)
		const last = tail.at(-1)
		const next = last
			? addPart(last, voxels, [0, 0, -length])
			: addPart(hips, voxels, [0, build.height * 0.3, 1.6 - build.gap - build.length])
		tail.push(next)
	}
	return tail
}
