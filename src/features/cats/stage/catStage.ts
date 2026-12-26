// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { newCat, type Cat, type Traits } from "@/features/cats/cat/cat"
import { carry, drop } from "@/features/cats/cat/catCarry"
import { move, pet } from "@/features/cats/cat/catMoves"
import { think } from "@/features/cats/mind/catMind"
import { newMind } from "@/features/cats/mind/mind"
import { createThings, placeThings } from "@/features/cats/things/catThings"
import { createToys, letGo, moveToy, pickUp, placeToys, tossToy } from "@/features/cats/things/catToys"
import type { Thing } from "@/features/cats/things/thing"
import type { Toy } from "@/features/cats/things/toy"
import { newWorld, type World } from "@/features/cats/world/world"
import { prefersStillness } from "@/shared/browser/motion"
import { isCovered } from "@/shared/browser/pageCover"
import { isNapping } from "@/shared/cats/catNap"
import type { Outfit } from "@/shared/cats/outfit"
import { newCatPicture, type CatPicture } from "./catPicture"
import { drawCat, drawFight, drawThing, drawToy } from "./drawStage"
import { measurePage } from "./readPage"
import { watchCarry } from "./watchCarry"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const longestFrame = 0.05 // A hidden tab pauses the frames, so a longer gap than this counts as this many seconds.

const secondsBetweenThoughts = 0.25

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Brings the cats to life. This connects their behavior to the real page and draws every frame.
export class CatStage {
	private readonly cats: readonly Cat[]
	private readonly mind = newMind()
	private readonly pictures: readonly CatPicture[]
	private readonly things: readonly Thing[] = createThings()
	private readonly toys: readonly Toy[] = createToys()
	private readonly world: World

	private readonly elements: LayerElements
	private readonly layer: HTMLElement
	private readonly listening = new AbortController() // Stops listening to the visitor.

	private frame = 0 // The next frame that the browser will ask for.
	private lastFrame = 0
	private nextThought = 0
	private pathname = ""

	constructor(layer: HTMLElement, elements: LayerElements) {
		this.cats = elements.cats.map(({ traits }, order) => newCat(order, traits))
		this.elements = elements
		this.layer = layer
		this.pictures = elements.cats.map(({ picture }) => newCatPicture(picture))
		this.world = newWorld(this.cats, this.things, this.toys)
	}

	/**
	 * @param order - The number of the cat
	 */
	pet(order: number) {
		const cat = this.cats[order]
		if (cat) pet(cat, this.world.now)
	}

	start() {
		const { signal } = this.listening
		this.lastFrame = performance.now()
		this.measure()
		this.watchCats()
		this.watchToys()
		addEventListener("pointermove", (event) => this.followMouse(event), { passive: true, signal })
		this.askForFrame()
	}

	stop() {
		cancelAnimationFrame(this.frame)
		this.listening.abort()
		for (let i = 0, len = this.pictures.length; i < len; i++) this.pictures[i].stop()
	}

	/**
	 * @param order - The number of the toy
	 */
	toss(order: number) {
		const toy = this.toys[order]
		this.endGame()
		if (toy) tossToy(toy, this.world, Math.random)
	}

	private askForFrame() {
		this.frame = requestAnimationFrame((time) => this.draw(time))
	}

	/**
	 * @param time - The time in milliseconds
	 */
	private draw(time: number) {
		const { elements, world } = this
		const elapsed = Math.min(longestFrame, (time - this.lastFrame) / 1000)
		this.lastFrame = time
		// Nobody sees the cats behind a popup or a game, so they wait
		if (isCovered()) {
			this.askForFrame()
			return
		}
		world.now += elapsed
		// On a new page the cats don't wait
		if (world.now >= this.nextThought || location.pathname !== this.pathname) this.think()
		this.drawCats(elapsed)
		for (let i = 0, len = this.things.length; i < len; i++) {
			const thing = this.things[i]
			const element = elements.things[i]
			if (element) drawThing(thing, element, i, world)
		}
		for (let i = 0, len = this.toys.length; i < len; i++) {
			const toy = this.toys[i]
			const element = elements.toys[i]
			moveToy(toy, elapsed, world)
			if (element) drawToy(toy, element, i, world)
		}
		drawFight(world.fight, elements.cloud, world)
		this.askForFrame()
	}

