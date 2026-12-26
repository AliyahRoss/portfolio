// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Vector3 } from "three"
import type { Collar } from "./catCollar"
import { stand, type Leg, type Pose } from "./catPoses"
import type { CatRig } from "./catRig"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How far below the neck a collar hangs. */
const collarDrop = -7.4

const degree = Math.PI / 180
const legs: readonly Leg[] = ["backLeft", "backRight", "frontLeft", "frontRight"]
const place = new Vector3()

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Puts a jointed cat in a pose, with its lowest point on the ground.
 *
 * @param rig - The cat
 * @param pose - The pose
 * @param turned - How far it has turned around, in radians
 * @returns How far down its lowest point was before it was moved
 */
export function bendCat(rig: CatRig, pose: Pose, turned: number) {
	const { bib, build, chest, hips, neck, pouch, root, tail, touchPoints } = rig
	const chestPitch = pose.pitch + pose.chest
	const hipsPitch = pose.pitch + pose.hips
	root.position.set(0, 0, pose.forward)
	root.rotation.set(pose.pitch * degree, turned, pose.roll * degree)
	chest.rotation.set(pose.chest * degree, pose.bend * degree, 0)
	hips.rotation.set(pose.hips * degree, (pose.wiggle - pose.bend) * degree, pose.wiggle * 0.5 * degree)
	bendLegs(rig, pose)
	neck.position.set(build.neck[0], build.neck[1] + pose.lower, build.neck[2])
	neck.rotation.set((pose.nod - chestPitch) * degree, pose.look * degree, pose.tilt * degree)
	bib.position.copy(neck.position)
	bib.rotation.set(-chestPitch * degree, pose.look * 0.4 * degree, pose.tilt * 0.5 * degree)
	if (pouch) {
		pouch.rotation.set((pose.bounce - hipsPitch * 0.55) * degree, 0, pose.bounceSide * degree)
		pouch.scale.y = 1 - 0.55 * Math.min(1, Math.abs(pose.roll) / 150)
	}
	for (const [index, joint] of tail.entries()) {
		const up = index ? pose.tailCurl : pose.tailUp - hipsPitch
		joint.rotation.set(up * degree, pose.tailSide * degree, 0)
	}
	root.updateWorldMatrix(true, true)
	const lowest = Math.min(...touchPoints.map((point) => place.setFromMatrixPosition(point.matrixWorld).y))
	root.position.y = pose.height + pose.lift - lowest
	return lowest
}

/**
 * Moves the collar of a jointed cat forward when its back is upright, and swings the bell.
 *
 * @param collar - The collar
 * @param pose - The cat's pose
 */
export function bendCollar({ bell, group, sitting, standing }: Collar, pose: Pose) {
	const upright = Math.min(1.1, Math.max(0, -(pose.pitch + pose.chest) / 48))
	group.position.set(0, collarDrop, standing + (sitting - standing) * upright)
	if (bell) bell.rotation.set(pose.bounce * degree, 0, pose.bounceSide * 1.6 * degree)
}

/**
 * Finds the sitting pose of a jointed cat: the lean that puts both its hips and its front paws on the ground.
 *
 * @param rig - The cat
 * @returns The pose
 */
export function findSit(rig: CatRig) {
	let [least, most] = [-80, -5]
	for (let round = 0; round < 14; round++) {
		const middle = (least + most) / 2
		const lowest = bendCat(rig, sitAt(middle), 0)
		const paw = place.setFromMatrixPosition(rig.legs.frontLeft.paw.matrixWorld).y
		if (paw - lowest > 0.05) least = middle
		else most = middle
	}
	return sitAt((least + most) / 2)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Bends the legs. Their angles are measured against the ground, so the lean of the body is taken off.
 *
 * @param rig - The cat
 * @param pose - The pose
 */
function bendLegs(rig: CatRig, pose: Pose) {
	for (const leg of legs) {
		const { hip, knee } = rig.legs[leg]
		const lean = leg.startsWith("front") ? pose.chest : pose.hips
		hip.rotation.set((pose[leg] - pose.pitch - lean) * degree, 0, pose[`${leg}Out`] * degree)
		hip.scale.setScalar(1 - pose.tuck * 0.75)
		knee.rotation.x = (pose[`${leg}Shin`] - pose[leg]) * degree
	}
	rig.legs.backLeft.hip.scale.y += pose.reachBack
	rig.legs.frontRight.hip.scale.y += pose.reachFront
}

/**
 * Makes a sitting pose with a certain lean.
 *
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
