// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Lid, createBox, findCardColor } from "@/features/signalRun/models/cardboard"
import { Print } from "@/features/signalRun/models/prints"
import type { Shapes } from "@/features/signalRun/models/shapes"
import type { Surfaces } from "@/features/signalRun/models/surfaces"
import { CatName } from "@/shared/cats/catName"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const perchHeight = 32 // How high Muffin sits when she pushes something down.

const boxes: Readonly<Record<CatName, BoxLook>> = {
	[CatName.kaneki]: { color: findCardColor(0), print: Print.kaneki, size: [48, 34, 46] },
	[CatName.lady]: { color: findCardColor(1), print: Print.lady, size: [44, 36, 46] },
	[CatName.muffin]: { color: findCardColor(2), print: Print.muffin, size: [34, 22, 46] }
}

const hole = { bottom: 3, height: 27, width: 15 } // The handle that Lady puts her arm through.
const holeColors = { edge: "#dcae78", inside: "#22140a" }

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type BoxLook = {
	color: string
	print: Print
	size: readonly [width: number, height: number, depth: number]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param name - Whose box it is
 * @param surfaces - The surfaces
 * @returns The box. Muffin's has no floor, because she wears it.
 */
export function createHideoutBox(name: CatName, surfaces: Surfaces) {
	const box = createBox({ ...boxes[name], hasFloor: name !== CatName.muffin, lid: Lid.open })
	if (name === CatName.lady) addHoles(box)
	return box.build(surfaces)
}

/**
 * @param surfaces - The surfaces
 * @returns The closed box under Muffin's, which makes her tall enough to push things onto the road
 */
export function createPerch(surfaces: Surfaces) {
	return createBox({
		color: findCardColor(1),
		hasFloor: true,
		lid: Lid.closed,
		print: Print.fits,
		size: [42, perchHeight, 42]
	}).build(surfaces)
}

/**
 * @param surfaces - The surfaces
 * @returns The small box that the spark ends up in
 */
export function createTrap(surfaces: Surfaces) {
	return createBox({
		color: findCardColor(2),
		hasFloor: true,
		lid: Lid.open,
		print: Print.empty,
		size: [25, 9, 25]
	}).build(surfaces)
}

/**
 * @param name - The kitty
 * @returns How tall its box is
 */
export function findBoxHeight(name: CatName) {
	return boxes[name].size[1]
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param box - Lady's box
 */
function addHoles(box: Shapes) {
	const { bottom, height, width } = hole
	const [boxWidth] = boxes[CatName.lady].size
	for (let side = -1; side <= 1; side += 2) {
		const x = side * (boxWidth / 2 + 0.35)
		box
			.box([0.7, height + 2, width + 2], [x - side * 0.1, bottom - 1, 0], holeColors.edge, { round: 0.3 })
			.box([0.9, height, width], [x, bottom, 0], holeColors.inside, { round: 0.4 })
	}
}
