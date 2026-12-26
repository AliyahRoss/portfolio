// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ease } from "@/shared/helpers/numbers"
import { floorDrop, mixPoses, type CatBody, type Pose } from "./catPoses"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const taps = [1, 1.9, 2.8] // When the paw hits the chip. The last one sends it over the edge.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
export function knockOff(time: number, { isSmall, sit }: CatBody): Pose {
	const forward = isSmall ? 3 : -2
	const stare = ease(0.2, 0.6, time) - ease(3.4, 3.8, time)
	const hits = taps.map((tap) => ease(tap - 0.25, tap, time) - ease(tap + 0.08, tap + 0.4, time))
	const wait: Pose = { ...sit, forward, nod: 4 + stare * 22 }
	const hit: Pose = { ...sit, forward, frontLeft: -72, frontLeftOut: -12, frontLeftShin: -50, nod: 26 }
	return mixPoses(wait, hit, Math.max(0, ...hits))
}

/**
 * @param time - The time since the motion started, in seconds
 * @returns How far forward and up it is, and how far it has turned
 */
export function moveChip(time: number) {
	let slide = 0
	for (let i = 0, len = taps.length; i < len; i++) {
		const tap = taps[i]
		slide += ease(tap - 0.08, tap + 0.16, time)
	}
	const fall = Math.max(0, time - 2.98)
	return {
		forward: 14.5 + slide * 2.6 + fall * 9,
		turn: Math.min(3.1, fall * 7),
		up: Math.max(1 - floorDrop, -90 * fall * fall)
	}
}
