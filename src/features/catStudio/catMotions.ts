// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { ease, findPose, mixPoses, setLegs, stand, sway, takeSteps, type Pose } from "./catPoses"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const crouch: Pose = { ...stand, ...setLegs(38, -42, -58, 42), nod: -12, tailCurl: 2, tailUp: 5 }

/** How far below the top of its stand the floor is. */
const drop = 24

/** When the paw hits the chip. The last one sends it over the edge. */
const taps = [1, 1.9, 2.8]

/** Everything a cat can do, in the order of the buttons. */
export const motions = {
	"Sit": { highlight: 0, note: "The best seat, with a good view of you.", room: 64 },
	"Loaf": { highlight: 0, note: "Paws away, slow blinks.", pose: loaf, room: 66, yaw: 0.6 },
	"Nap": { highlight: 0, note: "Curled up with the tail wrapped around.", pose: nap, room: 66, yaw: -0.55 },
	"Belly up": { highlight: 0, note: "It’s a trap. Don’t touch the belly.", pose: showBelly, room: 66, yaw: 0.9 },
	"Stretch": { highlight: 2, note: "Front paws out, tail up.", pose: stretch, room: 66, yaw: 1 },
	"Wash face": { highlight: 1, note: "Lick the paw, then scrub over the ear.", pose: washFace, room: 66, yaw: 0.35 },
	"Chicken leg": { highlight: 0, note: "One leg straight up, and no shame at all.", pose: washLeg, room: 66, yaw: -0.45 },
	"Walk": { highlight: 0.3, note: "An easy stroll, on the way to nowhere.", pose: walk, room: 66, yaw: 0.95 },
	"Run": { highlight: 0.1, note: "Full speed: stretch out, gather up, repeat.", pose: run, room: 66, yaw: 1.05 },
	"Chase tail": { highlight: 0, note: "Round and round, never quite catching it.", pose: chaseTail, room: 66, yaw: 0.3 },
	"Hunt": {
		highlight: 4,
		length: 7.4,
		note: "Stalk, freeze, wiggle, pounce. The moth always gets away.",
		pose: hunt,
		room: 96,
		yaw: 1.7
	},
	"Jump up": {
		highlight: 3,
		length: 3.9,
		note: "Crouch, wiggle, and leap onto the seat.",
		pose: jumpUp,
		room: 84,
		shift: -20,
		yaw: 1.2
	},
	"Jump down": {
		highlight: 0.7,
		length: 3.9,
		note: "Check the drop, then go. Front paws land first.",
		pose: jumpDown,
		room: 84,
		shift: 20,
		yaw: 1.2
	},
	"Knock it off": {
		highlight: 1,
		length: 5.2,
		note: "Eye contact. Then the chip goes over the edge.",
		pose: knockOff,
		room: 66,
		yaw: 0.75
	}
} as const satisfies Record<string, Motion>

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** What a motion has to know about the cat. */
export type CatBody = {
	/** How far the chest and the hips are from the middle. */
	gap: number
	/** Whether the cat is small enough to come closer to the edge. */
	isSmall: boolean
	legLength: number
	sit: Pose
}

export type Motion = {
	/** The best moment, in seconds, for visitors who don't want things to move. */
	highlight: number
	/** How long it takes, in seconds. Without this, it never ends. */
	length?: number
	note: string
	/** The pose at a time. Without this, the cat sits. */
	pose?: (time: number, body: CatBody) => Pose
	/** How much width has to fit in the picture. */
	room: number
	/** Moves the view, when the cat needs more room on one side. */
	shift?: number
	/** How far the stand turns, to show it from its best side. */
	yaw?: number
}

export type MotionName = keyof typeof motions

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds a motion.
 *
 * @param name - Its name
 * @returns Everything about it
 */
export function findMotion(name: MotionName): Motion {
	return motions[name]
}

/**
 * Moves the chip that a cat knocks off its stand.
 *
 * @param time - The time since the motion started, in seconds
 * @returns How far forward and up it is, and how far it has turned
 */
export function moveChip(time: number) {
	let slide = 0
	for (const tap of taps) slide += ease(tap - 0.08, tap + 0.16, time)
	const fall = Math.max(0, time - 2.98)
	return {
		forward: 14.5 + slide * 2.6 + fall * 9,
		turn: Math.min(3.1, fall * 7),
		up: Math.max(1 - drop, -90 * fall * fall)
	}
}

/**
 * Moves the moth that a cat hunts. It flies away just in time.
 *
 * @param time - The time since the motion started, in seconds
 * @returns Where it is, and which way it flies
 */
