// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { AttackKind, type Attack } from "@/features/signalRun/attacks/attack"
import { createAttack } from "@/features/signalRun/attacks/attacks"
import { mostHearts } from "@/features/signalRun/rules/runner"
import { newBit } from "@/features/signalRun/things/bit"
import type { Thing } from "@/features/signalRun/things/thing"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import { createThing } from "@/features/signalRun/things/things"
import type { Dice } from "@/shared/helpers/dice"
import { limit } from "@/shared/helpers/numbers"
import { Place, findPlace, laneWidth, lanes } from "./places"
import { Row } from "./rows"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const bitGap = 19 // How far apart the bits in a line are.
const bitHeight = { arc: 21, ground: 5, start: 6 }
const leadIn = { arc: bitGap * 2.5, line: 40 } // How far before an obstacle its bits start.
const prizeHeight = 11

const luck = { heart: 0.5, wideResistor: 0.4 }

const hopTime = 0.82 // From a jump to the gate behind it, in seconds.
const stream = { bits: 6, length: 400, parts: 3, step: 130 }
const winding = { bits: 3, time: 0.56, walls: 4 } // The time is from one wall to the next, in seconds.

// How long a row with a kitty is, compared to a normal one.
const rowLength = { block: 1.35, paw: 1.12, pounce: 1.35, roller: 1.6, windingEnd: 0.4 }

const gates: Readonly<Record<Place, ThingKind>> = {
	[Place.mainBoard]: ThingKind.ribbon,
	[Place.powerSupply]: ThingKind.lightning,
	[Place.memoryLane]: ThingKind.ribbon,
	[Place.fanRoom]: ThingKind.ribbon
}

const walls: Readonly<Record<Place, readonly ThingKind[]>> = {
	[Place.mainBoard]: [ThingKind.capacitor],
	[Place.powerSupply]: [ThingKind.capacitor, ThingKind.coil],
	[Place.memoryLane]: [ThingKind.memory],
	[Place.fanRoom]: [ThingKind.capacitor, ThingKind.coil]
}

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Puts things on the road, one row at a time. There's always a way through.
export class RoadBuilder {
	private attacks: Attack[] = []
	private lane = 0 // The lane that was open last. The next one is never further than the spark can reach.
	private things: Thing[] = []

	constructor(
		private readonly dice: Dice
	) {}

	/**
	 * @param row - What to build
	 * @param spot - Where it goes, and how much room there is
	 * @returns What's in the row, and how far it is to the next one
	 */
	build(row: Row, spot: RowSpot) {
		this.attacks = []
		this.things = []
		const length = this.fill(row, spot)
		return { attacks: this.attacks, length, things: this.things }
	}

	/**
	 * @param kind - What the kitty does
	 * @param at - Where
	 */
	private addAttack(kind: AttackKind, at: number) {
		const { attacks, dice } = this
		attacks.push(createAttack(kind, { at, lane: dice.pick(lanes), side: dice.pick([-1, 1]) }))
	}

	/**
	 * @param at - Where
	 * @param y - How high
	 */
	private addBit(at: number, y: number) {
		const bit = newBit(at, this.lane * laneWidth, this.dice.pick([0, 1]))
		bit.y = y
		this.things.push(bit)
	}

	/**
	 * @param from - Where the first one goes
	 * @param count - How many
	 */
	private addBitArc(from: number, count: number) {
		const _findHeight = (index: number) => {
			return bitHeight.start + Math.sin(index / (count - 1) * Math.PI) * bitHeight.arc
		}
		for (let i = 0; i < count; i++) this.addBit(from + i * bitGap, _findHeight(i))
	}

	/**
	 * @param from - Where the first one goes
	 * @param count - How many
	 */
	private addBitLine(from: number, count: number) {
		for (let i = 0; i < count; i++) this.addBit(from + i * bitGap, bitHeight.ground)
	}

	/**
	 * @param kind - The prize
	 * @param at - Where
	 */
	private addPrize(kind: ThingKind, at: number) {
		const prize = createThing(kind, at, this.dice.pick(lanes) * laneWidth)
		prize.y = prizeHeight
		this.things.push(prize)
	}

	/**
	 * @param kind - What it is
	 * @param at - Where
	 * @param lane - The lane. Something wide can be in between two of them.
	 */
	private addThing(kind: ThingKind, at: number, lane: number) {
		this.things.push(createThing(kind, at, lane * laneWidth))
	}

	/**
	 * Closes two lanes. The third one is open from now on.
	 *
	 * @param open - The open lane
	 * @param at - Where
	 */
	private addWalls(open: number, at: number) {
		const closed = lanes.filter((lane) => lane !== open)
		for (let i = 0, len = closed.length; i < len; i++) this.addThing(this.chooseWall(at), at, closed[i])
		this.lane = open
	}

	/**
	 * @param spot - Where it goes
	 */
	private buildChip({ at }: RowSpot) {
		this.lane = this.dice.pick([-1, 1])
		this.addThing(ThingKind.chip, at, -this.lane / 2)
		this.addBitLine(at - leadIn.line, 5)
	}

	/**
	 * @param at - Where
	 * @param bits - How many bits lead under it
	 */
	private buildGate(at: number, bits: number) {
		this.addThing(gates[findPlace(at)], at, 0)
		this.addBitLine(at - leadIn.line, bits)
	}

