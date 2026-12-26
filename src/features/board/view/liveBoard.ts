// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Object3D } from "three"
import { Part, boardParts, findPartNote, type PartNote } from "@/features/board/parts/boardParts"
import type { PushButton } from "@/features/board/parts/pushButton"
import {
	areLightsEqual,
	boardButtons,
	newBoardState,
	pressButton,
	reset,
	resetParts,
	runStep,
	stepTime,
	type BoardButton,
	type BoardState
} from "@/features/board/program/boardProgram"
import { watchGestures } from "@/shared/browser/gestures"
import { prefersStillness } from "@/shared/browser/motion"
import { Signal, sendSignal } from "@/shared/site/signals"
import { findButton, newBoardView, type BoardView } from "./boardView"
import { effectTime, hasArrived, newEffect, settledTime } from "./spark"
import { newTurntable, type Turntable } from "./turntable"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const label = "3D circuit board. The arrow keys turn it, and plus and minus zoom. Enter explains the next part. "
	+ "Keys 1 to 6 press its buttons, and 0 resets it."
const wheelZoom = 0.0016 // How much each step of the mouse wheel zooms.

const longestFrame = 0.05 // A longer gap between two frames counts as this many seconds.
const pressTime = 350 // How long a button stays down, in milliseconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// A button that was pressed, until everybody saw what it changes.
class Press {
	isApplied = false // The spark has arrived, and the lights changed.

	constructor(
		readonly button: PushButton,
		readonly parts: readonly Object3D[],
		readonly next: BoardState, // The board once the spark arrives.
		readonly start: number
	) {}
}

/**
 * @param button - The button
 * @param parts - The parts that change
 * @param next - The board once the spark arrives
 * @param start - When it was pressed, in milliseconds
 * @returns The press
 */
function newPress(button: PushButton, parts: readonly Object3D[], next: BoardState, start: number) {
	return new Press(button, parts, next, start)
}

// Shows the 3D board and connects it to the mouse, touch and keyboard.
export class LiveBoard {
	private readonly canvas = createCanvas()
	private readonly events: BoardEvents
	private readonly isStill = prefersStillness()
	private readonly stage: HTMLElement

	private readonly turntable: Turntable = newTurntable(this.isStill)
	private readonly view: BoardView = newBoardView(this.canvas)

	private frame = 0 // The next frame that the browser will ask for, or 0 while nothing moves.
	private lastFrame = 0

	private explained = -1 // The part that Enter explained last.
	private press: Press | null = null
	private state = newBoardState()

	constructor(stage: HTMLElement, events: BoardEvents) {
		this.events = events
		this.stage = stage
	}

	/**
	 * @param button - One of the six buttons on the blue board
	 */
	pushBlue(button: BoardButton) {
		const found = boardButtons.find((other) => other.button === button)
		if (!found) return
		sendSignal(Signal.boardPress, button)
		const next = this.finishPress((state) => pressButton(state, button))
		this.push(this.view.blueButtons[button - 1], `Button ${button}`, found.parts, next)
	}

	// Puts the board on the page. It goes away when the signal of its events says so.
	start() {
		const { canvas, events: { signal }, stage, view } = this
		const resizing = new ResizeObserver(() => this.redraw())
		const timer = setInterval(() => this.runProgram(), stepTime)
		this.watchVisitor()
		canvas.addEventListener("webglcontextlost", () => this.hide(), { signal })
		canvas.addEventListener("webglcontextrestored", () => this.show(), { signal })
		signal.addEventListener("abort", () => {
			cancelAnimationFrame(this.frame)
			clearInterval(timer)
			resizing.disconnect()
			view.dispose()
			canvas.remove()
		})
		stage.append(canvas)
		resizing.observe(stage)
		view.setLights(this.state.lights)
		this.show()
	}

	// Changes the lights, once the spark reaches them.
	private applyPress() {
		if (!this.press || this.press.isApplied) return
		this.press.isApplied = true
		this.state = this.press.next
		this.view.setLights(this.state.lights)
	}

