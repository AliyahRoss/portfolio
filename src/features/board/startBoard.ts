// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { prefersStillness } from "@/shared/motion"
import { slide, zoomAt, type Look } from "./boardCamera"
import { watchGestures } from "./boardGestures"
import { boardParts, findPart } from "./boardParts"
import { blink, firstState, pressButton, reset, type BoardState } from "./boardProgram"
import { createBoardView, findButton } from "./boardView"
import type { PushButton } from "./pushButton"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const blinkTime = 600
const center = { x: 0.5, y: 0.5 }
const firstLook: Look = { pitch: 0.68, x: 0, y: 0, yaw: -0.5, zoom: 1 }
const label = "3D circuit board. The arrow keys turn it, and plus and minus zoom. Enter explains the next part. "
	+ "Keys 1 to 6 press its buttons, and 0 resets it."
/** How far one press of an arrow turns the board, in radians. */
const step = Math.PI / 8
const zoomStep = 1.4

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type BoardControls = ReturnType<typeof startBoard>

export type BoardEvents = {
	/** Something has to be explained, or nothing anymore. */
	onPart: (part: PartNote | null) => void
	/** The visitor turned, zoomed or pressed something. */
	onUse: () => void
	/** The board can be seen, with its six buttons in these places. It gets null if the browser takes the graphics. */
	onVisible: (buttons: readonly Spot[] | null) => void
	/** Stops everything. */
	signal: AbortSignal
}

/** What a part is, and where it is on the board. */
export type PartNote = Spot & { name: string, text: string }