	/**
	 * @param spot - Where it goes
	 */
	private buildGift({ at, hearts }: RowSpot) {
		const { dice } = this
		const isHeart = hearts < mostHearts && dice.isLucky(luck.heart)
		const kind = isHeart ? ThingKind.heart : dice.pick([ThingKind.magnet, ThingKind.shield])
		this.addPrize(kind, at)
	}

	/**
	 * @param spot - Where it goes
	 * @returns How far it is to the next row
	 */
	private buildHopAndDuck({ at, gap, pace }: RowSpot) {
		const hop = pace * hopTime
		this.addThing(ThingKind.wideResistor, at, 0)
		this.addBitArc(at - leadIn.arc, 6)
		this.buildGate(at + hop, 3)
		return gap + hop
	}

	/**
	 * @param spot - Where it goes
	 */
	private buildJumpOrDodge({ at }: RowSpot) {
		this.addWalls(this.findNearLane(), at)
		this.addThing(ThingKind.resistor, at, this.lane)
		this.addBitArc(at - leadIn.arc, 6)
	}

	/**
	 * @param spot - Where it goes
	 */
	private buildLow({ at }: RowSpot) {
		const isWide = this.dice.isLucky(luck.wideResistor)
		if (isWide) this.addThing(ThingKind.wideResistor, at, 0)
		else this.addThing(ThingKind.resistor, at, this.lane)
		this.addBitArc(at - leadIn.arc, 6)
	}

	/**
	 * @param spot - Where it goes
	 */
	private buildOneWayOut({ at }: RowSpot) {
		this.addWalls(this.findNearLane(), at)
		this.addBitLine(at - leadIn.line, 5)
	}

	/**
	 * @param spot - Where it goes
	 * @returns How far it is to the next row
	 */
	private buildRoller({ at, gap }: RowSpot) {
		const place = at + gap / 2 // It comes closer by itself, so it starts further away.
		this.addThing(ThingKind.roller, place, this.lane)
		this.attacks.push(createAttack(AttackKind.push, { at: place, lane: this.lane, side: 1 }))
		return gap * rowLength.roller
	}

	/**
	 * A long line of bits that changes lanes.
	 *
	 * @param spot - Where it goes
	 * @returns How far it is to the next row
	 */
	private buildStream({ at }: RowSpot) {
		for (let part = 0; part < stream.parts; part++) {
			this.addBitLine(at + part * stream.step, stream.bits)
			this.lane = this.findOtherLane()
		}
		return stream.length
	}

	/**
	 * @param spot - Where it goes
	 */
	private buildTall({ at }: RowSpot) {
		this.addThing(this.chooseWall(at), at, this.lane)
		this.lane = this.findOtherLane()
		this.addBitLine(at - leadIn.line, 5)
	}

	/**
	 * A few walls in a row, with a path of bits that winds through them.
	 *
	 * @param spot - Where it goes
	 * @returns How far it is to the next row
	 */
	private buildWinding({ at, gap, pace }: RowSpot) {
		const step = pace * winding.time
		for (let wall = 0; wall < winding.walls; wall++) {
			const place = at + wall * step
			this.addWalls(this.findOtherLane(), place)
			this.addBitLine(place - bitGap, winding.bits)
		}
		return winding.walls * step + gap * rowLength.windingEnd
	}

	/**
	 * @param at - Where
	 * @returns A part that's too tall to jump over
	 */
	private chooseWall(at: number) {
		return this.dice.pick(walls[findPlace(at)])
	}

	/**
	 * @param row - What to build
	 * @param spot - Where it goes, and how much room there is
	 * @returns How far it is to the next row
	 */
	private fill(row: Row, spot: RowSpot) {
		const { at, gap } = spot
		switch (row) {
			case Row.hopAndDuck: return this.buildHopAndDuck(spot)
			case Row.roller: return this.buildRoller(spot)
			case Row.stream: return this.buildStream(spot)
			case Row.winding: return this.buildWinding(spot)

			case Row.block:
				this.addAttack(AttackKind.block, at)
				return gap * rowLength.block
			case Row.pounce:
				this.addAttack(AttackKind.pounce, at)
				return gap * rowLength.pounce
			case Row.slam:
				this.addAttack(AttackKind.slam, at)
				this.addBitArc(at - leadIn.arc, 6)
				return gap * rowLength.paw
			case Row.swipe:
				this.addAttack(AttackKind.swipe, at)
				this.addBitLine(at - leadIn.arc, 6)
				return gap * rowLength.paw

			case Row.chip: this.buildChip(spot); break
			case Row.gate: this.buildGate(at, 6); break
			case Row.gift: this.buildGift(spot); break
			case Row.jumpOrDodge: this.buildJumpOrDodge(spot); break
			case Row.low: this.buildLow(spot); break
			case Row.oneWayOut: this.buildOneWayOut(spot); break
			case Row.tall: this.buildTall(spot); break
			case Row.yarn: this.addPrize(ThingKind.yarn, at); break
		}
		return gap
	}

	/**
	 * @returns The same lane, or one next to it
	 */
	private findNearLane() {
		return limit(this.lane + this.dice.pick(lanes), -1, 1)
	}

	/**
	 * @returns A lane right next to the open one
	 */
	private findOtherLane() {
		if (this.lane) return 0
		return this.dice.pick([-1, 1])
	}
}

/**
 * @param dice - The dice
 * @returns The builder, with the middle lane open
 */
export function newRoadBuilder(dice: Dice) {
	return new RoadBuilder(dice)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type RowSpot = {
	at: number
	gap: number // How far it is to the next row, normally.
	hearts: number // How many the spark has left.
	pace: number
}