	/**
	 * @param now - The time in milliseconds
	 */
	private draw(now: number) {
		const seconds = Math.min(longestFrame, (now - this.lastFrame) / 1000)
		this.lastFrame = now
		this.turntable.advance(seconds)
		this.showPress(now)
		this.view.draw(this.turntable.look)
		const isDone = this.turntable.isResting() && !this.press
		this.frame = isDone ? 0 : requestAnimationFrame((time) => this.draw(time))
	}

	/**
	 * @param part - The part to highlight, or nothing for none
	 * @param note - What to say about it
	 */
	private explain(part: string, note: PartNote | null) {
		this.view.highlight(part)
		this.events.onPart(note)
		this.redraw()
	}

	private explainNext() {
		const names = [...boardParts.keys()]
		this.explained = (this.explained + 1) % names.length
		const part = String(names[this.explained])
		this.explain(part, findPartNote(part))
		this.events.onUse()
	}

	/**
	 * Ends the last press right away if it's still going on.
	 *
	 * @param change - What the next press does to the board
	 * @returns The board after the next press
	 */
	private finishPress(change: (state: BoardState) => BoardState) {
		if (this.press) this.press.button.press(false)
		this.applyPress()
		return change(this.state)
	}

	// The browser took the graphics away.
	private hide() {
		this.canvas.hidden = true
		this.events.onVisible(null)
	}

	/**
	 * @param clientX - How far across the screen
	 * @param clientY - How far down the screen
	 * @returns The place on the canvas, from 0 to 1 across and down
	 */
	private measure(clientX: number, clientY: number): BoardSpot {
		const { height, left, top, width } = this.canvas.getBoundingClientRect()
		return { x: (clientX - left) / width, y: (clientY - top) / height }
	}

	private showMove() {
		this.redraw()
		this.events.onUse()
	}

