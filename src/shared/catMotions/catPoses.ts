// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ease } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum Leg {
	backLeft = "backLeft",
	backRight = "backRight",
	frontLeft = "frontLeft",
	frontRight = "frontRight"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const degree = Math.PI / 180 // One degree in radians.
export const floorDrop = 24 // How far below the top of its seat the floor is.

// Standing on all fours. Every other pose says what's different from this one.
export const stand: Pose = {
	backLeft: 0,
	backLeftOut: 0,
	backLeftShin: 0,
	backRight: 0,
	backRightOut: 0,
	backRightShin: 0,

	frontLeft: 0,
	frontLeftOut: 0,
	frontLeftShin: 0,
	frontRight: 0,
	frontRightOut: 0,
	frontRightShin: 0,

	reachBack: 0,
	reachFront: 0,
	tuck: 0,

	bend: 0,
	chest: 0,
	hips: 0,
	pitch: 0,
	roll: 0,
	wiggle: 0,

	eyesShut: 0,
	look: 0,
	lower: 0,
	nod: 0,
	tilt: 0,

	tailCurl: 6,
	tailSide: 0,
	tailUp: 30,

	bounce: 0,
	bounceSide: 0,

	forward: 0,
	height: 0,
	lift: 0,
	speed: 0,
	spin: 0
}
// Ready to jump, or just landed.
export const crouch: Pose = { ...stand, ...setLegs(38, -42, -58, 42), nod: -12, tailCurl: 2, tailUp: 5 }
// The four legs, and when each one takes its step while walking.
const steps = [[Leg.backLeft, 0], [Leg.frontLeft, 0.25], [Leg.backRight, 0.5], [Leg.frontRight, 0.75]] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// What a motion has to know about the cat.
export type CatBody = {
	gap: number // How far the chest and the hips are from the middle.
	isSmall: boolean // Whether the cat is small enough to come closer to the edge.
	legLength: number
	sit: Pose
}

// How a cat holds itself. Angles are in degrees. Legs and the head are measured against the ground, not the body.
// "Shin" is the lower half of a leg, and "Out" is how far the leg goes sideways.
export type Pose = Record<Leg | `${Leg}Out` | `${Leg}Shin`, number> & {
	reachBack: number // Makes one back leg or one front leg longer, to stretch it.
	reachFront: number
	tuck: number // 1 hides the legs under the body.

	bend: number // Turns the front half to one side and the back half to the other.
	chest: number // Tips only the front half.
	hips: number // Tips only the back half.
	pitch: number
	roll: number
	wiggle: number // Turns only the hips, before a jump.

	eyesShut: number // 1 closes the eyes.
	look: number // Turns the head to a side.
	lower: number // Raises the head, or lowers it with a negative number.
	nod: number // Tips the head down.
	tilt: number // Tips the head to a side.

	tailCurl: number
	tailSide: number
	tailUp: number

	bounce: number // How far soft things swing: the pouch and the bell.
	bounceSide: number

	forward: number // Moves the cat along the direction it looks.
	height: number // Moves the ground under the cat, for jumps.
	lift: number // Raises the cat off the ground.
	speed: number // How fast the ground moves, while walking in place.
	spin: number // How fast the cat turns around.
}

// A moment, in seconds, and the pose at that time.
export type Moment = readonly [time: number, pose: Pose]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param moments - The movement, in order
 * @param time - The time now
 * @returns The pose
 */
export function findPose(moments: readonly Moment[], time: number): Pose {
	const past = moments.filter(([start]) => start <= time)
	const [start, from] = past.at(-1) || moments[0] || [0, stand]
	const [end, to] = moments[past.length] || [start, from]
	if (end <= start) return { ...from }
	return mixPoses(from, to, ease(start, end, time))
}

/**
 * @returns The four legs
 */
export function listLegs() {
	return Object.values(Leg)
}

/**
 * @param from - The first pose
 * @param to - The second pose
 * @param share - How much of the second one, from 0 to 1
 * @returns The pose in between
 */
export function mixPoses(from: Pose, to: Pose, share: number) {
	const mixed = { ...from }
	const parts = listParts(from)
	for (let i = 0, len = parts.length; i < len; i++) {
		const part = parts[i]
		mixed[part] = from[part] + (to[part] - from[part]) * share
	}
	return mixed
}

/**
 * @param front - The upper half of the front legs
 * @param frontShin - The lower half
 * @param back - The upper half of the back legs
 * @param backShin - The lower half
 * @returns The part of a pose with the legs
 */
export function setLegs(front: number, frontShin: number, back: number, backShin: number) {
	return {
		backLeft: back,
		backLeftShin: backShin,
		backRight: back,
		backRightShin: backShin,
		frontLeft: front,
		frontLeftShin: frontShin,
		frontRight: front,
		frontRightShin: frontShin
	}
}

/**
 * @param time - The time now, in seconds
 * @param pace - How many times per second
 * @param delay - How far ahead it starts, as a share of one time
 * @returns Where it is now
 */
export function sway(time: number, pace: number, delay: number) {
	return Math.sin((time * pace + delay) * Math.PI * 2)
}

/**
 * @param time - The time now, in seconds
 * @param pace - How many steps each leg takes per second
 * @param reach - How far each leg swings
 * @param fold - How far each leg folds on its way forward
 * @returns The part of a pose with the legs
 */
export function takeSteps(time: number, pace: number, reach: number, fold: number) {
	const legs = setLegs(0, 0, 0, 0)
	for (let i = 0, len = steps.length; i < len; i++) {
		const [leg, delay] = steps[i]
		const angle = reach * sway(time, pace, delay)
		legs[leg] = angle
		legs[`${leg}Shin`] = angle + fold * Math.max(0, -Math.cos((time * pace + delay) * Math.PI * 2))
	}
	return legs
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param pose - Any pose
 * @returns The names
 */
function listParts(pose: Pose) {
	return Object.keys(pose) as (keyof Pose)[]
}
