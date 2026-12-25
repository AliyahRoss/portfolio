// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { isNapping } from "@/shared/catNap"
import { createMind, think } from "./catMind"
import { createCat, move, pet } from "./catMoves"
import { choosePose } from "./catPoses"
import type { Cat, World } from "./catTypes"
import { readPage } from "./readPage"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Where a cat's feet are in its picture, from the top. */
const feet = 0.645

const secondsBetweenThoughts = 0.25

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** The page elements that show one cat. */
export type CatElements = {
	button: HTMLElement
	frame: HTMLElement
	hasLongTail: boolean
	picture: HTMLElement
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
 * @param elements - The elements for each cat, in order
 * @returns The controls
 */
export function startCats(layer: HTMLElement, elements: readonly CatElements[]): CatControls {
	const cats = elements.map(({ hasLongTail }, order) => createCat(order, hasLongTail))
	const listening = new AbortController()
	const mind = createMind()
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
	const world: World = {
		cats,
		isNapping: isNapping(),
		isStill: reducedMotion.matches,
		isTyping: false,
		mouse: null,
		now: 0,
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
				isStill: reducedMotion.matches,
				isTyping: Boolean(document.querySelector("input:focus, textarea:focus"))
			})
			for (const [order, { button }] of elements.entries())
				Object.assign(cats[order] || {}, { isHeld: button.matches(":focus-visible") })
			think(mind, world, Math.random)
		}
		for (const [order, cat] of cats.entries()) {
			const element = elements[order]
			move(cat, elapsed, world)
			if (element) show(cat, element, world)
		}
		frame = requestAnimationFrame(_draw)
	}

	const _followMouse = ({ clientX, clientY, pointerType }: PointerEvent) => {
		if (pointerType === "touch") return
		const page = layer.getBoundingClientRect()
		world.mouse = { movedAt: world.now, x: clientX - page.left, y: clientY - page.top }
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
	const isMoving = Boolean(cat.jump) || cat.goal !== null
	const pointerEvents = isMoving ? "none" : "auto"
	const mirror = isFlipped ? "-1 1" : "none"
	const left = (cat.x - world.size / 2).toFixed(1)
	const top = (cat.y - world.size * feet).toFixed(1)
	frame.hidden = cat.isHidden
	frame.style.height = `${world.size}px`
	frame.style.translate = `${left}px ${top}px`
	frame.style.width = `${world.size}px`
	picture.style.backgroundPosition = `${column / 7 * 100}% ${row / 5 * 100}%`
	picture.style.scale = mirror
	// A moving cat lets clicks through to the page behind it.
	button.style.pointerEvents = pointerEvents
}
