// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Place } from "@/features/signalRun/road/places"
import { Count, listReachedGoals } from "@/features/signalRun/rules/goals"
import { News, type Message } from "@/features/signalRun/rules/news"
import { newRun, type Run } from "@/features/signalRun/rules/run"
import { bitsForDash, mostMagnet } from "@/features/signalRun/rules/runner"
import { newGameView, type GameView } from "@/features/signalRun/scene/gameView"
import { newGameSound } from "@/features/signalRun/sound/gameSound"
import { prefersStillness } from "@/shared/browser/motion"
import { newDice } from "@/shared/helpers/dice"
import { newAnnouncer, type Announcer } from "./announcer"
import { longestFrame, newClock } from "./clock"
import { Move, findMove, watchFingers } from "./controls"
import { Screen, ShoutTone, newLiveState, type GameState, type LiveState } from "./gameState"
import { newProgress } from "./progress"
import { newSharpness, type Sharpness } from "./sharpness"
import { describeEnd } from "./words"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const barSteps = 50 // A bar only moves in this many steps, so the page doesn't change for every picture.
const mostPixels = { computer: 2, phone: 1.5 } // How many real pixels there are for each one, at most.
const restartWait = 700 // So a last jump doesn't start a new run right away, in milliseconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Runs the game: it moves the rules ahead, draws them, and passes on what the player does.
export class LiveGame {
	private readonly announcer: Announcer
	private readonly clock = newClock()
	private readonly dice = newDice(Math.random)
	private readonly progress = newProgress()
	private readonly sharpness: Sharpness
	private readonly sound = newGameSound()
	private readonly state: LiveState
	private readonly view: GameView

	private endedAt = 0
	private frame = 0 // The next frame that the browser will ask for.
	private lastFrame = 0
	private run: Run

	constructor(
		private readonly canvas: HTMLCanvasElement,
		private readonly events: GameEvents
	) {
		const { dice, sound } = this
		const isPhone = matchMedia("(pointer: coarse)").matches
		const most = isPhone ? mostPixels.phone : mostPixels.computer
		this.run = this.createRun()
		this.sharpness = newSharpness(Math.min(devicePixelRatio, most))
		this.state = newLiveState(events.onChange)
		this.announcer = newAnnouncer(dice, isPhone, sound, this.state)
		this.view = newGameView(canvas, dice, { isCalm: prefersStillness(), isPhone })
	}

	/**
	 * @param move - What the player wants
	 */
	move(move: Move) {
		const { run } = this
		if (this.state.read().screen !== Screen.running) return
		switch (move) {
			case Move.dash: run.dash(); break
			case Move.duck: run.duck(); break
			case Move.jump: run.jump(); break
			case Move.left: run.move(-1); break
			case Move.pause: this.pause(); break
			case Move.right: run.move(1); break
			case Move.yarn: run.rollYarn(); break
		}
	}

	// Shows the first screen. Everything stops by itself once the signal says so.
	open() {
		const { canvas, events: { signal }, progress: { best, done }, state } = this
		const _pause = () => this.move(Move.pause)
		const size = new ResizeObserver(() => this.fit())
		addEventListener("blur", _pause, { signal })
		addEventListener("keydown", (event) => this.pressKey(event), { signal })
		document.addEventListener("focusin", () => {
			if (this.isElsewhere()) _pause()
		}, { signal })
		document.addEventListener("visibilitychange", _pause, { signal })
		signal.addEventListener("abort", () => {
			size.disconnect()
			this.close()
		})
		size.observe(canvas)
		watchFingers(canvas, (move) => this.move(move), signal)
		this.fit()
		state.change({ best, done, screen: Screen.menu })
		this.askForFrame()
	}

	resume() {
		this.canvas.focus() // This also scrolls to it, for a phone on its side.
		this.state.change({ screen: Screen.running })
	}

	start() {
		const { announcer, clock, sound, state, view } = this
		this.run = this.createRun()
		this.run.start()
		clock.reset()
		sound.setPlace(Place.mainBoard)
		view.reset()
		state.change({ fresh: [], note: null, result: null })
		this.showRun()
		this.resume()
		announcer.shout("Run!", ShoutTone.good)
	}

	toggleSound() {
		this.state.change({ isSoundOn: this.sound.toggle() })
	}

	private askForFrame() {
		this.frame = requestAnimationFrame((time) => this.playFrame(time))
	}

	private checkGoals() {
		const { announcer, progress, run, state } = this
		const reached = listReachedGoals(progress.done, run.score.tally)
		if (!reached.length) return
		for (let i = 0, len = reached.length; i < len; i++) {
			announcer.celebrate(reached[i])
			progress.finishGoal(reached[i].id)
		}
		state.change({ done: progress.done, fresh: [...state.read().fresh, ...reached] })
	}

	private close() {
		cancelAnimationFrame(this.frame)
		this.sound.close()
		this.view.dispose()
	}

