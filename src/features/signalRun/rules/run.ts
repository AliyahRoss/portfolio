// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Attack } from "@/features/signalRun/attacks/attack"
import { findPace } from "@/features/signalRun/road/pace"
import { countPlaces } from "@/features/signalRun/road/places"
import { newRoadPlan, type RoadPlan } from "@/features/signalRun/road/roadPlan"
import type { Thing } from "@/features/signalRun/things/thing"
import type { Dice } from "@/shared/helpers/dice"
import { catchUp, mix } from "@/shared/helpers/numbers"
import { Count } from "./goals"
import { News, type Message } from "./news"
import { Hit, newRunner } from "./runner"
import { newScore } from "./score"
import { newYarnChase } from "./yarnChase"

// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum Phase {
	over = "over",
	ready = "ready",
	running = "running"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const behind = { attack: 130, thing: 160 } // How far behind the spark something is before it's cleared away.

const dashPace = 1.9 // A dash is this many times as fast.
const hurtPace = 0.45 // The share of its speed that's left after a hit.
const paceChange = 3.2 // How quickly it gets back to its normal speed.
const startPace = 150

const streakPerReward = 3

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// One run, from the start to the last heart. It knows nothing about pictures or sound.
export class Run {
	readonly chase = newYarnChase()
	readonly runner = newRunner()
	readonly score = newScore()

	attacks: Attack[] = []
	things: Thing[] = []

	far = 0 // How far the spark has run.
	pace = startPace
	passed = 0 // How long the current step is, in seconds.
	phase = Phase.ready
	stoppedBy: Attack | null = null // Null if it was a part of the board.
	time = 0 // In seconds.

	private readonly plan: RoadPlan

	constructor(
		dice: Dice,
		readonly tell: (message: Message) => void // Passes on what happens.
	) {
		this.plan = newRoadPlan(dice)
	}

	dash() {
		const { runner } = this
		if (!this.isRunning() || runner.isDashing()) return
		const news = runner.dash() ? News.dashed : News.dashMissing
		this.tell({ news })
	}

	duck() {
		if (!this.isRunning()) return
		this.runner.duck()
		this.tell({ news: News.ducked })
	}

	/**
	 * @returns The points so far
	 */
	getPoints() {
		return this.score.getPoints(this.far)
	}

	/**
	 * @param at - How far along the road
	 * @returns How long it takes to get there, in seconds. Negative once it's behind the spark.
	 */
	getWait(at: number) {
		return (at - this.far) / this.pace
	}

	/**
	 * @param by - How much the streak grows
	 */
	growStreak(by: number) {
		const { score } = this
		if (score.growStreak(by)) this.tell({ news: News.streakGrew, points: score.getStreak() })
	}

	/**
	 * @param attack - The kitty that hit the spark, or null for a part of the board
	 * @returns Whether it did anything
	 */
	hurt(attack: Attack | null) {
		const { far, runner, score } = this
		switch (runner.takeHit()) {
			case Hit.nothing: return false
			case Hit.shield:
				score.loseStreak(far)
				this.tell({ news: News.saved })
				return true
			case Hit.heart:
				score.loseStreak(far)
				this.pace *= hurtPace
				this.tell({ news: News.hurt })
				if (!runner.hearts) this.stop(attack)
				return true
		}
	}

	/**
	 * @returns Whether the spark is on its way
	 */
	isRunning() {
		return this.phase === Phase.running
	}

	jump() {
		if (this.isRunning()) this.runner.jump()
	}

	/**
	 * @param way - -1 is left, and 1 right
	 */
	move(way: number) {
		if (this.isRunning() && this.runner.move(way)) this.tell({ news: News.moved })
	}

	/**
	 * @param message - What the spark did well, and what it's worth before the streak
	 */
	reward(message: Message & { points: number }) {
		this.growStreak(streakPerReward)
		this.tell({ ...message, points: this.score.add(message.points) })
	}

	rollYarn() {
		const { chase, runner, score } = this
		if (!this.isRunning() || chase.isOn()) return
		if (!runner.rollYarn()) {
			this.tell({ news: News.yarnMissing })
			return
		}
		this.attacks = []
		chase.start(runner.x)
		score.count(Count.rolledYarn)
		this.tell({ news: News.yarnRolled })
	}

	/**
	 * @param thing - What gets knocked off the road
	 */
	smash(thing: Thing) {
		thing.isGone = true
		this.tell({ news: News.thingSmashed, thing })
	}

	start() {
		this.phase = Phase.running
	}

	/**
	 * @param passed - The time since the last step, in seconds
	 */
	step(passed: number) {
		if (!this.isRunning()) return
		this.passed = passed
		this.time += passed
		this.chase.step(passed)
		this.moveRunner()
		this.clearRoad()
		this.extendRoad()
		this.stepThings()
		this.stepAttacks()
		this.score.measure(this.far)
		this.checkPlace()
	}

	private checkPlace() {
		const { far, score: { tally } } = this
		const places = countPlaces(far)
		if (places === tally[Count.place]) return
		tally[Count.place] = places
		this.tell({ news: News.placeReached })
	}

	private clearRoad() {
		const { far } = this
		this.attacks = this.attacks.filter(({ at }) => far - at < behind.attack)
		this.things = this.things.filter(({ at, isGone }) => !isGone && far - at < behind.thing)
	}

	private extendRoad() {
		const { chase, far, pace, plan, runner: { hearts, yarn }, time } = this
		const { attacks, things } = plan.extend({ far, hearts, pace, time, yarn })
		// While the kitties are busy with the yarn, nobody waits further along the road either.
		if (!chase.isOn()) this.attacks.push(...attacks)
		this.things.push(...things)
	}

	private moveRunner() {
		const { passed, runner } = this
		const boost = runner.isDashing() ? dashPace : 1
		this.pace = mix(this.pace, findPace(this.time) * boost, catchUp(paceChange, passed))
		this.far += this.pace * passed
		const { hasJumped, hasLanded } = runner.step(passed)
		if (hasJumped) this.tell({ news: News.jumped })
		if (hasLanded) this.tell({ news: News.landed })
	}

	private stepAttacks() {
		const { attacks } = this
		for (let i = 0, len = attacks.length; i < len; i++) attacks[i].step(this)
	}

	private stepThings() {
		const { things } = this
		for (let i = 0, len = things.length; i < len; i++) things[i].step(this)
	}

	/**
	 * @param attack - The kitty that ended it, or null for a part of the board
	 */
	private stop(attack: Attack | null) {
		this.attacks = []
		this.phase = Phase.over
		this.stoppedBy = attack
		this.tell({ news: News.stopped })
	}
}

/**
 * @param dice - The dice
 * @param tell - Hears about everything that happens
 * @returns The run, which hasn't started yet
 */
export function newRun(dice: Dice, tell: (message: Message) => void) {
	return new Run(dice, tell)
}
