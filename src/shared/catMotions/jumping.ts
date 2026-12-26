// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ease } from "@/shared/helpers/numbers"
import { crouch, findPose, floorDrop, setLegs, stand, sway, type CatBody, type Pose } from "./catPoses"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
export function jumpDown(time: number, { sit }: CatBody): Pose {
	const peek: Pose = { ...stand, ...setLegs(-22, -8, -14, 22), nod: 38, pitch: 13, tailUp: 40 }
	const pose = findPose([
		[0, stand],
		[0.4, peek],
		[0.92, peek],
		[1.06, { ...stand, ...setLegs(-62, -50, 52, 46), nod: 18, pitch: 4 }],
		[1.3, { ...stand, ...setLegs(-26, -20, 48, 70), nod: 10, pitch: 32, tailUp: 60 }],
		[1.5, { ...stand, ...setLegs(-14, -8, -24, 30), nod: 4, pitch: 20, tailUp: 60 }],
		[1.68, crouch],
		[2.1, stand],
		[2.6, sit]
	], time)
	const jump = Math.min(1, Math.max(0, (time - 0.98) / 0.52))
	pose.forward += 4 * ease(0, 0.4, time) + 40 * jump
	pose.height = 6 * Math.sin(Math.PI * jump) - floorDrop * jump * jump
	return pose
}

/**
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
export function jumpUp(time: number, { sit }: CatBody): Pose {
	const pose = findPose([
		[0, stand],
		[0.35, crouch],
		[0.95, crouch],
		[1.1, { ...stand, ...setLegs(-72, -60, 62, 52), nod: -22, pitch: -42, tailUp: -10 }],
		[1.36, { ...stand, ...setLegs(-78, -58, 36, 78), nod: -4, pitch: -14, tailUp: 10 }],
		[1.55, { ...stand, ...setLegs(-16, -4, -52, -16), nod: 4, pitch: 10, tailUp: 45 }],
		[1.7, crouch],
		[2.1, stand],
		[2.6, sit]
	], time)
	const jump = Math.min(1, Math.max(0, (time - 0.98) / 0.57))
	if (time > 0.4 && time < 0.95) pose.bend += sway(time, 4, 0) * 7
	pose.forward -= 47 * (1 - jump ** 1.15)
	pose.height = 8 * Math.sin(Math.PI * jump) - floorDrop * (1 - jump) ** 2
	return pose
}
