// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { describe, expect, test } from "vitest"
import { AttackKind, type Attack } from "@/features/signalRun/attacks/attack"
import { settledAt } from "@/features/signalRun/attacks/block"
import { pounceTimes } from "@/features/signalRun/attacks/pounce"
import { laneWidth, lanes } from "@/features/signalRun/road/places"
import { Gate } from "@/features/signalRun/things/gate"
import { Hurdle } from "@/features/signalRun/things/hurdle"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import { createThing } from "@/features/signalRun/things/things"
import { Wall } from "@/features/signalRun/things/wall"
import { newDice } from "@/shared/helpers/dice"
import { News, type Message } from "./news"
import { Phase, newRun, type Run } from "./run"
import { bitsForDash } from "./runner"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const frame = 1 / 60 // In seconds.
const reactionTime = 0.22 // How long before a danger the player jumps or ducks, in seconds.
const roads = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const runLength = 240 // In seconds.
const sight = 0.5 // How far ahead the player looks, in seconds.

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

describe("the road", () => {
	test.each(roads)("always leaves a way through (road %i)", (road) => {
		const { run, said } = startRun(road)
		pass(run, runLength, playWell)
		expect(run.phase).toBe(Phase.running)
		expect(said.filter((news) => news === News.hurt || news === News.saved).length).toBeLessThanOrEqual(1)
	})
})

describe("a run", () => {
	test("ends after three hits", () => {
		const { run, said } = startRun(5)
		pass(run, 120, doNothing)
		expect(run.phase).toBe(Phase.over)
		expect(said.filter((news) => news === News.hurt)).toHaveLength(3)
	})

	test("lets the shield take one hit", () => {
		const { run, said } = startRun(5)
		run.runner.takeShield()
		run.things.push(createThing(ThingKind.capacitor, 40, 0))
		pass(run, 0.5, doNothing)
		expect(said).toContain(News.saved)
		expect(run.runner.hearts).toBe(3)
	})

	test("only dashes with enough bits, and then goes through everything", () => {
		const { run, said } = startRun(5)
		run.dash()
		expect(said).toContain(News.dashMissing)
		run.runner.charge = bitsForDash
		run.dash()
		run.things.push(createThing(ThingKind.capacitor, 60, 0))
		pass(run, 0.6, doNothing)
		expect(said).toContain(News.thingSmashed)
		expect(run.runner.hearts).toBe(3)
	})

	test("keeps every kitty away while they chase the yarn", () => {
		const { run } = startRun(5)
		pass(run, 3, playWell)
		run.runner.takeYarn()
		run.rollYarn()
		pass(run, 4.5, (now) => {
			playWell(now)
			expect(now.attacks).toHaveLength(0)
		})
		expect(run.runner.yarn).toBe(0)
	})

	test("only fits under a gate while ducking", () => {
		const { run, said } = startRun(5)
		run.things.push(createThing(ThingKind.ribbon, 60, 0))
		pass(run, 0.6, (now) => now.duck())
		expect(said).not.toContain(News.hurt)
		run.things.push(createThing(ThingKind.ribbon, run.far + 60, 0))
		run.runner.duckLeft = 0
		pass(run, 0.6, doNothing)
		expect(said).toContain(News.hurt)
	})
})

describe("a prize", () => {
	test("gives back a heart, but never more than three", () => {
		const { run } = startRun(5)
		run.runner.hearts = 2
		run.things.push(createHigh(ThingKind.heart, 40), createHigh(ThingKind.heart, 60))
		pass(run, 0.6, doNothing)
		expect(run.runner.hearts).toBe(3)
	})
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param kind - A prize
 * @param at - How far along the road
 * @returns The prize, as high as the road puts it
 */
function createHigh(kind: ThingKind, at: number) {
	const prize = createThing(kind, at, 0)
	prize.y = 11
	return prize
}

// A player who fell asleep.
function doNothing() {}

/**
 * @param attack - An attack
 * @param wait - How long until the spark is there, in seconds
 * @returns Whether its kitty has picked a lane, and blocks it
 */
function isBlocking({ kind }: Attack, wait: number) {
	if (wait < -0.08) return false
	switch (kind) {
		case AttackKind.block: return wait < settledAt
		case AttackKind.pounce: return wait < pounceTimes.locked
		default: return false
	}
}

/**
 * @param run - The run
 * @returns The lanes that something will block within the next moment
 */
function listBlockedLanes(run: Run) {
	const walls = run.things
		.filter((thing) => thing instanceof Wall && !thing.isGone)
		.filter(({ at }) => run.getWait(at) > -0.06 && run.getWait(at) < sight)
		.map((wall) => lanes.filter((lane) => Math.abs(lane * laneWidth - wall.x) < (wall as Wall).size.halfWidth + 1))
	const kitties = run.attacks
		.filter((attack) => isBlocking(attack, run.getWait(attack.at)))
		.map(({ x }) => lanes.filter((lane) => Math.abs(lane * laneWidth - x) < laneWidth / 2))
	return [...walls, ...kitties].flat()
}

/**
 * @param run - The run
 * @param seconds - How long
 * @param play - What the player does before every step
 */
function pass(run: Run, seconds: number, play: (run: Run) => void) {
	for (let step = 0, len = seconds / frame; step < len && run.phase !== Phase.over; step++) {
		play(run)
		run.step(frame)
	}
}

/**
 * Plays like a careful person, who looks half a second ahead.
 *
 * @param run - The run
 */
function playWell(run: Run) {
	const { attacks, runner, things } = run
	const _isNow = (at: number) => run.getWait(at) > -0.06 && run.getWait(at) < reactionTime
	const _isAhead = (x: number, halfWidth: number) => Math.abs(x - runner.lane * laneWidth) < halfWidth
	const gate = things.find((thing) => thing instanceof Gate && !thing.isGone && _isNow(thing.at))
	const hurdle = things.find((thing) => {
		return thing instanceof Hurdle && !thing.isGone && _isNow(thing.at) && _isAhead(thing.x, thing.size.halfWidth)
	})
	const slam = attacks.find(({ at, kind }) => kind === AttackKind.slam && _isNow(at))
	const swipe = attacks.find(({ at, kind }) => kind === AttackKind.swipe && _isNow(at))
	const mustDuck = Boolean(gate || swipe)
	const mustJump = Boolean(hurdle || slam) && !mustDuck

	stepAside(run)
	if (mustDuck && runner.duckLeft < 0.1) run.duck()
	if (mustJump && runner.y <= 0) run.jump()
}

/**
 * @param road - Any whole number above 0. The same number always gives the same road.
 * @returns A run that has started, and everything it said
 */
function startRun(road: number) {
	const said: News[] = []
	let last = road
	const dice = newDice(() => {
		last = last * 16807 % 2147483647
		return last / 2147483647
	})
	const run = newRun(dice, ({ news }: Message) => said.push(news))
	run.start()
	return { run, said }
}

/**
 * @param run - The run
 */
function stepAside(run: Run) {
	const { runner } = run
	const blocked = listBlockedLanes(run)
	const [open = runner.lane] = lanes
		.filter((lane) => !blocked.includes(lane))
		.sort((one, other) => Math.abs(one - runner.lane) - Math.abs(other - runner.lane))
	if (open !== runner.lane) run.move(Math.sign(open - runner.lane))
}
