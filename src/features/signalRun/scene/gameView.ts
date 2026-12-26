// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Vector3 } from "three"
import type { Attack } from "@/features/signalRun/attacks/attack"
import type { Performer } from "@/features/signalRun/kitties/performer"
import { createPerformer } from "@/features/signalRun/kitties/performers"
import { createSurfaces } from "@/features/signalRun/models/surfaces"
import { News, type Message } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import { newLooseBoxes, type LooseBoxes } from "@/features/signalRun/street/looseBoxes"
import { newStreet, type Street } from "@/features/signalRun/street/street"
import type { Thing } from "@/features/signalRun/things/thing"
import { CatName } from "@/shared/cats/catName"
import type { Dice } from "@/shared/helpers/dice"
import type { Backstage } from "./backstage"
import { newCrumbs, type Burst, type Crumbs } from "./crumbs"
import { newFollowCamera, type FollowCamera } from "./followCamera"
import { newLooseYarn } from "./looseYarn"
import { newRoadLights, type RoadLights } from "./roadLights"
import { newRoadMarks } from "./roadMarks"
import { newSpark } from "./spark"
import { newStage, type Stage } from "./stage"
import { newTraffic, type Traffic } from "./traffic"
import { newTrap, type Trap } from "./trap"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const crumbHeight = 8

const bursts = {
	bit: { color: "#ffd23c", count: 3, power: 45 },
	dash: { color: "#8fe0ff", count: 26, power: 90 },
	hurt: { color: "#ffd35a", count: 26, power: 80 },
	landing: { color: "#e0c090", count: 12, power: 60 },
	prize: { color: "#ffffff", count: 18, power: 70 },
	smash: { color: "#e8d0a4", count: 10, power: 60 },
	zoom: { color: "#8fe0ff", count: 16, power: 90 }
} as const satisfies Record<string, Burst>