export function moveMoth(time: number) {
	const escape = ease(4.8, 5.6, time)
	const turn = time * 2.4
	return {
		turn,
		x: 1 + Math.sin(turn) * (1.5 + escape * 7),
		y: 3 - drop + Math.abs(sway(time, 0.9, 0)) * 2.4 + escape * 33 + sway(time, 0.7, 0) * 2 * escape,
		z: 23 + Math.cos(turn) * (1.5 + escape * 5) - escape * 2
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Runs in a circle after its own tail.
 *
 * @param time - The time, in seconds
 * @returns The pose
 */
function chaseTail(time: number): Pose {
	return {
		...stand,
		...takeSteps(time, 2.4, 30, 44),
		bend: 30,
		bounceSide: -16,
		lift: Math.abs(sway(time, 1.2, 0)) * 0.8,
		look: 34,
		nod: 10,
		spin: 6.2,
		tailCurl: 0,
		tailSide: -15,
		tailUp: 12
	}
}

/**
 * Stalks a moth, waits, wiggles and jumps.
 *
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
function hunt(time: number, { sit }: CatBody): Pose {
	const low: Pose = { ...stand, ...setLegs(46, -52, -66, 50), lower: -2, nod: -4, tailCurl: 1.5, tailUp: 4 }
	const creep = { ...low }
	const step = takeSteps(time, 1.15, 15, 20)
	for (const leg of ["backLeft", "backRight", "frontLeft", "frontRight"] as const) {
		creep[leg] += step[leg]
		creep[`${leg}Shin`] += step[`${leg}Shin`]
	}
	const ready: Pose = {
		...stand,
		...setLegs(60, -66, -46, 40),
		lower: -2,
		nod: -8,
		pitch: 9,
		tailCurl: 3,
		tailUp: 16
	}
	const pose = findPose([
		[0, creep],
		[2.3, creep],
		[2.6, low],
		[3.1, ready],
		[4.5, ready],
		[4.66, { ...stand, ...setLegs(-78, -66, 64, 54), nod: -4, pitch: -24, tailUp: -4 }],
		[4.92, { ...stand, ...setLegs(-70, -56, 30, 74), nod: 10, pitch: 8, tailUp: 24 }],
		[5.08, { ...stand, ...setLegs(-46, -62, -56, 30), nod: 18, pitch: 12, tailUp: 40 }],
		[5.5, crouch],
		[5.9, { ...sit, nod: -26 }],
		[7.4, { ...sit, look: sway(time, 0.4, 0) * 14, nod: -30 }]
	], time)
	const wiggle = ease(3.15, 3.7, time) - ease(4.44, 4.52, time)
	const jump = Math.min(1, Math.max(0, (time - 4.52) / 0.5))
	pose.wiggle = sway(time, 3.4, 0) * 21 * wiggle
	pose.bounceSide = pose.wiggle * -1.3
	pose.backLeft += sway(time, 3.4, 0) * 9 * wiggle
	pose.backRight -= sway(time, 3.4, 0) * 9 * wiggle
	if (time < 4.5) pose.tailSide = sway(time, 1.3, 0) * 5
	pose.forward += -34 + 20 * ease(0, 2.4, time) + 30 * jump
	pose.height = 10 * Math.sin(Math.PI * jump) - drop
	return pose
}

/**
 * Looks over the edge and jumps to the floor.
 *
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
function jumpDown(time: number, { sit }: CatBody): Pose {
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
	pose.height = 6 * Math.sin(Math.PI * jump) - drop * jump * jump
	return pose
}

/**
 * Jumps from the floor onto the stand.
 *
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
function jumpUp(time: number, { sit }: CatBody): Pose {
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
	pose.height = 8 * Math.sin(Math.PI * jump) - drop * (1 - jump) ** 2
	return pose
}

/**
 * Looks you in the eye and pushes a chip off the stand.
 *
 * @param time - The time since the start, in seconds
 * @param body - The cat
 * @returns The pose
 */
function knockOff(time: number, { isSmall, sit }: CatBody): Pose {
	const forward = isSmall ? 3 : -2
	const stare = ease(0.2, 0.6, time) - ease(3.4, 3.8, time)
	const hits = taps.map((tap) => ease(tap - 0.25, tap, time) - ease(tap + 0.08, tap + 0.4, time))
	const wait: Pose = { ...sit, forward, nod: 4 + stare * 22 }
	const hit: Pose = { ...sit, forward, frontLeft: -72, frontLeftOut: -12, frontLeftShin: -50, nod: 26 }
	return mixPoses(wait, hit, Math.max(0, ...hits))
}

/**
 * Lies down with its paws under its body.
 *
 * @param time - The time, in seconds
 * @returns The pose
 */
function loaf(time: number): Pose {
	const eyesShut = time % 6 > 3.6 ? 1 : 0
	const breath = sway(time, 0.25, 0)
	return {
		...stand,
		eyesShut,
		lower: breath * 0.25 - 1,
		nod: 3 + breath * 1.5,
		tailCurl: 5.3,
		tailSide: -24,
		tailUp: -32,
		tuck: 1
	}
}

/**
 * Sleeps with its tail around its body.
 *
 * @param time - The time, in seconds
 * @returns The pose
 */
function nap(time: number): Pose {
	return {
		...stand,
		bend: 27,
		chest: 4,
		eyesShut: 1,
		look: 28,
		lower: sway(time, 0.22, 0) * 0.3 - 4,
		nod: 12,
		tailCurl: 5.3,
		tailSide: -20,
		tailUp: -32,
		tilt: 8,
		tuck: 1
	}
}

/**
 * Runs in place, as fast as it can.
 *
 * @param time - The time, in seconds
 * @returns The pose
 */
function run(time: number): Pose {
	const legs = setLegs(0, 0, 0, 0)
	for (const [leg, delay] of [["frontLeft", 0], ["frontRight", 0.07]] as const) {
		const angle = (time * 2.1 - delay) * Math.PI * 2
		legs[leg] = 38 - 50 * (1 + Math.sin(angle))
		legs[`${leg}Shin`] = legs[leg] + 58 * Math.max(0, Math.cos(angle))
	}
	for (const [leg, delay] of [["backLeft", 0.03], ["backRight", 0.1]] as const) {
		const angle = (time * 2.1 - delay) * Math.PI * 2
		legs[leg] = 54 * (1 + Math.sin(angle)) - 48
		legs[`${leg}Shin`] = legs[leg] + 58 * Math.max(0, -Math.cos(angle))
	}
	const stride = sway(time, 2.1, 0)
	return {
		...stand,
		...legs,
		bounce: sway(time, 2.1, 0.3) * 20,
		bounceSide: sway(time, 1.05, 0) * 12,
		chest: 8 - 14 * stride,
		hips: 16 * stride - 10,
		lift: 3.4 * stride * stride,
		nod: 4,
		pitch: 5 * sway(time, 2.1, 0.25),
		speed: 52,
		tailCurl: 4,
		tailSide: sway(time, 1, 0) * 3,
		tailUp: 14 + 8 * stride
	}
}

/**
 * Lies on its back with its paws in the air.
 *
 * @param time - The time, in seconds
 * @returns The pose
 */
function showBelly(time: number): Pose {
	return {
		...stand,
		backLeft: 16 + sway(time, 0.6, 0) * 10,
		backLeftOut: 16,
		backLeftShin: -36,
		backRight: 16 - sway(time, 0.6, 0) * 10,
		backRightOut: -16,
		backRightShin: -30,
		frontLeft: sway(time, 0.8, 0) * 14 - 34,
		frontLeftShin: -118,
		frontRight: -34 - sway(time, 0.8, 0) * 14,
		frontRightShin: -112,
		look: sway(time, 0.4, 0) * 14,
		lower: -7,
		nod: -6,
		roll: 172 + sway(time, 0.4, 0) * 13,
		tailCurl: 1,
		tailSide: sway(time, 0.5, 0) * 12,
		tailUp: 0
	}
}

/**
 * Puts its front paws out and its hips up.
 *
 * @param time - The time, in seconds
 * @param body - The cat
 * @returns The pose
 */
function stretch(time: number, { gap, legLength }: CatBody): Pose {
	const moment = time % 4.6
	const bow: Pose = {
		...stand,
		...setLegs(-78, -88, 4, 2),
		chest: -6,
		eyesShut: 1,
		forward: -3,
		lower: 3,
		nod: -16,
		pitch: Math.atan2(legLength * 0.8, gap * 2 + 3.5) * 180 / Math.PI,
		tailCurl: 7,
		tailSide: sway(time, 1, 0) * 5,
		tailUp: 74
	}
	return mixPoses(stand, bow, ease(0.3, 1.3, moment) - ease(3.2, 4.1, moment))
}

/**
 * Walks in place.
 *
 * @param time - The time, in seconds
 * @returns The pose
 */
function walk(time: number): Pose {
	const step = sway(time, 1, 0)
	return {
		...stand,
		...takeSteps(time, 1, 24, 42),
		bend: step * 4,
		bounce: sway(time, 2, 0) * 4,
		bounceSide: sway(time, 1, 0.15) * 13,
		nod: sway(time, 2, 0) * 2,
		roll: step * 2,
		speed: 13,
		tailCurl: 9,
		tailSide: sway(time, 0.5, 0) * 6,
		tailUp: 48
	}
}

/**
 * Licks a paw, then rubs it over the ear.
 *
 * @param time - The time, in seconds
 * @param body - The cat
 * @returns The pose
 */
function washFace(time: number, { sit }: CatBody): Pose {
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
 * Washes with one back leg straight up.
 *
 * @param time - The time, in seconds
 * @returns The pose
 */
function washLeg(time: number): Pose {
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