	/**
	 * @returns A run that hasn't started
	 */
	private createRun() {
		return newRun(this.dice, (message) => this.hear(message))
	}

	private end() {
		const { progress, run, state } = this
		const { tally } = run.score
		const score = run.getPoints()
		const isBest = progress.keepScore(score)
		this.endedAt = performance.now()
		this.checkGoals()
		this.showRun()
		state.change({
			best: progress.best,
			result: {
				...describeEnd(run.stoppedBy),
				bits: tally[Count.bits],
				isBest,
				meters: tally[Count.meters],
				score
			},
			screen: Screen.over
		})
	}

	private fit() {
		const { canvas: { clientHeight, clientWidth }, run, sharpness, view } = this
		if (!clientHeight || !clientWidth) return
		view.resize(clientWidth, clientHeight, sharpness.value)
		view.setShadows(sharpness.hasShadows)
		view.draw(run, 0)
	}

	/**
	 * @param message - What just happened in the run
	 */
	private hear(message: Message) {
		const { announcer, clock, run, state, view } = this
		announcer.hear(message, run)
		view.hear(message, run)
		switch (message.news) {
			case News.hurt:
				clock.slowDown()
				state.change({ hits: state.read().hits + 1 })
				break
			case News.saved: clock.slowDown(); break
			case News.stopped: this.end(); break
		}
	}

	/**
	 * @returns Whether the visitor is on something outside the game, such as the menu of the site
	 */
	private isElsewhere() {
		const { activeElement, body } = document
		const { parentElement } = this.canvas
		if (!activeElement || !parentElement || activeElement === body) return false
		return !parentElement.contains(activeElement)
	}

	private pause() {
		this.state.change({ screen: Screen.paused })
	}

	/**
	 * @param time - The time, in milliseconds
	 */
	private playFrame(time: number) {
		const { announcer, sharpness, state, view } = this
		const passed = Math.max(0, time - (this.lastFrame || time)) / 1000
		const shown = Math.min(passed, longestFrame)
		this.lastFrame = time
		this.askForFrame()
		if (state.read().screen === Screen.paused) return
		if (this.run.isRunning()) this.step(shown)
		announcer.step(shown)
		view.draw(this.run, shown)
		if (sharpness.check(passed)) this.fit()
	}

	/**
	 * @param event - The key
	 */
	private pressKey(event: KeyboardEvent) {
		const { altKey, code, ctrlKey, metaKey, repeat } = event
		if (altKey || ctrlKey || metaKey || this.isElsewhere()) return
		switch (this.state.read().screen) {
			case Screen.menu:
			case Screen.over: this.pressStart(event); break
			case Screen.paused:
				// The key that paused the game may still be down
				if (code === "KeyP" && !repeat) this.resume()
				break
			case Screen.running: this.pressMove(event); break
		}
	}

	/**
	 * @param event - The key, during a run
	 */
	private pressMove(event: KeyboardEvent) {
		const move = findMove(event.code)
		if (!move) return
		event.preventDefault()
		if (!event.repeat) this.move(move)
	}

	/**
	 * @param event - The key, before or after a run
	 */
	private pressStart(event: KeyboardEvent) {
		const { code, repeat } = event
		const isOnButton = Boolean(document.activeElement && document.activeElement.matches("a, button"))
		const isTooSoon = performance.now() - this.endedAt < restartWait
		if (code !== "Enter" && code !== "Space") return
		if (isOnButton && !isTooSoon && !repeat) return // The button already listens to these keys.
		event.preventDefault()
		if (!isTooSoon && !repeat) this.start()
	}

	private showRun() {
		const { run: { chase, runner, score, far }, state } = this
		state.change({
			bits: score.tally[Count.bits],
			chase: roundShare(chase.getShare()),
			dash: roundShare(runner.charge / bitsForDash),
			hearts: runner.hearts,
			magnet: roundShare(runner.magnetLeft / mostMagnet),
			score: score.getPoints(far),
			streak: score.getStreak(),
			yarn: runner.yarn
		})
	}

	/**
	 * @param passed - How far to move ahead, in seconds
	 */
	private step(passed: number) {
		const { clock, run, sound } = this
		const steps = clock.split(passed)
		for (let i = 0, len = steps.length; i < len; i++) run.step(steps[i])
		if (!run.isRunning()) return
		sound.playSong()
		this.checkGoals()
		this.showRun()
	}
}

/**
 * @param canvas - Where to draw
 * @param events - Who hears about changes, and when to stop
 * @returns The game, before its first screen
 */
export function newLiveGame(canvas: HTMLCanvasElement, events: GameEvents) {
	return new LiveGame(canvas, events)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type GameEvents = {
	onChange: (state: GameState) => void
	signal: AbortSignal // Stops the game.
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param share - How full a bar is
 * @returns The closest step above it, from 0 to 1
 */
function roundShare(share: number) {
	return Math.min(1, Math.ceil(share * barSteps) / barSteps)
}
