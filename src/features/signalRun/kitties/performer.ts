// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Vector3 } from "three"
import type { Attack } from "@/features/signalRun/attacks/attack"
import { laneWidth } from "@/features/signalRun/road/places"
import { Phase, type Run } from "@/features/signalRun/rules/run"
import type { Runner } from "@/features/signalRun/rules/runner"
import type { Backstage, Moment } from "@/features/signalRun/scene/backstage"
import type { Pose } from "@/shared/catMotions/catPoses"
import { run as gallop } from "@/shared/catMotions/running"
import type { CatName } from "@/shared/cats/catName"
import { ease, limit, mix } from "@/shared/helpers/numbers"
import type { Hideout, HideoutSpot } from "./hideout"
import { findBoxHeight } from "./hideoutBoxes"
import { newHideoutRow, type HideoutRow } from "./hideoutRow"
import { newKitty, type Kitty } from "./kitty"
import { leap } from "./kittyPoses"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const seatHeight = 15 // How high a kitty sits inside its box, so its whole head shows.

const popTime = { from: 2.7, hide: 0.2, show: 0.45 } // When a kitty shows up, and how long that takes, in seconds.
const sinking = { extra: 34, share: 1.25 } // How far a hidden kitty is below the edge of its box.

const entry = { from: 1.75, length: 0.5 } // When a kitty comes out of its box to attack, in seconds.

const chase = { ahead: 165, apart: 26, hop: 30, leaving: 800 }
const ending = { from: 150, hop: 30, time: 0.7 } // How a kitty jumps to the spark that got caught.
const leaving = { from: 14, hop: 10, to: 58, x: 74 } // How a kitty gets out of the way behind the spark.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Plays one kitty. It hides in a box, pops up when the spark comes, and then turns up in the next box. What makes each
// kitty special is in a class of its own.
export abstract class Performer {
	protected readonly kitty: Kitty
	protected shown: Hideout | null = null // The box it's in.

	private readonly row: HideoutRow

	private readonly chaseFrom = new Vector3() // Where it was when the yarn was rolled.
	private rise = 1 // 0 is hidden, and 1 sits up in the box.
	private wasChasing = false

