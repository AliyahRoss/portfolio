// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Act = "belly" | "jump" | "loaf" | "nap" | "run" | "sit" | "stretch" | "walk" | "wash" | "wiggle"

export type Box = { bottom: number, left: number, right: number, top: number }

/** Every distance is in pixels from the top left of the page, and every time is in seconds. */
export type Cat = {
	act: Act
	actEnd: number
	actStart: number
	direction: -1 | 1
	/** Where on the perch the cat is walking to. */
	goal: number | null
	/** The tail hangs below the perch when the cat sits. */
	hasLongTail: boolean
	/** Someone reached this cat with the keyboard, so it waits to be petted. */
	isHeld: boolean
	/** There's nowhere to sit, so the cat isn't shown. */
	isHidden: boolean
	isChasing: boolean
	jump: { duration: number, from: Point, height: number, start: number } | null
	/** How many times in a row the cat noticed its perch was off the screen. */
	missed: number
	/** Tells the cats apart: 0, 1 or 2. */
	order: number
	/** The page element the cat sits on. */
	perch: object | null
	/** How far along the perch the cat is, measured from the perch's left end. */
	spot: number
	x: number
	y: number
}

/** The top edge of something a cat can sit on. */
export type Perch = { key: object, left: number, top: number, width: number }

export type Point = { x: number, y: number }

/** Something a cat's body must not cover. A tail may hang over a picture, but never over text. */
export type Wall = Box & { isPicture: boolean }

/** What the cats know about the page. */
export type World = {
	cats: readonly Cat[]
	isNapping: boolean
	/** The visitor asked for less motion. */
	isStill: boolean
	isTyping: boolean
	mouse: Point & { movedAt: number } | null
	now: number
	perches: readonly Perch[]
	/** The width and height of a cat's picture. */
	size: number
	/** The part of the page on the screen. */
	view: { bottom: number, top: number }
	walls: readonly Wall[]
}
