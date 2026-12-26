// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { listSpots, type Spot } from "@/shared/models/voxels"
import { createCubes } from "./cubes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const colors = { dark: "#b03562", light: "#f2719a", middle: "#df5684" }
const cubeSize = 1.7
const radius = { inner: 2.9, outer: 4.5 } // In cubes. The ball is empty on the inside.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns A ball of yarn, made of small cubes
 */
export function createYarnBall() {
	const cubes = listSpots([-4, -4, -4], [4, 4, 4])
		.filter(isInBall)
		.map((spot) => ({ color: findColor(spot), spot }))
	return createCubes(cubes, cubeSize)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param spot - One cube of the ball
 * @returns Its color. The thread goes around it in stripes.
 */
function findColor([x, y, z]: Spot) {
	const thread = (x + y * 2 + z + 32) % 4
	switch (thread) {
		case 0: return colors.dark
		case 1: return colors.middle
		default: return colors.light
	}
}

/**
 * @param spot - A cube
 * @returns Whether it belongs to the ball
 */
function isInBall([x, y, z]: Spot) {
	const distance = Math.hypot(x, y, z)
	return distance > radius.inner && distance < radius.outer
}