/** A place on the canvas, from 0 to 1 across and down. */
export type Spot = { x: number, y: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Shows the 3D board and connects it to the mouse, touch and keyboard.
 *
 * @param stage - The element to fill
 * @param events - What to do when something happens
 * @returns What the buttons beside the board can do with it
 */
export function startBoard(stage: HTMLElement, { onPart, onUse, onVisible, signal }: BoardEvents) {
	const canvas = createCanvas()
	const view = createBoardView(canvas)
	const partNames = Object.keys(boardParts)
	const isStill = prefersStillness()
	let explained = -1
	let frame = 0
	let goal = firstLook
	let lastFrame = 0
	// It turns into place, which shows that it can turn
	let look = isStill ? firstLook : { ...firstLook, yaw: firstLook.yaw - 2 }
	let pace = 2.6
	let pointedAt = ""
	let state = firstState

	const _draw = (now: number) => {
		const seconds = Math.min(0.05, (now - lastFrame) / 1000)
		lastFrame = now
		look = moveCloser(look, goal, 1 - Math.exp(-pace * seconds))
		view.draw(look)
		frame = look === goal ? 0 : requestAnimationFrame(_draw)
	}
	const _redraw = () => {
		if (frame) return
		lastFrame = performance.now()
		frame = requestAnimationFrame(_draw)
	}
	const _look = (next: Look, isSmooth: boolean) => {
		goal = next
		pace = 11
		if (isStill || !isSmooth) look = goal
		onPart(null)
		onUse()
		_redraw()
	}
	const _highlight = (part: string) => {
		if (part === pointedAt) return
		pointedAt = part
		view.highlight(part)
		_redraw()
	}
	const _measure = (clientX: number, clientY: number) => {
		const { height, left, top, width } = canvas.getBoundingClientRect()
		return { x: (clientX - left) / width, y: (clientY - top) / height }
	}
	const _push = (button: PushButton | undefined, next: BoardState, name: string) => {
		state = next
		view.setLights(state.lights)
		onUse()
		_redraw()
		if (!button) return
		onPart({ ...view.locate(button.cap), name, text: state.note })
		button.cap.position.y = -1
		setTimeout(() => {
			button.cap.position.y = 0
			if (!signal.aborted) _redraw()
		}, 160)
	}
	const _pushBlue = (number: number) => {
		_push(view.blueButtons[number - 1], pressButton(state, number), `Button ${number}`)
	}
	const _turn = (across: number, down: number) => {
		_look({ ...goal, pitch: goal.pitch + down * step, yaw: goal.yaw + across * step }, true)
	}
	const _zoom = (direction: number) => _look(zoomAt(goal, zoomStep ** direction, center), true)

	const _onHover = (x: number, y: number) => {
		const mesh = view.find(x, y)
		const part = mesh ? mesh.name : ""
		const isBoard = part === "launchpad" || part === "whole"
		const cursor = part ? "pointer" : "grab"
		canvas.style.cursor = cursor
		const highlighted = isBoard ? "" : part
		_highlight(highlighted)
	}
	const _onKeyDown = (event: KeyboardEvent) => {
		const { altKey, ctrlKey, key, metaKey } = event
		if (altKey || ctrlKey || metaKey) return
		switch (key) {
			case "ArrowDown": _turn(0, 1); break
			case "ArrowLeft": _turn(-1, 0); break
			case "ArrowRight": _turn(1, 0); break
			case "ArrowUp": _turn(0, -1); break
			case "+":
			case "=": _zoom(1); break
			case "-": _zoom(-1); break
			case "0": _push(view.redSwitches[0], reset(), "Reset switch"); break
			case "1":
			case "2":
			case "3":
			case "4":
			case "5":
			case "6": _pushBlue(Number(key)); break
			case "Enter": {
				explained = (explained + 1) % partNames.length
				const part = String(partNames[explained])
				_highlight(part)
				onPart({ ...view.locate(part), ...findPart(part) })
				onUse()
				break
			}
			case "Escape": onPart(null); break
			default: return
		}
		event.preventDefault()
	}
	const _onPress = (x: number, y: number) => {
		const mesh = view.find(x, y)
		onUse()
		if (!mesh) {
			onPart(null)
			return
		}
		const blueButton = findButton(view.blueButtons, mesh)
		const redSwitch = findButton(view.redSwitches, mesh)
		if (blueButton) _pushBlue(view.blueButtons.indexOf(blueButton) + 1)
		else if (redSwitch) _push(redSwitch, reset(), "Reset switch")
		else onPart({ ..._measure(x, y), ...findPart(mesh.name) })
	}
	// The wheel only zooms after a click on the board. Until then, and when there's nothing left to zoom out of, it
	// scrolls the page.
	const _onWheel = (event: WheelEvent) => {
		const isOver = goal.zoom === 1 && event.deltaY > 0
		if (document.activeElement !== canvas || isOver) return
		event.preventDefault()
		_look(zoomAt(goal, Math.exp(-event.deltaY * 0.0016), _measure(event.clientX, event.clientY)), true)
	}
	const _onBeat = () => {
		const { bottom, top } = canvas.getBoundingClientRect()
		const isOnScreen = bottom > 0 && top < innerHeight
		if (!isOnScreen || !state.isBlinking || document.hidden || isStill) return
		state = blink(state)
		view.setLights(state.lights)
		_redraw()
	}
	// Measured from the place where the board comes to rest
	const _show = () => {
		view.draw(goal)
		onVisible(view.blueButtons.map(({ cap }) => view.locate(cap)))
		view.draw(look)
		_redraw()
	}

	watchGestures(canvas, {
		onHover: _onHover,
		onPinch: (growth, middle, moved) => {
			const { clientHeight, clientWidth } = canvas
			const next = slide(goal, moved.x / clientWidth, moved.y / clientHeight)
			_look(zoomAt(next, growth, _measure(middle.x, middle.y)), false)
		},
		onPress: _onPress,
		onTurn: (across, down) => {
			// Behind the board, left and right trade places
			const direction = Math.cos(goal.pitch) < 0 ? -1 : 1
			_look({ ...goal, pitch: goal.pitch + down * 0.007, yaw: goal.yaw - across * direction * 0.009 }, false)
		}
	}, signal)
	canvas.addEventListener("keydown", _onKeyDown, { signal })
	canvas.addEventListener("pointerleave", () => _highlight(""), { signal })
	canvas.addEventListener("wheel", _onWheel, { passive: false, signal })
	canvas.addEventListener("webglcontextlost", () => {
		canvas.hidden = true
		onVisible(null)
	}, { signal })
	canvas.addEventListener("webglcontextrestored", () => {
		canvas.hidden = false
		_show()
	}, { signal })
	const resizing = new ResizeObserver(_redraw)
	const timer = setInterval(_onBeat, blinkTime)
	signal.addEventListener("abort", () => {
		cancelAnimationFrame(frame)
		clearInterval(timer)
		resizing.disconnect()
		view.dispose()
		canvas.remove()
	})

	stage.append(canvas)
	resizing.observe(stage)
	view.setLights(state.lights)
	_show()
	return { focus: () => canvas.focus({ preventScroll: true }), press: _pushBlue, turn: _turn, zoom: _zoom }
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

/**
 * Moves part of the way from one look to another.
 *
 * @param from - The look now
 * @param to - The look to end with
 * @param share - How much of the way to go, from 0 to 1
 * @returns The new look. Once it's close enough, it's the one to end with.
 */
function moveCloser(from: Look, to: Look, share: number): Look {
	const _mix = (start: number, end: number) => start + (end - start) * share
	const isClose = Math.hypot(from.pitch - to.pitch, from.yaw - to.yaw, from.zoom - to.zoom) < 0.002
	if (isClose) return to
	return {
		pitch: _mix(from.pitch, to.pitch),
		x: _mix(from.x, to.x),
		y: _mix(from.y, to.y),
		yaw: _mix(from.yaw, to.yaw),
		zoom: _mix(from.zoom, to.zoom)
	}
}
