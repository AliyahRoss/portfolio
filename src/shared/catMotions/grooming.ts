// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ease } from "@/shared/helpers/numbers"
import { mixPoses, stand, sway, type CatBody, type Pose } from "./catPoses"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time, in seconds
 * @param body - The cat
 * @returns The pose
 */
export function washFace(time: number, { sit }: CatBody): Pose {
	const moment = time % 4.4
	const rub = sway(time, 1.5, 0)
	const lick: Pose = {
		...sit,
		eyesShut: 1,
		frontRight: -62,
		frontRightOut: 20,
		frontRightShin: -158,
		look: -10,
		nod: 20 + sway(time, 2.6, 0) * 8
	}
	const scrub: Pose = {
		...sit,
		eyesShut: 1,
		frontRight: rub * 14 - 118,
		frontRightOut: -4,
		frontRightShin: rub * 16 - 186,
		look: -8,
		nod: 26 + rub * 6,
		reachFront: 0.45,
		tilt: 14
	}
	return mixPoses(lick, scrub, ease(2, 2.35, moment) - ease(4, 4.35, moment))
}

/**
 * @param time - The time, in seconds
 * @returns The pose
 */
export function washLeg(time: number): Pose {
	return {
		...stand,
		backLeft: sway(time, 0.35, 0) * 4 - 146,
		backLeftOut: 36,
		backLeftShin: -158,
		backRight: -84,
		backRightOut: -16,
		backRightShin: -90,
		chest: 24,
		eyesShut: 1,
		forward: -4,
		frontLeft: -28,
		frontLeftOut: -8,
		frontLeftShin: -52,
		frontRight: 6,
		frontRightShin: 2,
		hips: -14,
		look: 34,
		nod: 30 + sway(time, 2.4, 0) * 8,
		pitch: -50,
		reachBack: 0.95,
		roll: 9,
		tailCurl: 5.5,
		tailSide: 12,
		tailUp: -34,
		tilt: -10
	}
}
