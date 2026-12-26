// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Standing on all fours. Every other pose says what's different from this one. */
export const stand: Pose = {
	backLeft: 0,
	backLeftOut: 0,
	backLeftShin: 0,
	backRight: 0,
	backRightOut: 0,
	backRightShin: 0,
	bend: 0,
	bounce: 0,
	bounceSide: 0,
	chest: 0,
	eyesShut: 0,
	forward: 0,
	frontLeft: 0,
	frontLeftOut: 0,
	frontLeftShin: 0,
	frontRight: 0,
	frontRightOut: 0,
	frontRightShin: 0,
	height: 0,
	hips: 0,
	lift: 0,
	look: 0,
	lower: 0,
	nod: 0,
	pitch: 0,
	reachBack: 0,
	reachFront: 0,
	roll: 0,
	speed: 0,
	spin: 0,
	tailCurl: 6,
	tailSide: 0,
	tailUp: 30,
	tilt: 0,
	tuck: 0,
	wiggle: 0
}

/** The four legs, and when each one takes its step while walking. */
const steps = [["backLeft", 0], ["frontLeft", 0.25], ["backRight", 0.5], ["frontRight", 0.75]] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Leg = "backLeft" | "backRight" | "frontLeft" | "frontRight"

/**
 * How a cat holds itself. Angles are in degrees. Legs and the head are measured against the ground, not the body.
 * "Shin" is the lower half of a leg, and "Out" is how far the leg goes sideways.
 */
export type Pose = Record<Leg | `${Leg}Out` | `${Leg}Shin`, number> & {
	/** Turns the front half to one side and the back half to the other. */
	bend: number
	/** How far soft things swing: the pouch and the bell. */
	bounce: number
	bounceSide: number
	/** Tips only the front half. */
	chest: number
	/** 1 closes the eyes. */
	eyesShut: number
	/** Moves the cat along the direction it looks. */
	forward: number
	/** Moves the ground under the cat, for jumps. */
	height: number
	/** Tips only the back half. */
	hips: number
	/** Raises the cat off the ground. */
	lift: number
	/** Turns the head to a side. */
	look: number
	/** Raises the head, or lowers it with a negative number. */
	lower: number
	/** Tips the head down. */
	nod: number
	pitch: number
	/** Makes one back leg or one front leg longer, to stretch it. */
	reachBack: number
	reachFront: number
	roll: number
	/** How fast the ground moves, while walking in place. */
	speed: number
	/** How fast the cat turns around. */
	spin: number
	tailCurl: number
	tailSide: number
	tailUp: number
	/** Tips the head to a side. */
	tilt: number
	/** 1 hides the legs under the body. */
	tuck: number
	/** Turns only the hips, before a jump. */
	wiggle: number
}

/** A moment, in seconds, and the pose at that time. */
export type Moment = readonly [time: number, pose: Pose]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Goes smoothly from 0 to 1 between two moments.
 *
 * @param from - When it starts
 * @param to - When it ends
 * @param time - The time now
 * @returns A number from 0 to 1
 */
export function ease(from: number, to: number, time: number) {
	const share = Math.min(1, Math.max(0, (time - from) / (to - from)))
	return share * share * (3 - 2 * share)
}

/**
 * Finds the pose at a time, between the moments of a movement.
 *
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
 * Mixes two poses.
 *
 * @param from - The first pose
 * @param to - The second pose
 * @param share - How much of the second one, from 0 to 1
 * @returns The pose in between
 */
export function mixPoses(from: Pose, to: Pose, share: number) {
	const mixed = { ...from }
	for (const part of listParts(from)) mixed[part] = from[part] + (to[part] - from[part]) * share
	return mixed
}

/**
 * Sets the front legs to one angle, and the back legs to another.
 *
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
 * Goes back and forth between -1 and 1.
 *
 * @param time - The time now, in seconds
 * @param pace - How many times per second
 * @param delay - How far ahead it starts, as a share of one time
 * @returns Where it is now
 */
export function sway(time: number, pace: number, delay: number) {
	return Math.sin((time * pace + delay) * Math.PI * 2)
}

/**
 * Moves the legs of a walking cat, one after another.
 *
 * @param time - The time now, in seconds
 * @param pace - How many steps each leg takes per second
 * @param reach - How far each leg swings
 * @param fold - How far each leg folds on its way forward
 * @returns The part of a pose with the legs
 */
export function takeSteps(time: number, pace: number, reach: number, fold: number) {
	const legs = setLegs(0, 0, 0, 0)
	for (const [leg, delay] of steps) {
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
 * Lists everything that a pose sets.
 *
 * @param pose - Any pose
 * @returns The names
 */
function listParts(pose: Pose) {
	return Object.keys(pose) as (keyof Pose)[]
}
