// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { watchGestures } from "@/shared/gestures"
import { prefersStillness } from "@/shared/motion"
import { limit } from "@/shared/numbers"
import { slide, zoomAt } from "@/shared/pictureZoom"
import { listenFor, sendSignal } from "@/shared/signals"
import { petTime } from "./catActor"
import type { CatName } from "./catLooks"
import type { MotionName } from "./catMotions"
import { createStudioView, type View } from "./studioView"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const center = { x: 0.5, y: 0.5 }
const label = "One of my kitties in 3D. The left and right arrow keys turn it, up and down tip the view, and plus and minus "
	+ "zoom. Enter pets it."

/** Where the camera starts: a little below the cat, because that's how cats see it. */
const firstPitch = -0.11

/** How far the camera goes down and up, in radians. */
const mostPitch = 1.1
const leastPitch = -0.4

/** How far one press of an arrow turns the cat, in radians. */
const step = Math.PI / 8
const zoomStep = 1.4

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type StudioControls = ReturnType<typeof startStudio>

export type StudioEvents = {
	/** The visitor petted a cat. */
	onPet: (name: CatName) => void
	/** Stops everything. */
	signal: AbortSignal
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Shows one cat at a time in 3D and connects it to the mouse, touch and keyboard.
 *
 * @param stage - The element to fill
 * @param events - What to do when something happens
 * @returns What the buttons under the cat can do
 */
export function startStudio(stage: HTMLElement, { onPet, signal }: StudioEvents) {
	const canvas = createCanvas()
	const { dispose, draw, getCat, isCatAt, show } = createStudioView(canvas)
	const isStill = prefersStillness()
	const started = performance.now()
	let busyUntil = 1
	let frame = 0
	let isOnScreen = true
	let last = 0
	let mouse = 0
	let view: View = { pitch: firstPitch, x: 0, y: 0, zoom: 1 }

	const _readTime = () => (performance.now() - started) / 1000
	const _draw = () => {
		frame = requestAnimationFrame(_draw)
		const now = _readTime()
		const isResting = isStill && now > busyUntil
		if (!isOnScreen || isResting) return
		draw(view, { isStill, mouse, now, passed: Math.min(0.05, now - last) })
		last = now
	}
	// Without motion, the cat is only drawn again when something changes
	const _wake = () => { busyUntil = _readTime() + 0.2 }
	const _look = (next: View) => {
		view = next
		_wake()
	}
	const _tip = (by: number) => _look({ ...view, pitch: limit(view.pitch + by, leastPitch, mostPitch) })
	const _turn = (by: number) => {
		getCat().turn(by)
		_wake()
	}
	const _pet = () => {
		const cat = getCat()
		cat.pet(_readTime())
		busyUntil = _readTime() + petTime + 0.2
		onPet(cat.name)
		sendSignal("catPet", cat.name)
	}
	const _measure = (clientX: number, clientY: number) => {
		const { height, left, top, width } = canvas.getBoundingClientRect()
		return { x: (clientX - left) / width, y: (clientY - top) / height }
	}

	const _onKeyDown = (event: KeyboardEvent) => {
		const { altKey, ctrlKey, key, metaKey } = event
		if (altKey || ctrlKey || metaKey) return
		switch (key) {
			case "ArrowDown": _tip(step / 2); break
			case "ArrowLeft": _turn(-step); break
			case "ArrowRight": _turn(step); break
			case "ArrowUp": _tip(step / -2); break
			case "+":
			case "=": _look(zoomAt(view, zoomStep, center)); break
			case "-": _look(zoomAt(view, 1 / zoomStep, center)); break
			case "Enter": _pet(); break
			default: return
		}
		event.preventDefault()
	}
	// When there's nothing left to zoom out of, the wheel scrolls the page, if it's too long for the screen
	const _onWheel = (event: WheelEvent) => {
		const isOver = view.zoom === 1 && event.deltaY > 0
		if (isOver) return
		event.preventDefault()
		_look(zoomAt(view, Math.exp(-event.deltaY * 0.0016), _measure(event.clientX, event.clientY)))
	}

	watchGestures(canvas, {
		onHover: (x, y) => {
			mouse = _measure(x, y).x * 2 - 1
			canvas.style.cursor = "grab"
		},
		onPinch: (growth, middle, moved) => {
			const { clientHeight, clientWidth } = canvas
			const next = slide(view, moved.x / clientWidth, moved.y / clientHeight)
			_look(zoomAt(next, growth, _measure(middle.x, middle.y)))
		},
		onPress: (clientX, clientY) => {
			const { x, y } = _measure(clientX, clientY)
			if (isCatAt(x, y)) _pet()
		},
		onTurn: (across, down) => {
			_turn(across * 0.01)
			_tip(down * 0.005)
		}
	}, signal)
	canvas.addEventListener("keydown", _onKeyDown, { signal })
	canvas.addEventListener("wheel", _onWheel, { passive: false, signal })
	listenFor("catCall", _pet, signal)
	const resizing = new ResizeObserver(_wake)
	const watcher = new IntersectionObserver((entries) => {
		const latest = entries.at(-1)
		isOnScreen = !latest || latest.isIntersecting
	})
	signal.addEventListener("abort", () => {
		cancelAnimationFrame(frame)
		resizing.disconnect()
		watcher.disconnect()
		dispose()
		canvas.remove()
	})

	stage.append(canvas)
	resizing.observe(stage)
	watcher.observe(stage)
	_draw()
	return {
		play: (motion: MotionName) => {
			getCat().play(motion, _readTime())
			_look({ ...view, x: 0, y: 0, zoom: 1 })
		},
		show: (name: CatName) => {
			show(name)
			_look({ ...view, x: 0, y: 0, zoom: 1 })
		}
	}
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Creates the canvas, which takes the keyboard like a button does.
 *
 * @returns The canvas
 */
function createCanvas() {
	const canvas = document.createElement("canvas")
	canvas.setAttribute("aria-label", label)
	canvas.setAttribute("role", "application")
	canvas.tabIndex = 0
	return canvas
}
