// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { LightColor } from "@/features/board/parts/boardColors"
import { Part } from "@/features/board/parts/boardParts"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// The six buttons on the blue board, by the number they have there.
export enum BoardButton {
	redOn = 1,
	redOff = 2,
	sendText = 3,
	stopGreen = 4,
	raisePriority = 5,
	testMemory = 6
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// One step of the program lasts this many milliseconds: the time the green light's task sleeps.
export const stepTime = 125
const second = 1000 / stepTime
const roundSteps = 6 * second // The long job takes about five seconds. After it, the most important task gets its turn.
const firstRequests = 4 // The yellow light's task starts with five requests, and handles the first one right away.

// What each of the six buttons does in a few words, and the parts where something happens.
export const boardButtons = [
	{ button: BoardButton.redOn, label: "Red on, yellow switches", parts: [Part.redLight, Part.yellowLight] },
	{ button: BoardButton.redOff, label: "Red off, yellow for a second", parts: [Part.redLight, Part.yellowLight] },
	{ button: BoardButton.sendText, label: "Send text, restart green", parts: [Part.usb, Part.greenLight] },
	{ button: BoardButton.stopGreen, label: "Stop green from flashing", parts: [Part.greenLight] },
	{ button: BoardButton.raisePriority, label: "Raise a task’s priority", parts: [Part.processor] },
	{ button: BoardButton.testMemory, label: "Test the memory protection", parts: [Part.processor] }
] as const
// The parts where something happens after a reset.
export const resetParts = [Part.blueLight, Part.greenLight, Part.yellowLight, Part.redLight] as const

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The board right after it starts. The top task goes first.
export class BoardState {
	isBlinking = true // The green light's task is running.
	// Blue is on the red board, and the others are on the blue board.
	lights: Lights = {
		[LightColor.blue]: true,
		[LightColor.green]: false,
		[LightColor.orange]: false,
		[LightColor.red]: false,
		[LightColor.yellow]: true
	}
	note = "" // What the last button did.
	requests = firstRequests // How often the yellow light's task still has to run.
	step = 0 // How many steps the program has run.
	yellowSteps = second // How many steps the yellow light's task still sleeps before it turns the light off.
}

/**
 * @returns The board right after it starts
 */
export function newBoardState() {
	return new BoardState()
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// Which lights are on.
export type Lights = Record<LightColor, boolean>

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param before - Some lights
 * @param after - The same lights later
 * @returns Whether nothing changed
 */
export function areLightsEqual(before: Lights, after: Lights) {
	return !Object.values(LightColor).find((color) => before[color] !== after[color])
}

/**
 * @param state - The board
 * @param button - The button
 * @returns The board after the press
 */
export function pressButton(state: BoardState, button: BoardButton) {
	const next = copyState(state)
	const { lights } = next
	next.note = describePress(state, button)
	switch (button) {
		case BoardButton.redOn:
			lights.red = true
			lights.yellow = !lights.yellow
			next.step = restartJob(state.step)
			break
		case BoardButton.redOff:
			lights.red = false
			next.requests++
			next.step = restartJob(state.step)
			break
		case BoardButton.sendText:
			next.isBlinking = true
			break
		case BoardButton.stopGreen:
			next.isBlinking = false
			break
	}
	return next
}

/**
 * @returns The board after its reset switch started the program again
 */
export function reset() {
	const state = newBoardState()
	state.note = "Every task starts over."
	return state
}

/**
 * Orange stays off, because the idle task never gets a turn while the others are busy.
 *
 * @param state - The board
 * @returns The board one step later
 */
export function runStep(state: BoardState) {
	const next = copyState(state)
	const { lights } = next
	next.step++
	const turn = next.step % roundSteps
	const isJobDone = turn === 0
	// The lock makes them take turns: blue waits for the long job, and the long job waits for blue
	lights.blue = turn < second
	lights.green = lights.green !== next.isBlinking
	lights.red = lights.red !== isJobDone
	runYellow(next)
	return next
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param state - The board
 * @returns A copy that can change
 */
function copyState(state: BoardState) {
	const copy = Object.assign(newBoardState(), state)
	copy.lights = { ...state.lights }
	return copy
}

/**
 * @param state - The board before the press
 * @param button - The button
 * @returns What is about to change
 */
function describePress({ isBlinking, lights }: BoardState, button: BoardButton) {
	const change = lights.yellow ? "Red turns on, and yellow turns off." : "Red and yellow turn on."
	const restart = isBlinking ? "Green’s task is already running." : "Green’s task starts again."
	const stop = isBlinking ? "Green’s task stops, so it no longer flashes." : "Green’s task is already stopped."
	switch (button) {
		case BoardButton.redOn:
			return change
		case BoardButton.redOff:
			return "Red turns off. Yellow’s task gets a request, and lights it for one second."
		case BoardButton.sendText:
			return `A line of text goes to the computer through the USB port. ${restart}`
		case BoardButton.stopGreen:
			return `${stop} Button 3 brings it back.`
		case BoardButton.raisePriority:
			return "No light changes. The long job behind red moves up from priority 6 to 4, ahead of the tasks that read "
				+ "the buttons."
		case BoardButton.testMemory:
			return "No light changes. A test task writes to memory that isn’t its own, to try out the memory protection."
	}
}

/**
 * Starts the long job over. Otherwise it could switch red right after a button did, and hide what the button changed.
 *
 * @param step - How many steps the program has run
 * @returns The step to go on from
 */
function restartJob(step: number) {
	const turn = step % roundSteps
	return step - Math.max(0, turn - second)
}

/**
 * Runs the yellow light's task for one step. It handles one request after the other, one second each.
 *
 * @param state - The board, which changes
 */
function runYellow(state: BoardState) {
	const { lights, requests, yellowSteps } = state
	if (yellowSteps > 1) {
		state.yellowSteps--
		return
	}
	if (requests) {
		lights.yellow = true
		state.requests--
		state.yellowSteps = second
		return
	}
	// Button 1 can turn the light on while the task waits
	if (yellowSteps) lights.yellow = false
	state.yellowSteps = 0
}