	/**
	 * @param elapsed - The time since the last frame, in seconds
	 */
	private drawCats(elapsed: number) {
		for (let i = 0, len = this.cats.length; i < len; i++) {
			const cat = this.cats[i]
			const element = this.elements.cats[i]
			const picture = this.pictures[i]
			move(cat, elapsed, this.world)
			if (element && picture) drawCat(cat, element, picture, this.world)
		}
	}

	// Lets the closest cat play next, which may be another one than before.
	private endGame() {
		this.mind.game = null
		this.mind.playAfter = 0
	}

	/**
	 * @param clientX - How far it is from the left of the screen
	 * @param clientY - How far it is from the top of the screen
	 * @returns The place, from the top left of the page
	 */
	private findOnPage(clientX: number, clientY: number) {
		const page = this.layer.getBoundingClientRect()
		return { x: clientX - page.left, y: clientY - page.top }
	}

	/**
	 * Remembers where the cursor is. A finger doesn't count.
	 *
	 * @param event - The movement
	 */
	private followMouse({ clientX, clientY, pointerType }: PointerEvent) {
		if (pointerType === "touch") return
		this.world.mouse = { ...this.findOnPage(clientX, clientY), movedAt: this.world.now }
	}

	private measure() {
		const { cats, elements, layer, world } = this
		measurePage(layer, world)
		world.isNapping = isNapping()
		world.isStill = prefersStillness()
		world.isTyping = Boolean(document.querySelector("input:focus, textarea:focus"))
		for (let i = 0, len = cats.length; i < len; i++) {
			const cat = cats[i]
			const element = elements.cats[cat.order]
			cat.isFocused = Boolean(element) && Boolean(element && element.button.matches(":focus-visible"))
		}
	}

	private think() {
		this.pathname = location.pathname
		this.nextThought = this.world.now + secondsBetweenThoughts
		this.measure()
		placeThings(this.things, this.world, Math.random)
		placeToys(this.toys, this.world, Math.random)
		think(this.mind, this.world, Math.random)
	}

	private watchCats() {
		const _watch = (cat: Cat, button: HTMLElement) => watchCarry(button, {
			onCarry: (clientX, clientY) => carry(cat, this.findOnPage(clientX, clientY), this.world),
			onDrop: () => drop(cat, this.mind, this.world)
		}, this.listening.signal)

		const cats = this.elements.cats
		for (let i = 0, len = cats.length; i < len; i++) {
			const { button } = cats[i]
			const cat = this.cats[i]
			if (cat) _watch(cat, button)
		}
	}

	private watchToys() {
		const _drop = (toy: Toy) => {
			this.endGame()
			letGo(toy, this.world.now)
		}
		const _watch = (toy: Toy, button: HTMLElement) => watchCarry(button, {
			onCarry: (clientX, clientY) => pickUp(toy, this.findOnPage(clientX, clientY)),
			onDrop: () => _drop(toy)
		}, this.listening.signal)

		const toys = this.elements.toys
		for (let i = 0, len = toys.length; i < len; i++) {
			const button = toys[i]
			const toy = this.toys[i]
			if (toy) _watch(toy, button)
		}
	}
}

/**
 * Creates the stage for the cats. Nothing happens until it starts.
 *
 * @param layer - The layer the cats are in, which covers the whole page
 * @param elements - The elements for the cats, their things and their toys
 * @returns The stage
 */
export function newCatStage(layer: HTMLElement, elements: LayerElements) {
	return new CatStage(layer, elements)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// The page elements that show one cat.
export type CatElements = {
	button: HTMLElement
	frame: HTMLElement
	outfits: Partial<Record<Outfit, string>> // The addresses of its pictures in other clothes.
	picture: HTMLCanvasElement
	sprites: string // The address of its pictures without clothes.
	traits: Traits
}

// Every page element that moves around.
export type LayerElements = {
	cats: readonly CatElements[]
	cloud: HTMLElement
	things: readonly HTMLElement[] // The litter box and the bowls, in the order of createThings.
	toys: readonly HTMLElement[] // The toys, in the order of createToys.
}
