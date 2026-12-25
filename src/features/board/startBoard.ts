// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { blink, firstState, partNotes, pressButton, reset, type BoardState } from "./boardProgram"
import { createBoardView, findButton, type Turn } from "./boardView"
import type { PushButton } from "./pushButton"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const blinkTime = 600
const label = "3D circuit board. Left and right arrow keys turn it. Keys 1 to 6 press its buttons, and 0 resets it."
/** A press that moves further than this many pixels turns the board instead. */
const steadyHand = 5

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type BoardEvents = {
	/** The board has something to say. */
	onNote: (note: string) => void
	/** The board can be seen, or it can't anymore because the browser took the graphics back. */
	onVisible: (isVisible: boolean) => void
	/** Stops everything. */
	signal: AbortSignal
}

type Grip = { distance: number, startTurn: Turn, x: number, y: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Shows the 3D board and connects its buttons to the mouse, touch and keyboard.
 *
 * @param stage - The element to fill
 * @param events - What to do when something happens
 */
export function startBoard(stage: HTMLElement, { onNote, onVisible, signal }: BoardEvents) {
	const canvas = createCanvas()
	const view = createBoardView(canvas)
	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
	let frame = 0
	let grip: Grip | null = null
	let pointedAt = ""
	let state = firstState
	let turn: Turn = { pitch: 0.78, yaw: -0.5 }

	const _draw = () => {
		frame = 0
		view.draw(turn)
	}
	const _redraw = () => {
		if (!frame) frame = requestAnimationFrame(_draw)
	}
	const _point = (part: string) => {
		const cursor = part && part !== "whole" ? "pointer" : "grab"
		canvas.style.cursor = cursor
		if (part === pointedAt) return
		pointedAt = part
		const highlighted = part === "whole" ? "" : part
		view.highlight(highlighted)
		_redraw()
	}
	const _push = (button: PushButton | undefined, next: BoardState) => {
		state = next
		onNote(state.note)
		view.setLights(state.lights)
		_redraw()
		if (!button) return
		button.cap.position.y = -1
		setTimeout(() => {
			button.cap.position.y = 0
			if (!signal.aborted) _redraw()
		}, 160)
	}
	const _press = (clientX: number, clientY: number) => {
		const mesh = view.find(clientX, clientY)
		if (!mesh) return
		const blueButton = findButton(view.blueButtons, mesh)
		const redSwitch = findButton(view.redSwitches, mesh)
		if (blueButton) _push(blueButton, pressButton(state, view.blueButtons.indexOf(blueButton) + 1))
		else if (redSwitch) _push(redSwitch, reset())
		else onNote(findNote(mesh.name))
	}

	const _onKeyDown = (event: KeyboardEvent) => {
		const { altKey, ctrlKey, key, metaKey } = event
		const button = Number(key)
		const step = key === "ArrowLeft" ? 0.2 : -0.2
		if (altKey || ctrlKey || metaKey) return
		if (key === "ArrowLeft" || key === "ArrowRight") {
			event.preventDefault()
			turn = { ...turn, yaw: turn.yaw + step }
			_redraw()
		} else if (key === "0") _push(view.redSwitches[0], reset())
		else if (button >= 1 && button <= 6) _push(view.blueButtons[button - 1], pressButton(state, button))
	}
	const _onPointerDown = ({ button, clientX, clientY, pointerId }: PointerEvent) => {
		if (button) return
		grip = { distance: 0, startTurn: turn, x: clientX, y: clientY }
		canvas.setPointerCapture(pointerId)
		canvas.style.cursor = "grabbing"
	}
	const _onPointerMove = ({ clientX, clientY, pointerType }: PointerEvent) => {
		if (!grip) {
			const mesh = view.find(clientX, clientY)
			const part = mesh ? mesh.name : ""
			_point(part)
			return
		}
		grip.distance = Math.max(grip.distance, Math.hypot(clientX - grip.x, clientY - grip.y))
		if (grip.distance <= steadyHand) return
		// On a phone, moving a finger up or down scrolls the page instead
		const tilt = pointerType === "touch" ? 0 : (clientY - grip.y) * 0.006
		turn = {
			pitch: Math.min(1.35, Math.max(0.3, grip.startTurn.pitch + tilt)),
			yaw: grip.startTurn.yaw - (clientX - grip.x) * 0.009
		}
		_redraw()
	}
	const _onPointerUp = ({ clientX, clientY }: PointerEvent) => {
		const isPress = grip && grip.distance <= steadyHand
		grip = null
		canvas.style.cursor = "grab"
		if (isPress) _press(clientX, clientY)
	}
	const _onBeat = () => {
		const { bottom, top } = canvas.getBoundingClientRect()
		const isOnScreen = bottom > 0 && top < innerHeight
		if (!isOnScreen || !state.isBlinking || document.hidden || reducedMotion.matches) return
		state = blink(state)
		view.setLights(state.lights)
		_redraw()
	}

	canvas.addEventListener("keydown", _onKeyDown, { signal })
	canvas.addEventListener("pointercancel", () => { grip = null }, { signal })
	canvas.addEventListener("pointerdown", _onPointerDown, { signal })
	canvas.addEventListener("pointerleave", () => _point(""), { signal })
	canvas.addEventListener("pointermove", _onPointerMove, { signal })
	canvas.addEventListener("pointerup", _onPointerUp, { signal })
	canvas.addEventListener("webglcontextlost", () => {
		canvas.hidden = true
		onVisible(false)
	}, { signal })
	canvas.addEventListener("webglcontextrestored", () => {
		canvas.hidden = false
		onVisible(true)
		_redraw()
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
	view.draw(turn)
	onVisible(true)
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
 * Finds what to say about a part.
 *
 * @param part - The name of the part
 * @returns The note
 */
function findNote(part: string) {
	const found = Object.entries(partNotes).find(([name]) => name === part)
	const note = found ? found[1] : partNotes.whole
	return note
}
