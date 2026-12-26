// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { limit } from "@/shared/numbers"
import { caplessShare, dressSeconds, swapSeconds, tossSeconds, undressSeconds } from "./catClothes"
import type { Cat, World } from "./catTypes"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** How many pictures show a cat getting dressed, and the one where a graduate has everything on but its cap. */
const dressSteps = 16
const caplessStep = dressSteps * caplessShare

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** A picture on the sprite sheet, which has 8 columns and up to 14 rows. */
export type Pose = { column: number, isFlipped: boolean, row: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Picks the picture that shows what a cat is doing right now.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The picture, and whether to mirror it. The cats are drawn facing right.
 */
export function choosePose(cat: Cat, world: World): Pose {
	const [row, column] = findPicture(cat, world)
	const isAngryFromTheSide = cat.act === "hiss"
	const isBegging = row === 8 && column >= 4
	const isChanging = row >= 10
	const isFacingVisitor = isBegging || isChanging || row === 0 || row === 3 || (row === 6 && !isAngryFromTheSide)
	return { column, isFlipped: cat.direction < 0 && !isFacingVisitor, row }
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the picture on the sprite sheet.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The row and the column
 */
function findPicture(cat: Cat, world: World): readonly [row: number, column: number] {
	// With reduced motion, every act shows its first picture and stays there.
	const time = world.isStill ? 0 : world.now - cat.actStart
	const washSide = time % 3 < 1.4 ? 0 : 4
	const loafBlink = time % 3 > 2 ? 1 : 0
	const isStretched = time >= 0.3 && time <= 1.5
	const jumpColumn = cat.jump && time / cat.jump.duration < 0.5 ? 2 : 6
	const stretchColumn = isStretched ? 5 : 4
	const glareColumn = time < 0.9 ? 2 : 3
	const swatColumn = Math.floor(time * 7) % 2 ? 5 : 7
	const hissPicture = time < 0.7 ? [7, 7] as const : [6, swatColumn] as const
	const begPicture = [8, 4 + Math.floor(time * 2.5) % 4] as const
	const sitPicture = cat.outfit === "hungry" ? begPicture : [0, findGaze(cat, world)] as const
	switch (cat.act) {
		case "bat": return [5, Math.floor(time * 8) % 4]
		case "belly": return [4, 2 + Math.floor(time * 5) % 4]
		case "climb": return [8, Math.floor(time * 7) % 4]
		case "cuddle": return [9, 6 + Math.floor(time * 0.8) % 2]
		case "disrobe": return findStep(12, Math.floor(time / swapSeconds * dressSteps))
		case "dress": return findStep(10, Math.floor(time / dressSeconds * dressSteps))
		case "fall": return [7, findTurn(cat, time)]
		// The cloud covers fighting cats
		case "fight": return [6, 4]
		case "glare": return [6, glareColumn]
		case "groom": return [9, 2 + Math.floor(time * 3) % 2]
		case "growl": return [7, 6]
		case "held": return [6, Math.floor(time * 4) % 2]
		case "hiss": return hissPicture
		case "jump": return [2, jumpColumn]
		case "land": return [7, 5]
		case "loaf": return [4, loafBlink]
		case "nap": return [4, 6 + Math.floor(time * 0.9) % 2]
		case "nuzzle": return [9, Math.floor(time * 1.6) % 2]
		// The two cats take turns
		case "patty": return [9, 4 + (Math.floor(time * 4) + cat.order) % 2]
		case "robe": return findStep(12, dressSteps - 1 - Math.floor(time / swapSeconds * dressSteps))
		case "run": return [2, Math.floor(time * 17) % 8]
		case "sit": return sitPicture
		case "stretch": return [5, stretchColumn]
		case "sulk": return [6, 6]
		case "toss": return findStep(10, caplessStep)
		case "undress": return findStep(10, findUndressed(cat, time))
		case "walk": return [1, Math.floor(time * 11) % 8]
		case "wash": return [3, washSide + Math.floor(time * 6) % 4]
		case "wiggle": return [5, 6 + Math.floor(time * 9) % 2]
	}
}

/**
 * Finds where a sitting cat looks. It watches the cursor and blinks now and then.
 *
 * @param cat - The cat
 * @param world - The page
 * @returns The column: 0 to 4 look from left to right, 5 blinks, 6 looks up and 7 looks down
 */
function findGaze(cat: Cat, { isStill, mouse, now, size }: World) {
	if (isStill) return 2
	if ((now + cat.order * 1.7) % (4 + cat.order * 0.6) < 0.14) return 5
	if (!mouse) return 2
	const across = mouse.x - cat.x
	const down = mouse.y - (cat.y - size * 0.25)
	if (Math.abs(across) < 90 && down < -150) return 6
	if (across < -260) return 0
	if (across < -60) return 1
	if (across > 260) return 4
	if (across > 60) return 3
	const middle = down > 60 ? 7 : 2
	return middle
}

/**
 * Finds the picture for one step of changing clothes. All the steps together take up two rows.
 *
 * @param row - The first of the two rows
 * @param step - The step. The first and the last one are also used before and after.
 * @returns The row and the column
 */
function findStep(row: number, step: number): readonly [row: number, column: number] {
	const kept = limit(step, 0, dressSteps - 1)
	return [row + Math.floor(kept / 8), kept % 8]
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
	if (progress < 0.56) return Math.floor(time * 10) % 2
	if (progress < 0.68) return 2
	if (progress < 0.8) return 3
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
	if (outfit !== "graduate") return dressSteps - 1 - Math.floor(time / undressSeconds.scholar * dressSteps)
	if (time < tossSeconds) return caplessStep
	const progress = (time - tossSeconds) / (undressSeconds.graduate - tossSeconds)
	return caplessStep - 1 - Math.floor(progress * caplessStep)
}
