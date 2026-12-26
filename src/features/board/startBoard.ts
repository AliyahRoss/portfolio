// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Object3D } from "three"
import { watchGestures } from "@/shared/gestures"
import { prefersStillness } from "@/shared/motion"
import { slide, zoomAt } from "@/shared/pictureZoom"
import { sendSignal } from "@/shared/signals"
import type { Look } from "./boardCamera"
import { boardParts, findPart } from "./boardParts"
import {
	boardButtons,
	firstState,
	pressButton,
	reset,
	resetParts,
	runStep,
	stepTime,
	type BoardState
} from "./boardProgram"
import { createBoardView, findButton } from "./boardView"
import type { PushButton } from "./pushButton"
import { effectTime, hasArrived, settledTime } from "./spark"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const center = { x: 0.5, y: 0.5 }
const firstLook: Look = { pitch: 0.68, x: 0, y: 0, yaw: -0.5, zoom: 1 }
const fullTurn = 2 * Math.PI
const label = "3D circuit board. The arrow keys turn it, and plus and minus zoom. Enter explains the next part. "
	+ "Keys 1 to 6 press its buttons, and 0 resets it."
/** How long a button stays down, in milliseconds. */
const pressTime = 350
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

/** What a button does to the board. */
type Change = (state: BoardState) => BoardState

/** A button that was pressed, until everybody saw what it changes. */
type Press = {
	button: PushButton
	/** The spark has arrived, and the lights changed. */
	isApplied: boolean
	/** The board once the spark arrives. */
	next: BoardState
	parts: readonly Object3D[]
	start: number
}

