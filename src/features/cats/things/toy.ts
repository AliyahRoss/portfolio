// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Point } from "@/features/cats/world/world"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// The names are also read out loud by screen readers.
export enum ToyName {
	feather = "feather",
	mouse = "toy mouse",
	yarn = "yarn ball"
}

export enum ToyState {
	away = "away", // It isn't on the page yet.
	flying = "flying",
	held = "held",
	lost = "lost", // It fell off the screen, and drops back in from the top.
	resting = "resting"
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Something the cats and the visitor can play with.
export class Toy {
	angle = 0 // How far it's turned, in degrees.
	perch: object | null = null // The page element it lies on.
	spot = 0 // How far along the perch it is.
	vx = 0 // Its speed to the right, in pixels per second.
	vy = 0 // Its speed down.
	x = 0 // The middle of the toy.
	y = 0 // The ground below it.

	hand: Point | null = null // Where the visitor's hand is, while it holds the toy.
	interestingUntil = 0 // A toy that the visitor just touched is interesting until this time, even if it lies still.

	seenAt = 0 // When it was last on the screen.
	state = ToyState.away

	constructor(
		readonly name: ToyName,
		readonly friction: number, // How quickly it stops rolling.
		// From the middle of the toy down to the ground, compared to the size of a cat's picture.
		readonly lift: number,
		readonly rolls: boolean // A ball turns as it moves.
	) {}
}

/**
 * @param name - What it is
 * @param friction - How quickly it stops rolling
 * @param lift - From its middle down to the ground, compared to the size of a cat's picture
 * @param rolls - Whether it turns as it moves
 * @returns The toy
 */
export function newToy(name: ToyName, friction: number, lift: number, rolls: boolean) {
	return new Toy(name, friction, lift, rolls)
}
