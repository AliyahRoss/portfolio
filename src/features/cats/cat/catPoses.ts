// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { World } from "@/features/cats/world/world"
import { Outfit } from "@/shared/cats/outfit"
import { limit } from "@/shared/helpers/numbers"
import { Act, Direction, type Cat } from "./cat"
import { caplessShare, dressSeconds, swapSeconds, tossSeconds, undressSeconds } from "./catClothes"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// The pictures of a sitting cat, by where it looks.
enum GazeColumn {
	farLeft = 0,
	left = 1,
	ahead = 2,
	right = 3,
	farRight = 4,
	blink = 5,
	up = 6,
	down = 7
}

// The rows of the sprite sheet, from top to bottom. Changing clothes takes up two rows each.
enum SheetRow {
	sit = 0,
	walk = 1,
	run = 2,
	wash = 3,
	rest = 4,
	play = 5,
	mood = 6,
	fall = 7,
	climb = 8,
	friends = 9,
	dress = 10,
	swap = 12
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// Begging has the second half of the row with the climbing cat.
const beg: Loop = { column: 4, count: 4, row: SheetRow.climb, speed: 2.5 }
const lastColumn = 7
// The acts that repeat a few pictures or only have one.
const loops: Partial<Record<Act, Loop>> = {
	[Act.climb]: { column: 0, count: 4, row: SheetRow.climb, speed: 7 },
	[Act.land]: { column: 5, count: 1, row: SheetRow.fall, speed: 0 },
	[Act.run]: { column: 0, count: 8, row: SheetRow.run, speed: 17 },
	[Act.walk]: { column: 0, count: 8, row: SheetRow.walk, speed: 11 },

	[Act.bat]: { column: 0, count: 4, row: SheetRow.play, speed: 8 },
	[Act.wiggle]: { column: 6, count: 2, row: SheetRow.play, speed: 9 },

	[Act.cuddle]: { column: 6, count: 2, row: SheetRow.friends, speed: 0.8 },
	[Act.groom]: { column: 2, count: 2, row: SheetRow.friends, speed: 3 },
	[Act.nuzzle]: { column: 0, count: 2, row: SheetRow.friends, speed: 1.6 },

	[Act.fight]: { column: 4, count: 1, row: SheetRow.mood, speed: 0 }, // The cloud covers fighting cats
	[Act.growl]: { column: 6, count: 1, row: SheetRow.fall, speed: 0 },
	[Act.sulk]: { column: 6, count: 1, row: SheetRow.mood, speed: 0 },

	[Act.belly]: { column: 2, count: 4, row: SheetRow.rest, speed: 5 },
	[Act.held]: { column: 0, count: 2, row: SheetRow.mood, speed: 4 },
	[Act.nap]: { column: 6, count: 2, row: SheetRow.rest, speed: 0.9 }
}

const blink = { every: 4, everyMore: 0.6, length: 0.14, offset: 1.7 } // Every cat blinks at its own pace, in seconds.
// How far away the cursor is, in pixels, when a sitting cat turns its head.
const gaze = { eyes: 0.25, far: 260, near: 60, overhead: 90, up: 150 }

// How many pictures show a cat getting dressed, and the one where a graduate has everything on but its cap.
const dressSteps = 16
const caplessStep = dressSteps * caplessShare

// How many pictures of a falling cat paddle on its back before it twists, by how far it has fallen from 0 to 1.
const fallTurns = { ground: 0.8, half: 0.68, start: 0.56 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A picture on the sprite sheet, which has 8 columns and up to 14 rows.
export class Pose {
	constructor(readonly row: number, readonly column: number, readonly isFlipped: boolean) {}
}

/**
 * @param row - The row on the sprite sheet
 * @param column - The column
 * @param isFlipped - Whether to mirror the picture
 * @returns The pose
 */
function newPose(row: number, column: number, isFlipped: boolean) {
	return new Pose(row, column, isFlipped)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// Pictures next to each other that repeat, and how many of them to show in a second.
type Loop = { column: number, count: number, row: SheetRow, speed: number }

type Picture = readonly [row: number, column: number]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param cat - The cat
 * @param world - The page
 * @returns The picture, and whether to mirror it. The cats are drawn facing right.
 */
export function choosePose(cat: Cat, world: World) {
	const [row, column] = findPicture(cat, world)
	const isFlipped = cat.direction === Direction.left && !isFacingVisitor(cat, row, column)
	return newPose(row, column, isFlipped)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Finds where a sitting cat looks. It watches the cursor and blinks now and then.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The column of the picture
 */
function findGaze(cat: Cat, { isStill, mouse, now, size }: World) {
	if (isStill) return GazeColumn.ahead
	const isBlinking = (now + cat.order * blink.offset) % (blink.every + cat.order * blink.everyMore) < blink.length
	if (isBlinking) return GazeColumn.blink
	if (!mouse) return GazeColumn.ahead
	const across = mouse.x - cat.x
	const down = mouse.y - (cat.y - size * gaze.eyes)
	if (Math.abs(across) < gaze.overhead && down < -gaze.up) return GazeColumn.up
	if (across < -gaze.far) return GazeColumn.farLeft
	if (across < -gaze.near) return GazeColumn.left
	if (across > gaze.far) return GazeColumn.farRight
	if (across > gaze.near) return GazeColumn.right
	if (down > gaze.near) return GazeColumn.down
	return GazeColumn.ahead
}

/**
 * Finds the picture of an angry cat. It arches its back first, and then it swats.
 *
 * @param time - How long it has been hissing
 * @returns The row and the column
 */
function findHiss(time: number): Picture {
	const swat = Math.floor(time * 7) % 2 ? 5 : 7
	if (time < 0.7) return [SheetRow.fall, 7]
	return [SheetRow.mood, swat]
}

/**
 * @param cat - The cat
 * @param world - The page
 * @returns The row and the column
 */
function findPicture(cat: Cat, world: World): Picture {
	// With reduced motion, every act shows its first picture and stays there.
	const time = world.isStill ? 0 : world.now - cat.actStart
	const loop = loops[cat.act]
	if (loop) return playLoop(loop, time)
	switch (cat.act) {
		case Act.disrobe: return findStep(SheetRow.swap, countSteps(time, swapSeconds))
		case Act.dress: return findStep(SheetRow.dress, countSteps(time, dressSeconds))
		case Act.fall: return [SheetRow.fall, findTurn(cat, time)]
		case Act.glare: return [SheetRow.mood, 2 + Number(time >= 0.9)]
		case Act.hiss: return findHiss(time)
		case Act.jump: return [SheetRow.run, findStride(cat, time)]
		case Act.loaf: return [SheetRow.rest, Number(time % 3 > 2)]
		// The two cats take turns
		case Act.patty: return [SheetRow.friends, 4 + (Math.floor(time * 4) + cat.order) % 2]
		case Act.robe: return findStep(SheetRow.swap, dressSteps - 1 - countSteps(time, swapSeconds))
		case Act.stretch: return [SheetRow.play, 4 + Number(time >= 0.3 && time <= 1.5)]
		case Act.toss: return findStep(SheetRow.dress, caplessStep)
		case Act.undress: return findStep(SheetRow.dress, findUndressed(cat, time))
		// It washes one side, and then the other
		case Act.wash: return [SheetRow.wash, 4 * Number(time % 3 >= 1.4) + Math.floor(time * 6) % 4]
	}
	if (cat.outfit === Outfit.hungry) return playLoop(beg, time)
	return [SheetRow.sit, findGaze(cat, world)]
}

/**
 * Finds the picture for one step of changing clothes. All the steps together take up two rows.
 *
 * @param row - The first of the two rows
 * @param step - The step. The first and the last one are also used before and after.
 * @returns The row and the column
 */
function findStep(row: SheetRow, step: number): Picture {
	const kept = limit(step, 0, dressSteps - 1)
	const columns = lastColumn + 1
	return [row + Math.floor(kept / columns), kept % columns]
}

/**
 * Finds the picture of a jumping cat: stretched out on the way up, and reaching for the ground on the way down.
 *
 * @param cat - The cat
 * @param time - How long it has been in the air
 * @returns The column
 */
function findStride({ jump }: Cat, time: number) {
	const column = jump && time / jump.duration < 0.5 ? 2 : 6
	return column
}

/**
 * Finds how far a falling cat has turned over. It paddles on its back first, then twists until its feet point down.
 *
 * @param cat - The cat
 * @param time - How long it has been falling
 * @returns The column: 0 and 1 are upside down, 2 and 3 turn, and 4 reaches for the ground
 */
function findTurn({ jump }: Cat, time: number) {
	const progress = jump ? time / jump.duration : 1
	if (progress < fallTurns.start) return Math.floor(time * 10) % 2
	if (progress < fallTurns.half) return 2
	if (progress < fallTurns.ground) return 3
	return 4
}

/**
 * Finds how far a cat is with taking off its clothes. A graduate throws its cap first and looks up at it.
 *
 * @param cat - The cat
 * @param time - How long it has been at it
 * @returns The step. Lower ones have fewer clothes on.
 */
function findUndressed({ outfit }: Cat, time: number) {
	if (outfit !== Outfit.graduate) return dressSteps - 1 - countSteps(time, undressSeconds[Outfit.scholar])
	if (time < tossSeconds) return caplessStep
	const progress = (time - tossSeconds) / (undressSeconds[Outfit.graduate] - tossSeconds)
	return caplessStep - 1 - Math.floor(progress * caplessStep)
}

/**
 * @param time - How long the cat has been at it
 * @param seconds - How long it takes in all
 * @returns The number of steps
 */
function countSteps(time: number, seconds: number) {
	return Math.floor(time / seconds * dressSteps)
}

/**
 * Checks whether a picture shows a cat from the front. Those are never mirrored.
 *
 * @param cat - The cat
 * @param row - The row of the picture
 * @param column - The column
 * @returns Whether the cat faces the visitor
 */
function isFacingVisitor({ act }: Cat, row: number, column: number) {
	switch (row) {
		case SheetRow.sit:
		case SheetRow.wash:
			return true
		case SheetRow.mood:
			// A hissing cat stands sideways
			return act !== Act.hiss
		case SheetRow.climb:
			return column >= beg.column
		default:
			return row >= SheetRow.dress
	}
}

/**
 * @param loop - The pictures
 * @param time - How long the cat has been at it
 * @returns The row and the column
 */
function playLoop({ column, count, row, speed }: Loop, time: number): Picture {
	return [row, column + Math.floor(time * speed) % count]
}
