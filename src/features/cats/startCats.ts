// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { isNapping } from "@/shared/catNap"
import { prefersStillness } from "@/shared/motion"
import { limit } from "@/shared/numbers"
import { carry, drop } from "./catCarry"
import { createMind, think } from "./catMind"
import { createCat, move, pet } from "./catMoves"
import { createCatPicture, type CatPicture } from "./catPicture"
import { choosePose } from "./catPoses"
import { feet, findPerch } from "./catRules"
import { createThings, placeThings, type NamedThing } from "./catThings"
import { createToys, letGo, moveToy, placeToys, tossToy, toyScale } from "./catToys"
import type { Cat, Fight, Outfit, Toy, Traits, World } from "./catTypes"
import { readPage } from "./readPage"
import { watchCarry } from "./watchCarry"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The picture of a fight: how large it is compared to a cat's picture, and where the ground is in it. */
const cloud = { ground: 0.69, scale: 1.55 }

/** The last picture of the things. */
const emptyBowl = 3

const secondsBetweenThoughts = 0.25

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** The page elements that show one cat. */
export type CatElements = {
	button: HTMLElement
	frame: HTMLElement
	/** The addresses of its pictures in other clothes, and without them. */
	outfits: Partial<Record<Outfit, string>>
	picture: HTMLCanvasElement
	sprites: string
	traits: Traits
}

/** Every page element that startCats moves around. */
export type LayerElements = {
	cats: readonly CatElements[]
	cloud: HTMLElement
	/** The litter box and the bowls, in the order of createThings. */
	things: readonly HTMLElement[]
	/** The toys, in the order of createToys. */
	toys: readonly HTMLElement[]
}