// How much the camera shakes, from 0 to 1.
const shakes = { dash: 0.5, hurt: 1, landing: 0.4, saved: 0.8, smash: 0.35 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Draws a run. It never changes the run, so the rules work without any pictures.
export class GameView {
	private readonly crumbs: Crumbs
	private readonly followCamera: FollowCamera
	private readonly lights: RoadLights
	private readonly looseBoxes: LooseBoxes
	private readonly marks = newRoadMarks()
	private readonly performers: readonly Performer[]
	private readonly spark = newSpark()
	private readonly stage: Stage
	private readonly street: Street
	private readonly traffic: Traffic
	private readonly trap: Trap
	private readonly yarn = newLooseYarn()

	private endedAt = 0
	private now = 0
	private readonly spot = new Vector3()

	constructor(canvas: HTMLCanvasElement, dice: Dice, { isCalm, isPhone }: Device) {
		this.stage = newStage(canvas, dice, isPhone)
		const { marks, spark, stage: { world }, yarn } = this
		const surfaces = createSurfaces(dice)
		const backstage: Backstage = { dice, surfaces, world }
		this.crumbs = newCrumbs(dice)
		this.followCamera = newFollowCamera(dice, isCalm)
		this.lights = newRoadLights(dice, isCalm)
		this.looseBoxes = newLooseBoxes(backstage)
		this.performers = Object.values(CatName).map((name) => createPerformer(name, backstage))
		this.street = newStreet(backstage)
		this.traffic = newTraffic(backstage)
		this.trap = newTrap(surfaces)
		world.add(this.crumbs.cubes, this.lights.group, marks.group, spark.group, spark.tail.cubes)
		world.add(this.trap.group, yarn.group)
	}

	dispose() {
		this.stage.dispose()
	}

	/**
	 * @param run - The run
	 * @param passed - The time since the last picture, in seconds
	 */
	draw(run: Run, passed: number) {
		const { crumbs, followCamera, lights, looseBoxes, marks, spark, stage, street, traffic, trap, yarn } = this
		this.now += passed
		const moment = { now: this.now, passed, sinceEnd: this.now - this.endedAt }
		const wind = run.isRunning() ? run.pace : 0
		street.buildAhead(run.isRunning())
		street.draw(run.far, this.now)
		for (let i = 0, len = this.performers.length; i < len; i++)
			this.performers[i].draw(run, moment, this.listOtherHideouts(this.performers[i]))
		looseBoxes.draw(run.far, this.listOtherHideouts(null))
		traffic.draw(run, moment)
		spark.draw(run, moment)
		crumbs.draw(passed, wind)
		lights.draw(run, this.now)
		marks.draw(run)
		trap.draw(run, moment.sinceEnd)
		yarn.draw(run.chase)
		followCamera.draw(run, passed)
		stage.draw(run.far, moment, followCamera.camera)
	}

	/**
	 * Shows what just happened.
	 *
	 * @param message - What happened
	 * @param run - The run
	 */
	hear({ attack, news, thing }: Message, run: Run) {
		const { followCamera } = this
		switch (news) {
			case News.attackLanded: this.showLanding(run, attack); break
			case News.attackZoomed: this.burst(run, bursts.zoom); break
			case News.bitTaken: this.burst(run, bursts.bit); break
			case News.dashed: this.burst(run, bursts.dash); followCamera.shake(shakes.dash); break
			case News.hurt: this.burst(run, bursts.hurt); followCamera.shake(shakes.hurt); break
			case News.landed: this.spark.land(); break
			case News.prizeTaken: this.burst(run, bursts.prize); break
			case News.saved: this.burst(run, bursts.dash); followCamera.shake(shakes.saved); break
			case News.stopped: this.endedAt = this.now; break
			case News.thingSmashed: this.showSmash(run, thing); break
		}
	}

	// Goes back to where a run begins.
	reset() {
		const { looseBoxes, performers, street } = this
		for (let i = 0, len = performers.length; i < len; i++) performers[i].reset()
		looseBoxes.reset()
		street.reset()
	}

	/**
	 * @param width - How wide the picture is
	 * @param height - How tall the picture is
	 * @param sharpness - How many real pixels there are for each one
	 */
	resize(width: number, height: number, sharpness: number) {
		this.followCamera.resize(width / height)
		this.stage.resize(width, height, sharpness)
	}

	/**
	 * @param hasShadows - Whether to draw shadows, which are slow
	 */
	setShadows(hasShadows: boolean) {
		this.stage.setShadows(hasShadows)
	}

	/**
	 * Lets crumbs fly from the spark.
	 *
	 * @param run - The run
	 * @param burst - What they look like
	 */
	private burst({ runner: { x, y } }: Run, burst: Burst) {
		this.crumbs.burst(this.spot.set(x, y + crumbHeight, 0), burst)
	}

	/**
	 * @param performer - A kitty that doesn't count, or null to count them all
	 * @returns The boxes of all the kitties that count
	 */
	private listOtherHideouts(performer: Performer | null) {
		const others = this.performers.filter((other) => other !== performer)
		return others.map((other) => other.listHideouts()).flat()
	}

	/**
	 * @param run - The run
	 * @param attack - The kitty that landed
	 */
	private showLanding({ far }: Run, attack: Attack | undefined) {
		const { crumbs, followCamera, spot } = this
		if (!attack) return
		crumbs.burst(spot.set(attack.x, 4, far - attack.at), bursts.landing)
		followCamera.shake(shakes.landing)
	}

	/**
	 * @param run - The run
	 * @param thing - What got knocked off the road
	 */
	private showSmash({ far }: Run, thing: Thing | undefined) {
		const { crumbs, followCamera, spot, traffic } = this
		if (!thing) return
		crumbs.burst(spot.set(thing.x, 12, far - thing.at), bursts.smash)
		followCamera.shake(shakes.smash)
		traffic.smash(thing)
	}
}

/**
 * @param canvas - Where to draw
 * @param dice - The dice
 * @param device - What the visitor uses
 * @returns The view
 */
export function newGameView(canvas: HTMLCanvasElement, dice: Dice, device: Device) {
	return new GameView(canvas, dice, device)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

export type Device = {
	isCalm: boolean // Whether the visitor asked for less motion.
	isPhone: boolean
}
