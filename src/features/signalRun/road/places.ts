// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// The places on the board, in the order the spark runs through them.
export enum Place {
	mainBoard = "mainBoard",
	powerSupply = "powerSupply",
	memoryLane = "memoryLane",
	fanRoom = "fanRoom"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const laneWidth = 26 // In the units of the 3D scene, like every other distance on the road.
export const lanes = [-1, 0, 1] as const // From left to right.
export const metersPerUnit = 0.1
export const placeLength = 6300
export const places = Object.values(Place)

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param at - How far along the road
 * @returns How many places start before it
 */
export function countPlaces(at: number) {
	return Math.max(0, Math.floor(at / placeLength))
}

/**
 * @param at - How far along the road
 * @returns The place there. After the last one, the first one starts again.
 */
export function findPlace(at: number) {
	return places[countPlaces(at) % places.length]
}
