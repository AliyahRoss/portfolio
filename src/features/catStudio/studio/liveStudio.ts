// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { petTime } from "@/features/catStudio/cat/catActor"
import type { MotionName } from "@/features/catStudio/motions/catMotions"
import { watchGestures } from "@/shared/browser/gestures"
import { prefersStillness } from "@/shared/browser/motion"
import type { CatName } from "@/shared/cats/catName"
import { limit } from "@/shared/helpers/numbers"
import { slide, zoomAt } from "@/shared/models/pictureZoom"
import { Signal, listenFor, sendSignal } from "@/shared/site/signals"
import { newStudioView, type StudioView, type View } from "./studioView"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const center = { x: 0.5, y: 0.5 }
const firstPitch = -0.11 // Where the camera starts: a little below the cat, because that's how cats see it.
// How far the camera goes down and up, in radians.
const leastPitch = -0.4
const mostPitch = 1.1

// How far the cat turns for each pixel that someone drags it, in radians.
const dragTurn = { across: 0.01, down: 0.005 }
const step = Math.PI / 8 // How far one press of an arrow turns the cat, in radians.
const wheelZoom = 0.0016 // How much each step of the mouse wheel zooms.
const zoomStep = 1.4

const longestFrame = 0.05 // A longer gap between two pictures counts as this many seconds.
const wakeTime = 0.2 // Without motion, the picture is still drawn for this long after something changes, in seconds.

const label = "One of my kitties in 3D. The left and right arrow keys turn it, up and down tip the view, and plus and minus "
	+ "zoom. Enter pets it."

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Shows one cat at a time in 3D and connects it to the mouse, touch and keyboard.
export class LiveStudio {
	private readonly canvas = createCanvas()
	private readonly events: StudioEvents
	private readonly isStill = prefersStillness()
	private readonly stage: HTMLElement
	private readonly studio: StudioView = newStudioView(this.canvas)

	private busyUntil = 1 // Without motion, nothing is drawn after this time.
	private frame = 0
	private isOnScreen = true
	private lastDraw = 0
	private readonly started = performance.now()

	private mouse = 0 // Where the mouse is, from -1 on the left to 1 on the right.
	private view: View = { pitch: firstPitch, x: 0, y: 0, zoom: 1 }

	constructor(stage: HTMLElement, events: StudioEvents) {
		this.events = events
		this.stage = stage
	}

	/**
	 * @param motion - What the cat does next
	 */
	play(motion: MotionName) {
		this.studio.getCat().play(motion, this.readTime())
		this.resetZoom()
	}

	/**
	 * @param name - The cat to show
	 */
	show(name: CatName) {
		this.studio.show(name)
		this.resetZoom()
	}

	// Puts the cats on the page. They go away when the signal of their events says so.
	start() {
		const { canvas, events: { signal }, stage, studio } = this
		const resizing = new ResizeObserver(() => this.wake())
		const watcher = new IntersectionObserver((entries) => {
			const latest = entries.at(-1)
			this.isOnScreen = !latest || latest.isIntersecting
		})
		this.watchVisitor()
		signal.addEventListener("abort", () => {
			cancelAnimationFrame(this.frame)
			resizing.disconnect()
			watcher.disconnect()
			studio.dispose()
			canvas.remove()
		})
		stage.append(canvas)
		resizing.observe(stage)
		watcher.observe(stage)
		this.draw()
	}

	private draw() {
		const { isStill, mouse, view } = this
		this.frame = requestAnimationFrame(() => this.draw())
		const now = this.readTime()
		const isResting = isStill && now > this.busyUntil
		if (!this.isOnScreen || isResting) return
		this.studio.draw(view, { isStill, mouse, now, passed: Math.min(longestFrame, now - this.lastDraw) })
		this.lastDraw = now
	}

	/**
	 * @param next - How to look at the cat
	 */
	private look(next: View) {
		this.view = next
		this.wake()
	}

	/**
	 * @param clientX - How far across the screen
	 * @param clientY - How far down the screen
	 * @returns The place on the canvas, from 0 to 1 across and down
	 */
	private measure(clientX: number, clientY: number) {
		const { height, left, top, width } = this.canvas.getBoundingClientRect()
		return { x: (clientX - left) / width, y: (clientY - top) / height }
	}