	/**
	 * @param x - How far across the screen the mouse is
	 * @param y - How far down it is
	 */
	private onHover(x: number, y: number) {
		const mesh = this.view.find(x, y)
		const isPart = mesh && mesh.name !== Part.launchpad && mesh.name !== Part.whole
		const cursor = isPart ? "pointer" : "grab"
		this.canvas.style.cursor = cursor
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
	 * @param x - How far across the screen someone clicked
	 * @param y - How far down
	 */
	private onPress(x: number, y: number) {
		const { blueButtons, resetSwitch } = this.view
		const mesh = this.view.find(x, y)
		this.events.onUse()
		if (!mesh) {
			this.explain("", null)
			return
		}
		const blueButton = findButton(blueButtons, mesh)
		if (blueButton) this.pushBlue(blueButtons.indexOf(blueButton) + 1)
		else if (findButton([resetSwitch], mesh)) this.pushReset()
		else this.explain(mesh.name, findPartNote(mesh.name))
	}

	/**
	 * The wheel only zooms after a click on the board. Until then, and when there's nothing left to zoom out of, it
	 * scrolls the page.
	 *
	 * @param event - The turn of the wheel
	 */
	private onWheel(event: WheelEvent) {
		const isOver = this.turntable.goal.zoom === 1 && event.deltaY > 0
		if (document.activeElement !== this.canvas || isOver) return
		event.preventDefault()
		this.turntable.zoom(Math.exp(-event.deltaY * wheelZoom), this.measure(event.clientX, event.clientY))
		this.showMove()
	}

	/**
	 * @param button - The button
	 * @param name - What it's called
	 * @param parts - The parts that change
	 * @param next - The board once the spark arrives
	 */
	private push(button: PushButton | undefined, name: string, parts: readonly Part[], next: BoardState) {
		if (!button) return
		const skipped = this.isStill ? settledTime : 0
		this.press = newPress(button, this.view.takeParts(parts), next, performance.now() - skipped)
		this.explain("", { name, text: next.note })
		this.turntable.showTop()
		this.showMove()
	}

	private pushReset() {
		this.push(this.view.resetSwitch, "Reset switch", resetParts, this.finishPress(reset))
	}

	private redraw() {
		if (this.frame) return
		this.lastFrame = performance.now()
		this.frame = requestAnimationFrame((time) => this.draw(time))
	}

	// Runs the program on the board for one step, if someone can see it.
	private runProgram() {
		const { bottom, top } = this.canvas.getBoundingClientRect()
		const isOnScreen = bottom > 0 && top < innerHeight
		const isWaiting = this.press !== null && !this.press.isApplied
		if (!isOnScreen || document.hidden || this.isStill || isWaiting) return
		const { lights } = this.state
		this.state = runStep(this.state)
		if (areLightsEqual(lights, this.state.lights)) return
		this.view.setLights(this.state.lights)
		this.redraw()
	}

	// Shows the board. Its buttons are measured from the place where it comes to rest.
	private show() {
		const { turntable, view } = this
		this.canvas.hidden = false
		view.draw(turntable.goal)
		this.events.onVisible(view.blueButtons.map(({ cap }) => view.locate(cap)))
		view.draw(turntable.look)
		this.redraw()
	}

	/**
	 * @param now - The time in milliseconds
	 */
	private showPress(now: number) {
		if (!this.press) return
		const { button, parts, start } = this.press
		const elapsed = Math.max(0, now - start)
		const isOver = elapsed > effectTime
		const effect = isOver ? null : newEffect(button.group, this.view.processor, parts, elapsed)
		button.press(elapsed < pressTime)
		if (hasArrived(elapsed)) this.applyPress()
		this.view.showEffect(effect)
		if (isOver) this.press = null
	}

	/**
	 * @param across - How many steps to the right
	 * @param down - How many steps down
	 */
	private turn(across: number, down: number) {
		this.turntable.turn(across, down)
		this.showMove()
	}

	/**
	 * @param key - The name of a key
	 * @returns Whether the board uses it
	 */
	private useKey(key: string) {
		switch (key) {
			case "ArrowDown": this.turn(0, 1); break
			case "ArrowLeft": this.turn(-1, 0); break
			case "ArrowRight": this.turn(1, 0); break
			case "ArrowUp": this.turn(0, -1); break
			case "+":
			case "=": this.zoom(1); break
			case "-": this.zoom(-1); break
			case "0": this.pushReset(); break
			case "1":
			case "2":
			case "3":
			case "4":
			case "5":
			case "6": this.pushBlue(Number(key)); break
			case "Enter": this.explainNext(); break
			case "Escape": this.explain("", null); break
			default: return false
		}
		return true
	}

	private watchVisitor() {
		const { canvas, events: { signal }, turntable } = this
		watchGestures(canvas, {
			onHover: (x, y) => this.onHover(x, y),
			onPinch: (growth, middle, { x, y }) => {
				const { clientHeight, clientWidth } = canvas
				turntable.pinch(growth, this.measure(middle.x, middle.y), x / clientWidth, y / clientHeight)
				this.showMove()
			},
			onPress: (x, y) => this.onPress(x, y),
			onTurn: (across, down) => {
				turntable.drag(across, down)
				this.showMove()
			}
		}, signal)
		canvas.addEventListener("keydown", (event) => this.onKeyDown(event), { signal })
		canvas.addEventListener("wheel", (event) => this.onWheel(event), { passive: false, signal })
	}

	/**
	 * @param steps - How many steps to zoom in, or out if it's below 0
	 */
	private zoom(steps: number) {
		this.turntable.zoomSteps(steps)
		this.showMove()
	}
}

/**
 * @param stage - The element to fill
 * @param events - What to do when something happens
 * @returns The board, which isn't on the page yet
 */
export function newLiveBoard(stage: HTMLElement, events: BoardEvents) {
	return new LiveBoard(stage, events)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type BoardEvents = {
	onPart: (part: PartNote | null) => void // Something has to be explained, or nothing anymore.
	onUse: () => void // The visitor turned, zoomed or pressed something.
	// The board can be seen, with its six buttons in these places. It gets null if the browser takes the graphics.
	onVisible: (buttons: readonly BoardSpot[] | null) => void
	signal: AbortSignal // Stops everything.
}

// A place on the canvas, from 0 to 1 across and down.
export type BoardSpot = { x: number, y: number }

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The canvas, which takes the keyboard like a button does
 */
function createCanvas() {
	const canvas = document.createElement("canvas")
	canvas.setAttribute("aria-label", label)
	canvas.setAttribute("role", "application")
	canvas.tabIndex = 0
	return canvas
}