	constructor(
		name: CatName,
		private readonly part: Part,
		backstage: Backstage
	) {
		this.kitty = newKitty(name)
		this.row = newHideoutRow(name, backstage)
		backstage.world.add(this.kitty.group)
		this.reset()
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 * @param others - The boxes of the other kitties
	 */
	draw(run: Run, moment: Moment, others: readonly Hideout[]) {
		this.relax(moment.now)
		if (run.phase === Phase.over) {
			this.drawEnd(run, moment)
			return
		}
		const isChasing = run.chase.isOn()
		if (isChasing && !this.wasChasing) this.startChase()
		this.moveBoxes(run, others)
		if (isChasing) this.drawChase(run, moment)
		else this.drawHideout(run, moment)
		this.wasChasing = isChasing
	}

	/**
	 * @returns The boxes of this kitty
	 */
	listHideouts() {
		return this.row.list()
	}

	// Goes back to where a run begins.
	reset() {
		const { part: { first }, row } = this
		row.clear()
		row.add({ ...first, attack: null, bottom: 0 })
		this.rise = 1
		this.shown = row.list()[0]
		this.wasChasing = false
	}

	/**
	 * Sits around the spark that got caught.
	 *
	 * @param now - The time, in seconds
	 */
	protected celebrate(now: number) {
		this.kitty.pose(this.findHappyPose(now))
	}

	/**
	 * What a kitty does when it's bored.
	 *
	 * @param pose - How it sits
	 * @param mood - What it feels like, from -1 to 1
	 * @param now - The time, in seconds
	 * @returns How it sits now
	 */
	protected fidget(pose: Pose, mood: number, now: number): Pose {
		if (mood <= 0.7) return pose
		const lick = Math.sin(now * 9) * 8
		return { ...pose, frontRight: lick - 72, frontRightShin: lick - 118, nod: 22 + lick * 0.6 }
	}

	/**
	 * @param wait - How long until the spark is there, in seconds
	 * @returns How far the kitty has come out to attack, from 0 to 1
	 */
	protected findEntry(wait: number) {
		return ease(0, entry.length, entry.from - wait)
	}

	/**
	 * @param now - The time, in seconds
	 * @returns A pose that looks down at the spark
	 */
	protected findHappyPose(now: number): Pose {
		const { part: { delay }, kitty } = this
		return {
			...kitty.sitting,
			frontLeft: -4,
			frontLeftShin: -2,
			nod: 24 + this.findPat(now) * 5,
			tailSide: Math.sin(now * 2 + delay * 3) * 14,
			tilt: Math.sin(now * 1.7 + delay * 3) * 9
		}
	}

	/**
	 * @param attack - An attack
	 * @returns Where the box for it goes
	 */
	protected findHideout(attack: Attack): HideoutSpot {
		const { at, side } = attack
		return { at, attack, bottom: 0, side }
	}

	/**
	 * @param now - The time, in seconds
	 * @returns How far up a patting paw is, from 0 to 1
	 */
	protected findPat(now: number) {
		return Math.max(0, Math.sin(now * 5 + this.part.delay * 6))
	}

	/**
	 * @param attack - What the kitty does
	 * @param hideout - The box it starts from
	 * @param run - The run
	 * @param moment - The time
	 */
	protected abstract perform(attack: Attack, hideout: Hideout, run: Run, moment: Moment): void

	/**
	 * Moves off the road once the spark is past, so nobody blocks the view.
	 *
	 * @param runner - The spark
	 */
	protected stepAside({ x }: Runner) {
		const { position } = this.kitty.group
		const share = ease(leaving.from, leaving.to, position.z)
		const side = position.x < x ? -1 : 1
		position.x = mix(position.x, side * leaving.x, share)
		position.y += Math.sin(share * Math.PI) * leaving.hop
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 */
	private drawChase({ chase: yarn }: Run, { now }: Moment) {
		const { chaseFrom, kitty, part: { delay, lane } } = this
		const { position, rotation } = kitty.group
		const start = ease(0, 0.8, yarn.getPassed())
		const gone = ease(0.9, 0, yarn.left) ** 2 * chase.leaving
		const goal = Math.sin(now * 5 + delay * 9) * 5 - chase.ahead - Math.abs(lane) * chase.apart
		position.set(
			mix(chaseFrom.x, lane * laneWidth, start),
			mix(chaseFrom.y, 0, start) + Math.sin(start * Math.PI) * chase.hop,
			mix(chaseFrom.z, goal, start) - gone
		)
		rotation.y = Math.PI * start
		kitty.pose(gallop(now * 1.25 + delay))
		kitty.meow(yarn.getPassed() < 0.7)
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 */
	private drawEnd({ far, runner }: Run, { now, sinceEnd }: Moment) {
		const { kitty, part: { last }, row } = this
		const { position, rotation } = kitty.group
		const share = ease(0, ending.time, sinceEnd)
		const x = runner.lane * laneWidth + last.across
		row.draw(far)
		row.makeRoom(far)
		position.set(
			mix(last.across * 3, x, share),
			Math.sin(share * Math.PI) * ending.hop,
			mix(-ending.from, last.away, share)
		)
		rotation.y = last.yaw
		if (share < 1) kitty.pose(leap)
		else this.celebrate(now)
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 */
	private drawHideout(run: Run, moment: Moment) {
		const { kitty } = this
		this.moveOn(run)
		const hideout = this.shown
		if (!hideout) {
			kitty.group.visible = false
			return
		}
		this.rise = limit(this.rise + this.findRiseStep(hideout, run, moment.passed), 0, 1)
		hideout.box.rotation.z = Math.sin(this.rise * Math.PI) * Math.sin(moment.now * 34) * 0.05
		this.sitInBox(hideout, run)
		this.watch(run, moment.now)
		if (hideout.attack && this.rise === 1) this.perform(hideout.attack, hideout, run, moment)
	}

	/**
	 * @param hideout - The box it's in
	 * @param run - The run
	 * @param passed - The time since the last picture, in seconds
	 * @returns How much further it comes up now. Negative when it hides.
	 */
	private findRiseStep(hideout: Hideout, run: Run, passed: number) {
		const isNear = run.phase === Phase.ready || run.getWait(hideout.at) < popTime.from
		const isWanted = hideout === this.row.choose(run)
		if (isNear && isWanted) return passed / popTime.show
		return -passed / popTime.hide
	}

	/**
	 * Takes boxes away behind the spark, and puts new ones far ahead.
	 *
	 * @param run - The run
	 * @param others - The boxes of the other kitties
	 */
	private moveBoxes(run: Run, others: readonly Hideout[]) {
		const { kitty, row } = this
		const { attacks, far } = run
		const attack = attacks.find((item) => item.kitty === kitty.name && !row.hasAttack(item))
		row.dropPassed(far)
		if (attack) row.add(this.findHideout(attack))
		else if (run.isRunning()) row.addAhead(far, others)
		row.draw(far)
	}

	/**
	 * Once a kitty is hidden, or its box is gone, it turns up in the next one.
	 *
	 * @param run - The run
	 */
	private moveOn(run: Run) {
		const { rise, row, shown } = this
		const next = row.choose(run)
		const isStillThere = Boolean(shown && row.has(shown)) && rise > 0
		if (next === shown || isStillThere) return
		this.rise = 0
		this.shown = next
	}

	/**
	 * Forgets everything that the last picture did.
	 *
	 * @param now - The time, in seconds
	 */
	private relax(now: number) {
		const { kitty, part: { delay } } = this
		kitty.group.rotation.set(0, 0, 0)
		kitty.group.visible = true
		kitty.meow(false)
		kitty.shutEyes(Math.sin(now * 1.1 + delay * 40) > 0.985)
	}

	/**
	 * @param hideout - The box
	 * @param run - The run
	 */
	private sitInBox(hideout: Hideout, { far, runner }: Run) {
		const { kitty: { group, name }, rise } = this
		const share = ease(0, 1, rise)
		const depth = (findBoxHeight(name) + sinking.extra) * sinking.share
		const bounce = Math.sin(share * Math.PI) * 7
		const x = hideout.getX()
		const z = far - hideout.at
		group.position.set(x, hideout.bottom + seatHeight - (1 - share) * depth + bounce, z)
		group.rotation.y = Math.atan2(runner.x * 0.6 - x, 90 - z)
		group.visible = rise > 0
	}

	private startChase() {
		const { chaseFrom, kitty, row } = this
		chaseFrom.copy(kitty.group.position)
		chaseFrom.y = Math.max(0, chaseFrom.y)
		row.forgetAttacks()
		this.rise = 0
		this.shown = null
	}

	/**
	 * Sits in the box and watches the spark.
	 *
	 * @param run - The run
	 * @param now - The time, in seconds
	 */
	private watch({ runner }: Run, now: number) {
		const { kitty, part: { delay } } = this
		const mood = Math.sin(now * 0.5 + delay * 30)
		const wave = Math.sin(now * 2.2 + delay * 12)
		kitty.pose(this.fidget({
			...kitty.sitting,
			bounce: wave * 5,
			look: limit(runner.x * 0.25, -20, 20),
			nod: 6 + wave * 2,
			tailSide: Math.sin(now * 2.4 + delay) * 16,
			tailUp: 46,
			tilt: mood * 11
		}, mood, now))
	}
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// Where a kitty is when nobody attacks.
export type Part = {
	delay: number // So they don't all move at the same time.
	first: { at: number, side: number } // Its first box.
	lane: number // The lane it takes when it chases the yarn.
	last: { across: number, away: number, yaw: number } // Where it sits when the run is over, around the spark.
}