	/**
	 * @param event - The key
	 */
	private onKeyDown(event: KeyboardEvent) {
		const { altKey, ctrlKey, key, metaKey } = event
		if (altKey || ctrlKey || metaKey || !this.useKey(key)) return
		event.preventDefault()
	}

	/**
	 * When there's nothing left to zoom out of, the wheel scrolls the page, if it's too long for the screen.
	 *
	 * @param event - The turn of the wheel
	 */
	private onWheel(event: WheelEvent) {
		const isOver = this.view.zoom === 1 && event.deltaY > 0
		if (isOver) return
		event.preventDefault()
		const spot = this.measure(event.clientX, event.clientY)
		this.look(zoomAt(this.view, Math.exp(-event.deltaY * wheelZoom), spot))
	}

	private pet() {
		const cat = this.studio.getCat()
		cat.pet(this.readTime())
		this.busyUntil = this.readTime() + petTime + wakeTime
		this.events.onPet(cat.name)
		sendSignal(Signal.catPet, cat.name)
	}

	/**
	 * @returns The time since the start, in seconds
	 */
	private readTime() {
		return (performance.now() - this.started) / 1000
	}

	private resetZoom() {
		this.look({ ...this.view, x: 0, y: 0, zoom: 1 })
	}

	/**
	 * @param by - How far the camera goes down, in radians
	 */
	private tip(by: number) {
		this.look({ ...this.view, pitch: limit(this.view.pitch + by, leastPitch, mostPitch) })
	}

	/**
	 * @param by - How far to turn the cat, in radians
	 */
	private turn(by: number) {
		this.studio.getCat().turn(by)
		this.wake()
	}

	/**
	 * @param key - The name of a key
	 * @returns Whether the studio uses it
	 */
	private useKey(key: string) {
		switch (key) {
			case "ArrowDown": this.tip(step / 2); break
			case "ArrowLeft": this.turn(-step); break
			case "ArrowRight": this.turn(step); break
			case "ArrowUp": this.tip(step / -2); break
			case "+":
			case "=": this.look(zoomAt(this.view, zoomStep, center)); break
			case "-": this.look(zoomAt(this.view, 1 / zoomStep, center)); break
			case "Enter": this.pet(); break
			default: return false
		}
		return true
	}

	// Without motion, the cat is only drawn again when something changes.
	private wake() {
		this.busyUntil = this.readTime() + wakeTime
	}

	private watchVisitor() {
		const { canvas, events: { signal }, studio } = this
		watchGestures(canvas, {
			onHover: (x, y) => {
				this.mouse = this.measure(x, y).x * 2 - 1
				canvas.style.cursor = "grab"
			},
			onPinch: (growth, middle, moved) => {
				const { clientHeight, clientWidth } = canvas
				const next = slide(this.view, moved.x / clientWidth, moved.y / clientHeight)
				this.look(zoomAt(next, growth, this.measure(middle.x, middle.y)))
			},
			onPress: (clientX, clientY) => {
				const { x, y } = this.measure(clientX, clientY)
				if (studio.isCatAt(x, y)) this.pet()
			},
			onTurn: (across, down) => {
				this.turn(across * dragTurn.across)
				this.tip(down * dragTurn.down)
			}
		}, signal)
		canvas.addEventListener("keydown", (event) => this.onKeyDown(event), { signal })
		canvas.addEventListener("wheel", (event) => this.onWheel(event), { passive: false, signal })
		listenFor(Signal.catCall, () => this.pet(), signal)
	}
}

/**
 * @param stage - The element to fill
 * @param events - What to do when something happens
 * @returns The studio, which isn't on the page yet
 */
export function newLiveStudio(stage: HTMLElement, events: StudioEvents) {
	return new LiveStudio(stage, events)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type StudioEvents = {
	onPet: (name: CatName) => void // The visitor petted a cat.
	signal: AbortSignal // Stops everything.
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The canvas
 */
function createCanvas() {
	const canvas = document.createElement("canvas")
	canvas.setAttribute("aria-label", label)
	canvas.setAttribute("role", "application")
	canvas.tabIndex = 0
	return canvas
}
