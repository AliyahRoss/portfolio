// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Group, Vector3, type Object3D } from "three"
import { Leg, degree, listLegs, stand, type Pose } from "@/features/catStudio/motions/catPoses"
import { CatName } from "@/shared/cats/catName"
import type { Spot, Voxels } from "@/shared/models/voxels"
import type { Build, CatLook } from "./catLooks"
import { addBlob } from "./catShapes"
import {
	addLongHair,
	addPart,
	addPoint,
	createLeg,
	createPaint,
	createPouch,
	createTail,
	type JointedLeg
} from "./rigParts"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const hip = { across: 0.5, down: -0.42 } // The legs are this much of the body's size away from its middle.
const place = new Vector3() // Used over and over, so a moving cat doesn't leave thousands of them behind.

const neckPoints = [[0, -6], [0, 6], [7, 0], [-7, 0]] as const // The places around the neck that can touch the ground.
const roundChecks = 8 // How many places around the body are checked, so it never sinks into the ground.
// The search for the sitting pose: the leans it starts between, in degrees, how often it halves them, and when a paw
// counts as on the ground.
const sitSearch = { least: -80, most: -5, rounds: 14, touch: 0.05 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A cat with joints, for every pose except the solid sitting one. Each group turns around its own joint.
export class CatRig {
	readonly bib: Group // Follows the neck, but stays upright. The collar hangs here.
	readonly neck: Group
	readonly root = new Group()

	private readonly chest: Group
	private readonly hips: Group
	private readonly legs: Readonly<Record<Leg, JointedLeg>>
	private readonly pouch: Group | null // Lady's pouch.
	private readonly tail: readonly Group[] // From the body to the tip.

	private readonly build: Build
	private readonly touchPoints: Object3D[] = [] // Places that can touch the ground.

	constructor(look: CatLook) {
		const { build, coat, name } = look
		const { back, front, middle } = createBody(look)
		this.build = build
		this.root.rotation.order = "YXZ"
		addPart(this.root, middle, [0, 0, 0])
		this.chest = addPart(this.root, front, [0, 0, 0])
		this.hips = addPart(this.root, back, [0, 0, 0])
		this.legs = {
			[Leg.backLeft]: this.addLeg(look, true, 1),
			[Leg.backRight]: this.addLeg(look, true, -1),
			[Leg.frontLeft]: this.addLeg(look, false, 1),
			[Leg.frontRight]: this.addLeg(look, false, -1)
		}
		this.bib = addPart(this.chest, null, build.neck)
		this.neck = addPart(this.chest, null, build.neck)
		this.addTouchPoints()
		this.pouch = name === CatName.lady ? createPouch(this.hips, build, coat) : null
		this.tail = createTail(this.hips, look)
	}

	/**
	 * @param pose - The pose
	 * @param turned - How far it has turned around, in radians
	 * @returns How far down its lowest point was before it was moved
	 */
	bend(pose: Pose, turned: number) {
		const { chest, hips, root, touchPoints } = this
		root.position.set(0, 0, pose.forward)
		root.rotation.set(pose.pitch * degree, turned, pose.roll * degree)
		chest.rotation.set(pose.chest * degree, pose.bend * degree, 0)
		hips.rotation.set(pose.hips * degree, (pose.wiggle - pose.bend) * degree, pose.wiggle * 0.5 * degree)
		this.bendLegs(pose)
		this.bendNeck(pose)
		this.bendTail(pose)
		root.updateWorldMatrix(true, true)
		const lowest = Math.min(...touchPoints.map((point) => place.setFromMatrixPosition(point.matrixWorld).y))
		root.position.y = pose.height + pose.lift - lowest
		return lowest
	}

	/**
	 * @returns The sitting pose: the lean that puts both the hips and the front paws on the ground
	 */
	findSit() {
		let { least, most } = sitSearch
		for (let round = 0; round < sitSearch.rounds; round++) {
			const middle = (least + most) / 2
			const lowest = this.bend(sitAt(middle), 0)
			const paw = place.setFromMatrixPosition(this.legs[Leg.frontLeft].paw.matrixWorld).y
			if (paw - lowest > sitSearch.touch) least = middle
			else most = middle
		}
		return sitAt((least + most) / 2)
	}

	/**
	 * @param look - The cat
	 * @param isBack - Whether it's a back leg
	 * @param side - 1 for the left, and -1 for the right
	 * @returns The leg
	 */
	private addLeg(look: CatLook, isBack: boolean, side: number) {
		const { gap, height, shin, width } = this.build
		const forward = isBack ? -gap - 1.5 : gap + 2
		const parent = isBack ? this.hips : this.chest
		const at: Spot = [side * width * hip.across, height * hip.down, forward]
		const leg = createLeg(parent, at, isBack, look, createPaint(look))
		this.touchPoints.push(leg.paw, addPoint(leg.knee, [0, -shin, 3]))
		return leg
	}

	private addTouchPoints() {
		const { chest, hips, neck, touchPoints } = this
		const { gap, height, length, width } = this.build
		for (let check = 0; check < roundChecks; check++) {
			const angle = check / roundChecks * Math.PI * 2
			const [x, y] = [Math.cos(angle) * width, Math.sin(angle) * height]
			touchPoints.push(addPoint(chest, [x, y, gap]), addPoint(hips, [x, y, -gap]))
		}
		touchPoints.push(addPoint(hips, [0, height * -0.5, -gap - length * 0.8]))
		for (let i = 0, len = neckPoints.length; i < len; i++) {
			const [x, y] = neckPoints[i]
			touchPoints.push(addPoint(neck, [x, y, 0]))
		}
	}

	/**
	 * Bends the legs. Their angles are measured against the ground, so the lean of the body is taken off.
	 *
	 * @param pose - The pose
	 */
	private bendLegs(pose: Pose) {
		const legNames = listLegs()
		for (let i = 0, len = legNames.length; i < len; i++) {
			const leg = legNames[i]
			const { hip: joint, knee } = this.legs[leg]
			const isFront = leg === Leg.frontLeft || leg === Leg.frontRight
			const lean = isFront ? pose.chest : pose.hips
			joint.rotation.set((pose[leg] - pose.pitch - lean) * degree, 0, pose[`${leg}Out`] * degree)
			joint.scale.setScalar(1 - pose.tuck * 0.75)
			knee.rotation.x = (pose[`${leg}Shin`] - pose[leg]) * degree
		}
		this.legs[Leg.backLeft].hip.scale.y += pose.reachBack
		this.legs[Leg.frontRight].hip.scale.y += pose.reachFront
	}

	/**
	 * @param pose - The pose
	 */
	private bendNeck(pose: Pose) {
		const { bib, neck } = this
		const [x, y, z] = this.build.neck
		const chestPitch = pose.pitch + pose.chest
		neck.position.set(x, y + pose.lower, z)
		neck.rotation.set((pose.nod - chestPitch) * degree, pose.look * degree, pose.tilt * degree)
		bib.position.copy(neck.position)
		bib.rotation.set(-chestPitch * degree, pose.look * 0.4 * degree, pose.tilt * 0.5 * degree)
	}

	/**
	 * @param pose - The pose
	 */
	private bendTail(pose: Pose) {
		const { pouch, tail } = this
		const hipsPitch = pose.pitch + pose.hips
		if (pouch) {
			pouch.rotation.set((pose.bounce - hipsPitch * 0.55) * degree, 0, pose.bounceSide * degree)
			pouch.scale.y = 1 - 0.55 * Math.min(1, Math.abs(pose.roll) / 150)
		}
		for (let i = 0, len = tail.length; i < len; i++) {
			const joint = tail[i]
			const up = i ? pose.tailCurl : pose.tailUp - hipsPitch
			joint.rotation.set(up * degree, pose.tailSide * degree, 0)
		}
	}
}

/**
 * @param look - The cat
 * @returns The cat, without its head and collar
 */
export function newCatRig(look: CatLook) {
	return new CatRig(look)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param look - The cat
 * @returns The cubes of its chest, its middle and its hips
 */
function createBody(look: CatLook) {
	const { build: { gap, height, length, width }, coat, name } = look
	const paint = createPaint(look)
	const back: Voxels = new Map()
	const front: Voxels = new Map()
	const middle: Voxels = new Map()
	addBlob(middle, [0, 0, 0], [width * 0.93, height * 0.93, gap + 3], paint, 2.4)
	addBlob(front, [0, 0, gap], [width * 0.93, height * 0.96, length], paint, 2.4)
	addBlob(back, [0, 0, -gap], [width, height, length], paint, 2.4)
	if (name === CatName.kaneki) addLongHair(front, back, gap, coat)
	return { back, front, middle }
}

/**
 * @param pitch - The lean, in degrees
 * @returns The pose
 */
function sitAt(pitch: number): Pose {
	return {
		...stand,
		backLeft: -78,
		backLeftOut: 12,
		backLeftShin: -88,
		backRight: -78,
		backRightOut: -12,
		backRightShin: -88,
		chest: -6,
		forward: -3,
		frontLeft: -4,
		frontLeftShin: -2,
		frontRight: -4,
		frontRightShin: -2,
		hips: 8,
		pitch,
		tailCurl: 5.5,
		tailSide: -14,
		tailUp: -34
	}
}
