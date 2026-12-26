// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ease } from "@/shared/helpers/numbers"
import { mixPoses, setLegs, stand, sway, type CatBody, type Pose } from "./catPoses"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time, in seconds
 * @returns The pose
 */
export function loaf(time: number): Pose {
	const eyesShut = time % 6 > 3.6 ? 1 : 0
	const breath = sway(time, 0.25, 0)
	return {
		...stand,
		eyesShut,
		lower: breath * 0.25 - 1,
		nod: 3 + breath * 1.5,
		tailCurl: 5.3,
		tailSide: -24,
		tailUp: -32,
		tuck: 1
	}
}

/**
 * @param time - The time, in seconds
 * @returns The pose
 */
export function nap(time: number): Pose {
	return {
		...stand,
		bend: 27,
		chest: 4,
		eyesShut: 1,
		look: 28,
		lower: sway(time, 0.22, 0) * 0.3 - 4,
		nod: 12,
		tailCurl: 5.3,
		tailSide: -20,
		tailUp: -32,
		tilt: 8,
		tuck: 1
	}
}

/**
 * @param time - The time, in seconds
 * @returns The pose
 */
export function showBelly(time: number): Pose {
	return {
		...stand,
		backLeft: 16 + sway(time, 0.6, 0) * 10,
		backLeftOut: 16,
		backLeftShin: -36,
		backRight: 16 - sway(time, 0.6, 0) * 10,
		backRightOut: -16,
		backRightShin: -30,
		frontLeft: sway(time, 0.8, 0) * 14 - 34,
		frontLeftShin: -118,
		frontRight: -34 - sway(time, 0.8, 0) * 14,
		frontRightShin: -112,
		look: sway(time, 0.4, 0) * 14,
		lower: -7,
		nod: -6,
		roll: 172 + sway(time, 0.4, 0) * 13,
		tailCurl: 1,
		tailSide: sway(time, 0.5, 0) * 12,
		tailUp: 0
	}
}

/**
 * @param time - The time, in seconds
 * @param body - The cat
 * @returns The pose
 */
export function stretch(time: number, { gap, legLength }: CatBody): Pose {
	const moment = time % 4.6
	const bow: Pose = {
		...stand,
		...setLegs(-78, -88, 4, 2),
		chest: -6,
		eyesShut: 1,
		forward: -3,
		lower: 3,
		nod: -16,
		pitch: Math.atan2(legLength * 0.8, gap * 2 + 3.5) * 180 / Math.PI,
		tailCurl: 7,
		tailSide: sway(time, 1, 0) * 5,
		tailUp: 74
	}
	return mixPoses(stand, bow, ease(0.3, 1.3, moment) - ease(3.2, 4.1, moment))
}
