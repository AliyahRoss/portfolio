// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ease } from "@/shared/helpers/numbers"
import { crouch, findPose, floorDrop, listLegs, setLegs, stand, sway, takeSteps, type CatBody, type Pose } from "./catPoses"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The poses of a hunt, in order: low in the grass, ready to jump, in the air, and back on the ground.
const low: Pose = { ...stand, ...setLegs(46, -52, -66, 50), lower: -2, nod: -4, tailCurl: 1.5, tailUp: 4 }
const ready: Pose = { ...stand, ...setLegs(60, -66, -46, 40), lower: -2, nod: -8, pitch: 9, tailCurl: 3, tailUp: 16 }
const leap: Pose = { ...stand, ...setLegs(-78, -66, 64, 54), nod: -4, pitch: -24, tailUp: -4 }
const reach: Pose = { ...stand, ...setLegs(-70, -56, 30, 74), nod: 10, pitch: 8, tailUp: 24 }
const land: Pose = { ...stand, ...setLegs(-46, -62, -56, 30), nod: 18, pitch: 12, tailUp: 40 }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
export function hunt(time: number, { sit }: CatBody): Pose {
	const pose = findHuntPose(time, sit)
	const wiggle = ease(3.15, 3.7, time) - ease(4.44, 4.52, time)
	const jump = Math.min(1, Math.max(0, (time - 4.52) / 0.5))
	pose.wiggle = sway(time, 3.4, 0) * 21 * wiggle
	pose.bounceSide = pose.wiggle * -1.3
	pose.backLeft += sway(time, 3.4, 0) * 9 * wiggle
	pose.backRight -= sway(time, 3.4, 0) * 9 * wiggle
	if (time < 4.5) pose.tailSide = sway(time, 1.3, 0) * 5
	pose.forward += -34 + 20 * ease(0, 2.4, time) + 30 * jump
	pose.height = 10 * Math.sin(Math.PI * jump) - floorDrop
	return pose
}

/**
 * Moves the moth that a cat hunts. It flies away just in time.
 *
 * @param time - The time since the motion started, in seconds
 * @returns Where it is, and which way it flies
 */
export function moveMoth(time: number) {
	const escape = ease(4.8, 5.6, time)
	const turn = time * 2.4
	return {
		turn,
		x: 1 + Math.sin(turn) * (1.5 + escape * 7),
		y: 3 - floorDrop + Math.abs(sway(time, 0.9, 0)) * 2.4 + escape * 33 + sway(time, 0.7, 0) * 2 * escape,
		z: 23 + Math.cos(turn) * (1.5 + escape * 5) - escape * 2
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time since the start, in seconds
 * @returns The pose of a cat that sneaks up on something
 */
function creep(time: number): Pose {
	const pose = { ...low }
	const steps = takeSteps(time, 1.15, 15, 20)
	const legs = listLegs()
	for (let i = 0, len = legs.length; i < len; i++) {
		const leg = legs[i]
		pose[leg] += steps[leg]
		pose[`${leg}Shin`] += steps[`${leg}Shin`]
	}
	return pose
}

/**
 * @param time - The time since the start, in seconds
 * @param sit - How the cat sits
 * @returns The pose, without the wiggle and the way through the air
 */
function findHuntPose(time: number, sit: Pose) {
	return findPose([
		[0, creep(time)],
		[2.3, creep(time)],
		[2.6, low],
		[3.1, ready],
		[4.5, ready],
		[4.66, leap],
		[4.92, reach],
		[5.08, land],
		[5.5, crouch],
		[5.9, { ...sit, nod: -26 }],
		[7.4, { ...sit, look: sway(time, 0.4, 0) * 14, nod: -30 }]
	], time)
}
