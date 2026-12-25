// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { isNapping } from "@/shared/catNap"
import { prefersStillness } from "@/shared/motion"
import { limit } from "@/shared/numbers"
import { carry, drop } from "./catCarry"
import { createMind, think } from "./catMind"
import { createCat, move, pet } from "./catMoves"
import { choosePose } from "./catPoses"
import { feet } from "./catRules"
import { createThings, placeThings, type NamedThing } from "./catThings"
import type { Cat, Fight, Traits, World } from "./catTypes"
import { readPage } from "./readPage"
import { watchCarry } from "./watchCarry"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** The picture of a fight: how large it is compared to a cat's picture, and where the ground is in it. */
const cloud = { ground: 0.69, scale: 1.55 }

const secondsBetweenThoughts = 0.25

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** The page elements that show one cat. */
export type CatElements = {
	button: HTMLElement
	frame: HTMLElement
	picture: HTMLElement
	traits: Traits
}

/** Every page element that startCats moves around. */
export type LayerElements = {
	cats: readonly CatElements[]
	cloud: HTMLElement
	/** The litter box and the bowls, in the order of createThings. */
	things: readonly HTMLElement[]
}

export type CatControls = {
	/** Pets a cat by its number. */
	pet: (order: number) => void
	/** Stops everything. */
	stop: () => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Brings the cats to life. This connects their behavior to the real page and draws every frame.
 *
 * @param layer - The layer the cats are in, which covers the whole page
 * @param elements - The elements for the cats and their things
 * @returns The controls
 */
export function startCats(layer: HTMLElement, elements: LayerElements): CatControls {
	const cats = elements.cats.map(({ traits }, order) => createCat(order, traits))
	const listening = new AbortController()
	const mind = createMind()
	const things = createThings()
	const world: World = {
		cats,
		fight: null,
		isNapping: isNapping(),
		isStill: prefersStillness(),
		isTyping: false,
		mouse: null,
		now: 0,
		things,
		...readPage(layer)
	}
	let frame = 0
	let lastFrame = performance.now()
	let nextThought = 0

	const _draw = (time: number) => {
		// A hidden tab pauses the frames, so a long gap counts as a short one.
		const elapsed = Math.min(0.05, (time - lastFrame) / 1000)
		lastFrame = time
		world.now += elapsed
		if (world.now >= nextThought) {
			nextThought = world.now + secondsBetweenThoughts
			Object.assign(world, readPage(layer), {
				isNapping: isNapping(),
				isStill: prefersStillness(),
				isTyping: Boolean(document.querySelector("input:focus, textarea:focus"))
			})
			for (const [order, { button }] of elements.cats.entries())
				Object.assign(cats[order] || {}, { isFocused: button.matches(":focus-visible") })
			placeThings(things, world, Math.random)
			think(mind, world, Math.random)
		}
		for (const [order, cat] of cats.entries()) {
			const element = elements.cats[order]
			move(cat, elapsed, world)
			if (element) show(cat, element, world)
		}
		for (const [column, thing] of things.entries()) {
			const element = elements.things[column]
			if (element) showThing(thing, element, column, world)
		}
		showFight(world.fight, elements.cloud, world)
		frame = requestAnimationFrame(_draw)
	}

	const _followMouse = ({ clientX, clientY, pointerType }: PointerEvent) => {
		if (pointerType === "touch") return
		const page = layer.getBoundingClientRect()
		world.mouse = { movedAt: world.now, x: clientX - page.left, y: clientY - page.top }
	}

	for (const [order, { button }] of elements.cats.entries()) {
		const cat = cats[order]
		if (cat) watchCarry(button, {
			onCarry: (clientX, clientY) => {
				const page = layer.getBoundingClientRect()
				carry(cat, { x: clientX - page.left, y: clientY - page.top }, world)
			},
			onDrop: () => drop(cat, mind, world)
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
		}
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Shows a cat in its place, with the right picture.
 *
 * @param cat - The cat
 * @param elements - Its page elements
 * @param world - The page
 */
function show(cat: Cat, { button, frame, picture }: CatElements, world: World) {
	const { column, isFlipped, row } = choosePose(cat, world)
	const isFighting = cat.act === "fight"
	const isHeld = cat.act === "held"
	const isMoving = Boolean(cat.jump) || cat.goal !== null || isFighting
	const layer = isHeld ? "1" : "auto"
	const opacity = isFighting ? "0" : "1"
	const pointerEvents = isMoving ? "none" : "auto"
	const mirror = isFlipped ? "-1 1" : "none"
	const left = (cat.x - world.size / 2).toFixed(1)
	const top = (cat.y - world.size * feet).toFixed(1)
	frame.hidden = cat.isHidden
	frame.toggleAttribute("data-held", isHeld)
	frame.style.height = `${world.size}px`
	frame.style.opacity = opacity
	frame.style.translate = `${left}px ${top}px`
	frame.style.width = `${world.size}px`
	frame.style.zIndex = layer
	picture.style.backgroundPosition = `${column / 7 * 100}% ${row / 6 * 100}%`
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
 * Shows a bowl or the litter box in its place.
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
	const width = world.size * thing.scale
	const x = perch.left + thing.share * perch.width - width / 2
	const y = perch.top - width * thing.ground
	element.style.backgroundPosition = `${column * 50}% 0`
	element.style.height = `${width}px`
	element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
	element.style.width = `${width}px`
}
