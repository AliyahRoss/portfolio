// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { CatBody, Pose } from "./catPoses"
import { washFace, washLeg } from "./grooming"
import { hunt } from "./hunting"
import { jumpDown, jumpUp } from "./jumping"
import { knockOff } from "./knocking"
import { loaf, nap, showBelly, stretch } from "./resting"
import { chaseTail, run, walk } from "./running"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// Everything a cat can do, in the order of the buttons.
export enum MotionName {
	sit = "Sit",
	loaf = "Loaf",
	nap = "Nap",
	bellyUp = "Belly up",

	stretch = "Stretch",
	washFace = "Wash face",
	chickenLeg = "Chicken leg",

	walk = "Walk",
	run = "Run",
	chaseTail = "Chase tail",

	hunt = "Hunt",
	jumpUp = "Jump up",
	jumpDown = "Jump down",
	knockOff = "Knock it off"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const motions: Readonly<Record<MotionName, Motion>> = {
	[MotionName.sit]: { highlight: 0, note: "The best seat, with a good view of you.", room: 64 },
	[MotionName.loaf]: { highlight: 0, note: "Paws away, slow blinks.", pose: loaf, room: 66, yaw: 0.6 },
	[MotionName.nap]: { highlight: 0, note: "Curled up with the tail wrapped around.", pose: nap, room: 66, yaw: -0.55 },
	[MotionName.bellyUp]: { highlight: 0, note: "It’s a trap. Don’t touch the belly.", pose: showBelly, room: 66, yaw: 0.9 },

	[MotionName.stretch]: { highlight: 2, note: "Front paws out, tail up.", pose: stretch, room: 66, yaw: 1 },
	[MotionName.washFace]: { highlight: 1, note: "Lick the paw, then scrub over the ear.", pose: washFace, room: 66, yaw: 0.35 },
	[MotionName.chickenLeg]: { highlight: 0, note: "One leg straight up, and no shame at all.", pose: washLeg, room: 66, yaw: -0.45 },

	[MotionName.walk]: { highlight: 0.3, note: "An easy stroll, on the way to nowhere.", pose: walk, room: 66, yaw: 0.95 },
	[MotionName.run]: { highlight: 0.1, note: "Full speed: stretch out, gather up, repeat.", pose: run, room: 66, yaw: 1.05 },
	[MotionName.chaseTail]: { highlight: 0, note: "Round and round, never quite catching it.", pose: chaseTail, room: 66, yaw: 0.3 },

	[MotionName.hunt]: {
		highlight: 4,
		length: 7.4,
		note: "Stalk, freeze, wiggle, pounce. The moth always gets away.",
		pose: hunt,
		room: 96,
		yaw: 1.7
	},
	[MotionName.jumpUp]: {
		highlight: 3,
		length: 3.9,
		note: "Crouch, wiggle, and leap onto the seat.",
		pose: jumpUp,
		room: 84,
		shift: -20,
		yaw: 1.2
	},
	[MotionName.jumpDown]: {
		highlight: 0.7,
		length: 3.9,
		note: "Check the drop, then go. Front paws land first.",
		pose: jumpDown,
		room: 84,
		shift: 20,
		yaw: 1.2
	},
	[MotionName.knockOff]: {
		highlight: 1,
		length: 5.2,
		note: "Eye contact. Then the chip goes over the edge.",
		pose: knockOff,
		room: 66,
		yaw: 0.75
	}
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Motion = {
	highlight: number // The best moment, in seconds, for visitors who don't want things to move.
	length?: number // How long it takes, in seconds. Without this, it never ends.
	note: string
	pose?: (time: number, body: CatBody) => Pose // The pose at a time. Without this, the cat sits.
	room: number // How much width has to fit in the picture.
	shift?: number // Moves the view, when the cat needs more room on one side.
	yaw?: number // How far the stand turns, to show it from its best side.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param name - The name of a motion
 * @returns Everything about it
 */
export function findMotion(name: MotionName) {
	return motions[name]
}