/** What a part is called, and what it does. */
export type PartNote = { name: string, text: string }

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
 * @returns What the list of buttons can do with it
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
	let press: Press | null = null
	let state = firstState

	const _draw = (now: number) => {
		const seconds = Math.min(0.05, (now - lastFrame) / 1000)
		lastFrame = now
		look = moveCloser(look, goal, 1 - Math.exp(-pace * seconds))
		_showPress(now)
		view.draw(look)
		const isDone = look === goal && !press
		frame = isDone ? 0 : requestAnimationFrame(_draw)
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
		_redraw()
	}
	const _move = (next: Look, isSmooth: boolean) => {
		_look(next, isSmooth)
		onUse()
	}
	const _explain = (part: string, note: PartNote | null) => {
		view.highlight(part)
		onPart(note)
		_redraw()
	}
	const _measure = (clientX: number, clientY: number) => {
		const { height, left, top, width } = canvas.getBoundingClientRect()
		return { x: (clientX - left) / width, y: (clientY - top) / height }
	}
	const _applyPress = () => {
		if (!press || press.isApplied) return
		press = { ...press, isApplied: true }
		state = press.next
		view.setLights(state.lights)
	}
	// The lights only change once the spark reaches them
	const _showPress = (now: number) => {
		if (!press) return
		const { button, parts, start } = press
		const elapsed = Math.max(0, now - start)
		const isOver = elapsed > effectTime
		const depth = elapsed < pressTime ? -1.2 : 0
		const effect = isOver ? null : { elapsed, from: button.group, parts, processor: view.processor }
		button.cap.position.y = depth
		if (hasArrived(elapsed)) _applyPress()
		view.showEffect(effect)
		if (isOver) press = null
	}
	const _push = (button: PushButton | undefined, name: string, parts: readonly string[], change: Change) => {
		if (!button) return
		if (press) press.button.cap.position.y = 0
		_applyPress()
		const next = change(state)
		const skipped = isStill ? settledTime : 0
		press = { button, isApplied: false, next, parts: view.takeParts(parts), start: performance.now() - skipped }
		_explain("", { name, text: next.note })
		_move(showTop(goal), true)
	}
	const _pushBlue = (number: number) => {
		const button = boardButtons[number - 1]
		if (!button) return
		sendSignal("boardPress", number)
		_push(view.blueButtons[number - 1], `Button ${number}`, button.parts, (before) => pressButton(before, number))
	}
	const _pushReset = () => _push(view.resetSwitch, "Reset switch", resetParts, reset)
	const _turn = (across: number, down: number) => {
		_move({ ...goal, pitch: goal.pitch + down * step, yaw: goal.yaw + across * step }, true)
	}
	const _zoom = (direction: number) => _move(zoomAt(goal, zoomStep ** direction, center), true)

	const _onHover = (x: number, y: number) => {
		const mesh = view.find(x, y)
		const part = mesh ? mesh.name : ""
		const isBoard = part === "launchpad" || part === "whole"
		const cursor = part && !isBoard ? "pointer" : "grab"
		canvas.style.cursor = cursor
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
			case "0": _pushReset(); break
			case "1":
			case "2":
			case "3":
			case "4":
			case "5":
			case "6": _pushBlue(Number(key)); break
			case "Enter": {
				explained = (explained + 1) % partNames.length
				const part = String(partNames[explained])
				_explain(part, findPart(part))
				onUse()
				break
			}
			case "Escape": _explain("", null); break
			default: return
		}
		event.preventDefault()
	}
	const _onPress = (x: number, y: number) => {
		const mesh = view.find(x, y)
		onUse()
		if (!mesh) {
			_explain("", null)
			return
		}
		const blueButton = findButton(view.blueButtons, mesh)
		const isReset = Boolean(findButton([view.resetSwitch], mesh))
		if (blueButton) _pushBlue(view.blueButtons.indexOf(blueButton) + 1)
		else if (isReset) _pushReset()
		else _explain(mesh.name, findPart(mesh.name))
	}
	// The wheel only zooms after a click on the board. Until then, and when there's nothing left to zoom out of, it
	// scrolls the page.
	const _onWheel = (event: WheelEvent) => {
		const isOver = goal.zoom === 1 && event.deltaY > 0
		if (document.activeElement !== canvas || isOver) return
		event.preventDefault()
		_move(zoomAt(goal, Math.exp(-event.deltaY * 0.0016), _measure(event.clientX, event.clientY)), true)
	}
	const _onStep = () => {
		const { bottom, top } = canvas.getBoundingClientRect()
		const isOnScreen = bottom > 0 && top < innerHeight
		const isWaiting = press !== null && !press.isApplied
		if (!isOnScreen || document.hidden || isStill || isWaiting) return
		const { lights } = state
		state = runStep(state)
		if (JSON.stringify(lights) === JSON.stringify(state.lights)) return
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
			_move(zoomAt(next, growth, _measure(middle.x, middle.y)), false)
		},
		onPress: _onPress,
		onTurn: (across, down) => {
			// Behind the board, left and right trade places
			const direction = Math.cos(goal.pitch) < 0 ? -1 : 1
			_move({ ...goal, pitch: goal.pitch + down * 0.007, yaw: goal.yaw - across * direction * 0.009 }, false)
		}
	}, signal)
	canvas.addEventListener("keydown", _onKeyDown, { signal })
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
	const timer = setInterval(_onStep, stepTime)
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
	return { press: _pushBlue }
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
	const changes = [from.pitch - to.pitch, from.yaw - to.yaw, from.zoom - to.zoom]
	const isClose = Math.hypot(...changes) < 0.002
	if (isClose) return to
	return {
		pitch: _mix(from.pitch, to.pitch),
		x: _mix(from.x, to.x),
		y: _mix(from.y, to.y),
		yaw: _mix(from.yaw, to.yaw),
		zoom: _mix(from.zoom, to.zoom)
	}
}

/**
 * Shows the whole board, and turns it over if its lights can't be seen.
 *
 * @param look - How the visitor is looking at the board
 * @returns The new look
 */
function showTop(look: Look): Look {
	const whole = { ...look, x: 0, y: 0, zoom: 1 }
	if (Math.sin(look.pitch) > 0.25) return whole
	const _turnBack = (angle: number, first: number) => first + Math.round((angle - first) / fullTurn) * fullTurn
	return { ...whole, pitch: _turnBack(look.pitch, firstLook.pitch), yaw: _turnBack(look.yaw, firstLook.yaw) }
}
