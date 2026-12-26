// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Leg, setLegs, stand, sway, takeSteps, type Pose } from "./catPoses"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// When each leg takes its step while running, as a share of one step.
const backDelays = [[Leg.backLeft, 0.03], [Leg.backRight, 0.1]] as const
const frontDelays = [[Leg.frontLeft, 0], [Leg.frontRight, 0.07]] as const

const runPace = 2.1 // How many steps a running cat takes per second.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time, in seconds
 * @returns The pose
 */
export function chaseTail(time: number): Pose {
	return {
		...stand,
		...takeSteps(time, 2.4, 30, 44),
		bend: 30,
		bounceSide: -16,
		lift: Math.abs(sway(time, 1.2, 0)) * 0.8,
		look: 34,
		nod: 10,
		spin: 6.2,
		tailCurl: 0,
		tailSide: -15,
		tailUp: 12
	}
}

/**
 * @param time - The time, in seconds
 * @returns The pose
 */
export function run(time: number): Pose {
	const legs = setLegs(0, 0, 0, 0)
	for (let i = 0, len = frontDelays.length; i < len; i++) {
		const [leg, delay] = frontDelays[i]
		const angle = (time * runPace - delay) * Math.PI * 2
		legs[leg] = 38 - 50 * (1 + Math.sin(angle))
		legs[`${leg}Shin`] = legs[leg] + 58 * Math.max(0, Math.cos(angle))
	}
	for (let i = 0, len = backDelays.length; i < len; i++) {
		const [leg, delay] = backDelays[i]
		const angle = (time * runPace - delay) * Math.PI * 2
		legs[leg] = 54 * (1 + Math.sin(angle)) - 48
		legs[`${leg}Shin`] = legs[leg] + 58 * Math.max(0, -Math.cos(angle))
	}
	const stride = sway(time, runPace, 0)
	return {
		...stand,
		...legs,
		bounce: sway(time, runPace, 0.3) * 20,
		bounceSide: sway(time, runPace / 2, 0) * 12,
		chest: 8 - 14 * stride,
		hips: 16 * stride - 10,
		lift: 3.4 * stride * stride,
		nod: 4,
		pitch: 5 * sway(time, runPace, 0.25),
		speed: 52,
		tailCurl: 4,
		tailSide: sway(time, 1, 0) * 3,
		tailUp: 14 + 8 * stride
	}
}

/**
 * @param time - The time, in seconds
 * @returns The pose
 */
export function walk(time: number): Pose {
	const step = sway(time, 1, 0)
	return {
		...stand,
		...takeSteps(time, 1, 24, 42),
		bend: step * 4,
		bounce: sway(time, 2, 0) * 4,
		bounceSide: sway(time, 1, 0.15) * 13,
		nod: sway(time, 2, 0) * 2,
		roll: step * 2,
		speed: 13,
		tailCurl: 9,
		tailSide: sway(time, 0.5, 0) * 6,
		tailUp: 48
	}
}
