// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { AttackKind, type Attack } from "@/features/signalRun/attacks/attack"
import { ThingKind } from "@/features/signalRun/things/thingKind"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const boardTip = "Dash goes through everything, even kitties."

export const missingBits = "Grab more bits"
export const missingYarn = "Find some yarn first"

// Shown once, the first time that it matters.
export const hints: Readonly<Record<"dash" | "gate" | "yarn", Hint>> = {
	dash: { keys: "Press Shift to dash right through everything.", touch: "Tap Dash to go right through everything." },
	gate: { keys: "Duck!", touch: "Duck!" },
	yarn: {
		keys: "Press E to roll the yarn. The kitties will chase it and leave you alone.",
		touch: "Tap Roll yarn. The kitties will chase it and leave you alone."
	}
}

const praises: Readonly<Record<AttackKind, readonly string[]>> = {
	[AttackKind.block]: ["Excuse me!", "Cute, but no!", "Beep beep!"],
	[AttackKind.pounce]: ["Missed me!", "Too slow!", "Nice try, Kaneki!"],
	[AttackKind.push]: ["Phew!"],
	[AttackKind.slam]: ["Over the paw!", "Not today!"],
	[AttackKind.swipe]: ["Down low!", "Whoosh!"]
}
const tips: Readonly<Record<AttackKind, string>> = {
	[AttackKind.block]: "Muffin picks a lane and sits down in her box. Wait until she does, then go around.",
	[AttackKind.pounce]: "Kaneki’s shadow follows you until it turns red. Move after that.",
	[AttackKind.push]: boardTip,
	[AttackKind.slam]: "Paw on the ground? Jump. Paw in the air? Duck.",
	[AttackKind.swipe]: "Paw on the ground? Jump. Paw in the air? Duck."
}
const warnings: Readonly<Record<AttackKind, string>> = {
	[AttackKind.block]: "Muffin! Go around!",
	[AttackKind.pounce]: "Kaneki! Dodge!",
	[AttackKind.push]: "Muffin! Dodge it!",
	[AttackKind.slam]: "Lady’s paw! Jump!",
	[AttackKind.swipe]: "Lady’s paw is up! Duck!"
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// How to use something, for a keyboard and for fingers.
export type Hint = {
	keys: string
	touch: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param attack - The kitty that ended the run, or null if it was a part of the board
 * @returns The title and the tip of the last screen
 */
export function describeEnd(attack: Attack | null) {
	if (!attack) return { tip: boardTip, title: "Short circuit!" }
	return { tip: tips[attack.kind], title: `${attack.kitty} got you!` }
}

/**
 * @param kind - A prize
 * @returns What the game says when the spark takes it
 */
export function describePrize(kind: ThingKind) {
	switch (kind) {
		case ThingKind.heart: return "One more heart!"
		case ThingKind.magnet: return "Bit magnet!"
		case ThingKind.shield: return "Shield!"
		default: return "Yarn!"
	}
}

/**
 * @param kind - The attack that missed
 * @returns A few things to say about it
 */
export function listPraises(kind: AttackKind) {
	return praises[kind]
}

/**
 * @param kind - The attack
 * @returns What to do about it
 */
export function warnOf(kind: AttackKind) {
	return warnings[kind]
}
