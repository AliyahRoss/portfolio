// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Attack } from "@/features/signalRun/attacks/attack"
import type { Thing } from "@/features/signalRun/things/thing"
import { createThing } from "@/features/signalRun/things/things"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import { CatName } from "@/shared/cats/catName"
import type { Dice } from "@/shared/helpers/dice"
import { findPace } from "./pace"
import { Place, findPlace, placeLength } from "./places"
import { newRoadBuilder, type RoadBuilder } from "./roadBuilder"
import { Row, opening, pickRow } from "./rows"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const firstRow = 430
const slowestPace = 150
const viewDistance = 1000 // The road is planned this far ahead.

const kittyRest = 4.6 // How long the same kitty leaves the spark alone, in seconds.
const luck = { attack: 0.34, gift: 0.08, mostExtraAttack: 0.2, yarn: 0.07 }
const mostYarn = 2 // The road offers no more yarn to someone who carries this much.

// The time between two rows, in seconds. It gets shorter during the first few minutes.
const rowTime = { least: 0.68, shrink: 190, start: 1.08 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Decides what comes next on the road, and when.
export class RoadPlan {
	private next = firstRow // Where the next row goes.
	private nextSign = placeLength
	private rows = 0

	private readonly builder: RoadBuilder
	private readonly lastAttacks = new Map<CatName, number>() // Where each kitty attacked last.

	constructor(
		private readonly dice: Dice
	) {
		this.builder = newRoadBuilder(dice)
	}

	/**
	 * @param needs - What the road has to know about the run
	 * @returns The new things and attacks, up to the edge of what's in view
	 */
	extend(needs: RoadNeeds) {
		const attacks: Attack[] = []
		const things: Thing[] = []
		while (this.next < needs.far + viewDistance) {
			const row = this.addRow(needs)
			attacks.push(...row.attacks)
			things.push(...this.takeSigns(), ...row.things)
		}
		return { attacks, things }
	}

	/**
	 * @param needs - What the road has to know about the run
	 * @returns The things and attacks of the next row
	 */
	private addRow(needs: RoadNeeds) {
		const { builder, lastAttacks, next, rows } = this
		const time = needs.time + (next - needs.far) / Math.max(slowestPace, needs.pace)
		const pace = findPace(time)
		const gap = Math.max(rowTime.least, rowTime.start - time / rowTime.shrink) * pace
		const row = rows < opening.length ? opening[rows] : this.chooseRow(time, needs)
		const built = builder.build(row, { at: next, gap, hearts: needs.hearts, pace })
		for (let i = 0, len = built.attacks.length; i < len; i++) {
			const { at, kitty } = built.attacks[i]
			lastAttacks.set(kitty, at)
		}
		this.next += built.length
		this.rows++
		return built
	}

	/**
	 * @param time - The time of the run, in seconds
	 * @returns A kitty's attack, or null if nobody feels like it
	 */
	private chooseAttack(time: number) {
		const { dice } = this
		const rested = Object.values(CatName).filter((name) => this.isRested(name, time))
		const isTime = dice.isLucky(luck.attack + Math.min(luck.mostExtraAttack, time / 300))
		if (!rested.length || !isTime) return null
		switch (dice.pick(rested)) {
			case CatName.kaneki: return Row.pounce
			case CatName.lady: return dice.pick([Row.slam, Row.swipe])
			case CatName.muffin: return Row.block
		}
	}

	/**
	 * @param time - The time of the run, in seconds
	 * @param needs - What the road has to know about the run
	 * @returns What comes next
	 */
	private chooseRow(time: number, { yarn }: RoadNeeds) {
		const { dice } = this
		const attack = this.chooseAttack(time)
		if (attack) return attack
		if (yarn < mostYarn && dice.isLucky(luck.yarn)) return Row.yarn
		if (dice.isLucky(luck.gift)) return Row.gift
		return pickRow(time, this.listExtraRows(time), dice)
	}

	/**
	 * @param name - The kitty
	 * @param time - The time of the run, in seconds
	 * @returns Whether its last attack was long enough ago
	 */
	private isRested(name: CatName, time: number) {
		const last = this.lastAttacks.get(name)
		return last === undefined || this.next - last >= findPace(time) * kittyRest
	}

	/**
	 * @param time - The time of the run, in seconds
	 * @returns The rows that aren't always possible
	 */
	private listExtraRows(time: number) {
		const rows: Row[] = []
		if (this.isRested(CatName.muffin, time)) rows.push(Row.roller)
		if (findPlace(this.next) === Place.memoryLane) rows.push(Row.stream, Row.stream)
		return rows
	}

	/**
	 * @returns The sign of the next place, if the road got that far
	 */
	private takeSigns() {
		if (this.next <= this.nextSign) return []
		const sign = createThing(ThingKind.sign, this.nextSign, 0)
		this.nextSign += placeLength
		return [sign]
	}
}

/**
 * @param dice - The dice
 * @returns The plan for a new run
 */
export function newRoadPlan(dice: Dice) {
	return new RoadPlan(dice)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type RoadNeeds = {
	far: number // How far the spark has run.
	hearts: number
	pace: number
	time: number // The time of the run, in seconds.
	yarn: number
}