export type CatControls = {
	/** Pets a cat by its number. */
	pet: (order: number) => void
	/** Stops everything. */
	stop: () => void
	/** Tosses a toy up by its number. */
	toss: (order: number) => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Brings the cats to life. This connects their behavior to the real page and draws every frame.
 *
 * @param layer - The layer the cats are in, which covers the whole page
 * @param elements - The elements for the cats, their things and their toys
 * @returns The controls
 */
export function startCats(layer: HTMLElement, elements: LayerElements): CatControls {
	const cats = elements.cats.map(({ traits }, order) => createCat(order, traits))
	const listening = new AbortController()
	const pictures = elements.cats.map(({ picture }) => createCatPicture(picture))
	const mind = createMind()
	const things = createThings()
	const toys = createToys()
	const world: World = {
		cats,
		fight: null,
		isNapping: isNapping(),
		isStill: prefersStillness(),
		isTyping: false,
		mouse: null,
		now: 0,
		things,
		toys,
		...readPage(layer)
	}
	let frame = 0
	let lastFrame = performance.now()
	let nextThought = 0
	let pathname = ""
	let width = 0

	const _draw = (time: number) => {
		// A hidden tab pauses the frames, so a long gap counts as a short one.
		const elapsed = Math.min(0.05, (time - lastFrame) / 1000)
		lastFrame = time
		world.now += elapsed
		// On a new page the cats don't wait
		const isNewPage = location.pathname !== pathname
		if (world.now >= nextThought || isNewPage) {
			pathname = location.pathname
			nextThought = world.now + secondsBetweenThoughts
			Object.assign(world, readPage(layer), {
				isNapping: isNapping(),
				isStill: prefersStillness(),
				isTyping: Boolean(document.querySelector("input:focus, textarea:focus"))
			})
			// A spot in the middle of a page means nothing on another page, or after everything moved
			const isNewPlace = isNewPage || width !== world.width
			width = world.width
			const movedCats = isNewPlace ? cats : []
			for (const cat of movedCats) cat.ledge = null
			for (const [order, { button }] of elements.cats.entries())
				Object.assign(cats[order] || {}, { isFocused: button.matches(":focus-visible") })
			placeThings(things, world, Math.random)
			placeToys(toys, world, Math.random)
			think(mind, world, Math.random)
		}
		for (const [order, cat] of cats.entries()) {
			const element = elements.cats[order]
			const picture = pictures[order]
			move(cat, elapsed, world)
			if (element && picture) show(cat, element, picture, world)
		}
		for (const [column, thing] of things.entries()) {
			const element = elements.things[column]
			if (element) showThing(thing, element, column, world)
		}
		for (const [column, toy] of toys.entries()) {
			const element = elements.toys[column]
			moveToy(toy, elapsed, world)
			if (element) showToy(toy, element, column, world)
		}
		showFight(world.fight, elements.cloud, world)
		frame = requestAnimationFrame(_draw)
	}

	const _findOnPage = (clientX: number, clientY: number) => {
		const page = layer.getBoundingClientRect()
		return { x: clientX - page.left, y: clientY - page.top }
	}

	const _followMouse = ({ clientX, clientY, pointerType }: PointerEvent) => {
		if (pointerType === "touch") return
		world.mouse = { ..._findOnPage(clientX, clientY), movedAt: world.now }
	}

	for (const [order, { button }] of elements.cats.entries()) {
		const cat = cats[order]
		if (cat) watchCarry(button, {
			onCarry: (clientX, clientY) => carry(cat, _findOnPage(clientX, clientY), world),
			onDrop: () => drop(cat, mind, world)
		}, listening.signal)
	}
	for (const [order, element] of elements.toys.entries()) {
		const toy = toys[order]
		if (toy) watchCarry(element, {
			onCarry: (clientX, clientY) => {
				Object.assign(toy, { hand: _findOnPage(clientX, clientY), perch: null, state: "held" })
			},
			onDrop: () => {
				// The closest cat gets to play, which may be another one than before
				mind.game = null
				mind.playAfter = 0
				letGo(toy, world.now)
			}
		}, listening.signal)
	}
	addEventListener("pointermove", _followMouse, { passive: true, signal: listening.signal })
	frame = requestAnimationFrame(_draw)

	return {
		pet: (order) => {
			const cat = cats[order]
			if (cat) pet(cat, world.now)
		},
		stop: () => {
			cancelAnimationFrame(frame)
			listening.abort()
			for (const picture of pictures) picture.stop()
		},
		toss: (order) => {
			const toy = toys[order]
			mind.game = null
			mind.playAfter = 0
			if (toy) tossToy(toy, world, Math.random)
		}
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds how far a climbing cat leans. Its head points up on the way down too, because cats climb down backward.
 *
 * @param cat - The cat
 * @returns The angle in degrees
 */
function findLean({ act, jump, x, y }: Cat) {
	if (act !== "climb" || !jump) return 0
	const across = x - jump.from.x
	const down = y - jump.from.y
	if (!down) return 0
	return limit(Math.atan(-across / down) * 180 / Math.PI, -50, 50)
}

/**
 * Shows a cat in its place, with the right picture.
 *
 * @param cat - The cat
 * @param elements - Its page elements
 * @param drawing - Draws it
 * @param world - The page
 */
function show(cat: Cat, elements: CatElements, drawing: CatPicture, world: World) {
	const { button, frame, outfits, picture, sprites } = elements
	const clothes = (cat.outfit && outfits[cat.outfit]) || sprites
	const perch = findPerch(cat, world.perches)
	const nextClothes = (perch && perch.outfit && outfits[perch.outfit]) || sprites
	const pose = choosePose(cat, world)
	const isDrawn = drawing.show(clothes, pose)
	const isFighting = cat.act === "fight"
	const facing = cat.direction < 0 ? "left" : "right"
	const isHeld = cat.act === "held"
	const isMoving = Boolean(cat.jump) || cat.goal !== null || isFighting
	const layer = isHeld ? "1" : "auto"
	const opacity = isFighting ? "0" : "1"
	const pointerEvents = isMoving ? "none" : "auto"
	const mirror = pose.isFlipped ? "-1 1" : "none"
	const size = world.size * cat.scale
	const left = (cat.x - size / 2).toFixed(1)
	const top = (cat.y - size * feet).toFixed(1)
	const isStanding = !cat.jump && !isHeld && !cat.isInNook
	frame.hidden = cat.isHidden || !isDrawn
	frame.dataset.facing = facing
	frame.dataset.mood = cat.act
	frame.dataset.wears = cat.outfit || ""
	frame.toggleAttribute("data-held", isHeld)
	frame.toggleAttribute("data-standing", isStanding)
	frame.style.height = `${size}px`
	frame.style.opacity = opacity
	frame.style.translate = `${left}px ${top}px`
	frame.style.width = `${size}px`
	frame.style.zIndex = layer
	drawing.prepare(nextClothes)
	picture.dataset.picture = clothes
	picture.style.rotate = `${findLean(cat).toFixed(1)}deg`
	picture.style.scale = mirror
	// A moving cat lets clicks through to the page behind it.
	button.style.pointerEvents = pointerEvents
}

/**
 * Shows the cloud of dust around two fighting cats. It pops up, shakes and fades away.
 *
 * @param fight - The fight, if there is one
 * @param element - The cloud
 * @param world - The page
 */
function showFight(fight: Fight | null, element: HTMLElement, { now, size }: World) {
	element.hidden = !fight
	if (!fight) return
	const { cats: [first, second], end, start } = fight
	const column = Math.floor((now - start) * 11) % 8
	const growth = limit((now - start) / 0.18, 0.3, 1) * (1 + Math.sin(now * 24) * 0.04)
	const width = size * cloud.scale
	const x = (first.x + second.x) / 2 - width / 2
	const y = (first.y + second.y) / 2 - width * cloud.ground
	element.style.backgroundPosition = `${column / 7 * 100}% 0`
	element.style.height = `${width}px`
	element.style.opacity = String(limit((end - now) / 0.25, 0, 1))
	element.style.rotate = `${Math.sin(now * 17) * 3}deg`
	element.style.scale = String(growth)
	element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
	element.style.width = `${width}px`
}

/**
 * Shows a bowl or the litter box in its place. Where the cats are hungry, the food is gone.
 *
 * @param thing - The thing
 * @param element - Its page element
 * @param column - Which picture it is
 * @param world - The page
 */
function showThing(thing: NamedThing, element: HTMLElement, column: number, world: World) {
	const perch = world.perches.find(({ key }) => key === thing.perch)
	element.hidden = !perch
	if (!perch) return
	const isEmpty = thing.name === "food" && perch.outfit === "hungry"
	const picture = isEmpty ? emptyBowl : column
	const width = world.size * thing.scale
	const x = perch.left + thing.share * perch.width - width / 2
	const y = perch.top - width * thing.ground
	element.style.backgroundPosition = `${picture / emptyBowl * 100}% 0`
	element.style.height = `${width}px`
	element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
	element.style.width = `${width}px`
}

/**
 * Shows a toy where it is right now.
 *
 * @param toy - The toy
 * @param element - Its button
 * @param column - Which picture it is
 * @param world - The page
 */
function showToy(toy: Toy, element: HTMLElement, column: number, { size }: World) {
	const isMoving = toy.state === "flying" || Math.abs(toy.vx) > 0
	const pointerEvents = isMoving && toy.state !== "held" ? "none" : "auto"
	const width = size * toyScale
	const x = toy.x - width / 2
	const y = toy.y - toy.lift * size - width / 2
	const mirror = !toy.rolls && toy.vx < 0 ? "-1 1" : "none"
	element.hidden = toy.state === "away" || toy.state === "lost"
	element.style.backgroundPosition = `${column * 50}% 0`
	element.style.height = `${width}px`
	element.style.pointerEvents = pointerEvents
	element.style.rotate = `${toy.angle.toFixed(1)}deg`
	element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
	element.style.width = `${width}px`
	// A toy that stopped keeps facing the way it went
	if (toy.vx) element.style.scale = mirror
}
