// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Dice } from "@/shared/helpers/dice"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What the road can ask for next.
export enum Row {
	chip = "chip",
	gate = "gate",
	hopAndDuck = "hopAndDuck",
	jumpOrDodge = "jumpOrDodge",
	low = "low",
	oneWayOut = "oneWayOut",
	roller = "roller",
	stream = "stream",
	tall = "tall",
	winding = "winding",

	gift = "gift",
	yarn = "yarn",

	block = "block",
	pounce = "pounce",
	slam = "slam",
	swipe = "swipe"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// Every run starts the same way, so each danger is met once before they mix.
export const opening = [
	Row.low,
	Row.tall,
	Row.pounce,
	Row.gate,
	Row.low,
	Row.slam,
	Row.oneWayOut,
	Row.yarn,
	Row.block,
	Row.gift,
	Row.gate,
	Row.roller,
	Row.swipe
] as const

const easyRows = [Row.low, Row.tall, Row.oneWayOut, Row.chip, Row.gate] as const
const harderRows = [Row.jumpOrDodge, Row.winding, Row.gate] as const
const hardestRows = [Row.jumpOrDodge, Row.hopAndDuck, Row.winding] as const

const harderAfter = 28 // In seconds.
const hardestAfter = 45

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param time - The time of the run, in seconds
 * @param extra - More rows that are possible right now
 * @param dice - The dice
 * @returns A row without a kitty in it, unless she's in the extra ones. It gets harder over time.
 */
export function pickRow(time: number, extra: readonly Row[], dice: Dice) {
	const rows: Row[] = [...easyRows, ...extra]
	if (time > harderAfter) rows.push(...harderRows)
	if (time > hardestAfter) rows.push(...hardestRows)
	return dice.pick(rows)
}
