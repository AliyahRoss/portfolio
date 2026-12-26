// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type Act =
	| "bat"
	| "belly"
	| "climb"
	| "cuddle"
	| "disrobe"
	| "dress"
	| "fall"
	| "fight"
	| "glare"
	| "groom"
	| "growl"
	| "held"
	| "hiss"
	| "jump"
	| "land"
	| "loaf"
	| "nap"
	| "nuzzle"
	| "patty"
	| "robe"
	| "run"
	| "sit"
	| "stretch"
	| "sulk"
	| "toss"
	| "undress"
	| "walk"
	| "wash"
	| "wiggle"

export type Box = { bottom: number, left: number, right: number, top: number }

/** Every distance is in pixels from the top left of the page, and every time is in seconds. */
export type Cat = {
	act: Act
	actEnd: number
	actStart: number
	direction: -1 | 1
	/** Where on the perch the cat is walking to. */
	goal: number | null
	isChasing: boolean
	/** Someone reached this cat with the keyboard, so it waits to be petted. */
	isFocused: boolean
	/** It's busy with another cat that it gets along with. */
	isFriendly: boolean
	/** There's nowhere to sit, so the cat isn't shown. */
	isHidden: boolean
	/** The cat sleeps in the small place that the page has for one cat. */
	isInNook: boolean
	/** Someone put the cat here, so it stays, even in front of text. */
	isPlaced: boolean
	jump: Jump | null
	/** How many times in a row the cat noticed its perch was off the screen. */
	missed: number
	/** Where someone let go of the cat, if nothing was below it to land on. Only this cat can stand there. */
	ledge: Perch | null
	/** Tells the cats apart: 0, 1 or 2. */
	order: number
	/** What the cat wears or feels. It changes when the cat gets to a place with another outfit. */
	outfit: Outfit | null
	/** The page element the cat sits on. */
	perch: object | null
	/** How large the cat is, compared to its normal size. It's smaller in a nook. */
	scale: number
	/** How far along the perch the cat is, measured from the perch's left end. */
	spot: number
	traits: Traits
	x: number
	y: number
}

/** Two cats in a cloud of dust. */
export type Fight = { cats: readonly [Cat, Cat], end: number, start: number }

export type Jump = {
	duration: number
	from: Point
	height: number
	/** What the cat does after it lands. */
	next: Act
	start: number
}

/** A small place where one cat can sleep, like the space inside a letter. */
export type Nook = {
	key: object
	/** The size of a cat's picture that fits. */
	size: number
	x: number
	y: number
}

/** Graduates wear a cap and gown, scholars stand up with glasses and a book, and hungry cats beg. */
export type Outfit = "graduate" | "hungry" | "scholar"

/** The top edge of something a cat can sit on. */
export type Perch = {
	key: object
	left: number
	outfit: Outfit | null
	/** The number of the only cat that may sit here, if it belongs to one. */
	owner: number | null
	top: number
	width: number
}

export type Point = { x: number, y: number }

/** Something that belongs to the cats, like a bowl. */
export type Thing = {
	/** The page element it stands on. */
	perch: object | null
	/** Half of its width, compared to the size of a cat's picture. */
	reach: number
	/** How far along the perch it is, from 0 to 1. */
	share: number
}

/** Something the cats and the visitor can play with. */
export type Toy = {
	/** How far it's turned, in degrees. */
	angle: number
	/** How quickly it stops rolling. */
	friction: number
	/** Where the visitor's hand is, while it holds the toy. */
	hand: Point | null
	/** A toy that the visitor just touched is interesting until this time, even if it lies still. */
	interestingUntil: number
	/** From the middle of the toy down to the ground, compared to the size of a cat's picture. */
	lift: number
	name: string
	/** The page element it lies on. */
	perch: object | null
	/** A ball turns as it moves. */
	rolls: boolean
	/** When it was last on the screen. */
	seenAt: number
	/** How far along the perch it is. */
	spot: number
	state: ToyState
	/** Its speed, in pixels per second. */
	vx: number
	vy: number
	/** The middle of the toy, and the ground below it. */
	x: number
	y: number
}

/** A toy that isn't on the page yet is away. One that fell off the screen is lost, and drops back in from the top. */
export type ToyState = "away" | "flying" | "held" | "lost" | "resting"

/** What makes each cat different. */
export type Traits = {
	/** The tail hangs below the perch when the cat sits. */
	hasLongTail: boolean
	/** Gets angry when another cat comes too close. */
	isGrumpy: boolean
	/** Where people pick the cat up, from the top of its picture. */
	scruff: number
}

/** Something a cat's body must not cover. A tail may hang over a picture, but never over text. */
export type Wall = Box & { isPicture: boolean }

/** What the cats know about the page. */
export type World = {
	cats: readonly Cat[]
	fight: Fight | null
	isNapping: boolean
	/** The visitor asked for less motion. */
	isStill: boolean
	isTyping: boolean
	mouse: Point & { movedAt: number } | null
	nook: Nook | null
	now: number
	perches: readonly Perch[]
	/** The width and height of a cat's picture. */
	size: number
	things: readonly Thing[]
	toys: readonly Toy[]
	/** The part of the page on the screen. */
	view: { bottom: number, top: number }
	walls: readonly Wall[]
	/** The width of the page. */
	width: number
}
