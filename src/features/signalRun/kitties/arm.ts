// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { createCubes } from "@/features/signalRun/models/cubes"
import { listSpots, type Spot } from "@/shared/models/voxels"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const colors = { bean: "#d9a0a0", dark: "#26211d", light: "#93846f", middle: "#76695a", paw: "#a08f78" }

// In cubes.
const length = 40
const pawLength = 7
const radius = { arm: 2.1, paw: 3 }
const skin = 1.3 // The arm is empty on the inside.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Lady's very long arm. It points to the right, from its shoulder.
 *
 * @returns The arm
 */
export function createArm() {
	const cubes = listSpots([0, -radius.paw, -radius.paw], [length - 1, radius.paw, radius.paw])
		.filter(isInArm)
		.map((spot) => ({ color: findColor(spot), spot }))
	return createCubes(cubes, 1)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param spot - One cube of the arm
 * @returns Its color
 */
function findColor([x, y, z]: Spot) {
	if (x === length - 1 && z % 2 === 0 && y < 2) return colors.bean
	if (x >= length - pawLength) return colors.paw
	if (x % 6 < 2) return colors.dark
	if ((x + y + z) % 3) return colors.middle
	return colors.light
}

/**
 * @param spot - A cube
 * @returns Whether it belongs to the arm
 */
function isInArm([x, y, z]: Spot) {
	const reach = x >= length - pawLength ? radius.paw : radius.arm
	const distance = Math.hypot(y, z)
	const isEnd = x === length - 1
	return distance <= reach && (isEnd || distance >= reach - skin)
}
