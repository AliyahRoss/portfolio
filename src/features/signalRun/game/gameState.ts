// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { mostHearts } from "@/features/signalRun/rules/runner"
import type { Goal } from "@/features/signalRun/rules/goals"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum Screen {
	broken = "broken", // The browser can't show it.
	loading = "loading",
	menu = "menu",
	over = "over",
	paused = "paused",
	running = "running"
}

// How loud a shout is.
export enum ShoutTone {
	good = "good",
	small = "small",
	warning = "warning"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const firstState: GameState = {
	best: 0,
	bits: 0,
	chase: 0,
	dash: 0,
	done: [],
	fresh: [],
	hearts: mostHearts,
	hits: 0,
	isSoundOn: false,
	magnet: 0,
	note: null,
	result: null,
	score: 0,
	screen: Screen.loading,
	shout: null,
	streak: 1,
	yarn: 0
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Remembers what the page shows, and only tells it about changes.
export class LiveState {
	private state = firstState

	constructor(
		private readonly onChange: (state: GameState) => void
	) {}

	/**
	 * @param next - What's different now
	 */
	change(next: Partial<GameState>) {
		const { state } = this
		const changed = Object.entries(next).find(([key, value]) => state[key as keyof GameState] !== value)
		if (!changed) return
		this.state = { ...state, ...next }
		this.onChange(this.state)
	}

	/**
	 * @returns What the page shows now
	 */
	read() {
		return this.state
	}
}

/**
 * @param onChange - Hears about every change
 * @returns The state, while the game still loads
 */
export function newLiveState(onChange: (state: GameState) => void) {
	return new LiveState(onChange)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// Everything the page around the picture needs to know. The shares are from 0 to 1.
export type GameState = {
	best: number
	bits: number
	chase: number // How much of the yarn chase is left.
	dash: number // How full the dash is.
	done: readonly string[] // The IDs of all finished goals.
	fresh: readonly Goal[] // The goals that were finished in this run.
	hearts: number
	hits: number // How often something hurt the spark.
	isSoundOn: boolean
	magnet: number // How much of the magnet is left.
	note: Words | null
	result: Result | null
	score: number
	screen: Screen
	shout: Shout | null
	streak: number
	yarn: number
}

export type Result = {
	bits: number
	isBest: boolean
	meters: number
	score: number
	tip: string
	title: string
}

type Shout = Words & {
	tone: ShoutTone
}

type Words = {
	id: number // Two messages in a row can say the same thing.
	text: string
}
