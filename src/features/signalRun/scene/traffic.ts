// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Vector3 } from "three"
import type { Run } from "@/features/signalRun/rules/run"
import { newBitField } from "@/features/signalRun/thingModels/bitField"
import type { ThingModel } from "@/features/signalRun/thingModels/thingModel"
import { createThingModel } from "@/features/signalRun/thingModels/thingModels"
import { Bit } from "@/features/signalRun/things/bit"
import { Sign } from "@/features/signalRun/things/sign"
import type { Thing } from "@/features/signalRun/things/thing"
import { ThingKind } from "@/features/signalRun/things/thingKind"
import type { Backstage, Moment } from "./backstage"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const looks = [0, 1, 2, 3] as const // The versions of a part that comes in more than one color.
const smashed = { fall: 420, spin: { x: 9, z: 6 }, time: 0.9 } // The time is in seconds.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Draws the things on the road. Models are used again and again, because making them is slow.
export class Traffic {
	private readonly bits = newBitField()

	private flying: Flying[] = [] // What's just been knocked off the road.
	private readonly shown = new Map<Thing, Shown>()
	private readonly spare = new Map<string, ThingModel[]>()

	constructor(
		private readonly backstage: Backstage
	) {
		backstage.world.add(this.bits.group)
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 */
	draw(run: Run, { now, passed }: Moment) {
		const things = run.things.filter(({ isGone }) => !isGone)
		const bits = things.filter((thing) => thing instanceof Bit)
		const others = things.filter((thing) => !(thing instanceof Bit))
		this.bits.draw(bits, run.far, now)
		this.dropModels(new Set(others))
		for (let i = 0, len = others.length; i < len; i++) this.findModel(others[i]).draw(now, others[i], run)
		this.drawFlying(passed)
	}

	/**
	 * Lets something fly away.
	 *
	 * @param thing - The thing
	 */
	smash(thing: Thing) {
		const { backstage: { dice }, flying, shown } = this
		const item = shown.get(thing)
		if (!item) return
		shown.delete(thing)
		const speed = new Vector3(dice.between(-170, 170), dice.between(130, 230), dice.between(-320, -120))
		flying.push({ ...item, left: smashed.time, speed })
	}

	/**
	 * @param passed - The time since the last picture, in seconds
	 */
	private drawFlying(passed: number) {
		const { flying } = this
		for (let i = 0, len = flying.length; i < len; i++) {
			const item = flying[i]
			const { model: { group }, speed } = item
			item.left -= passed
			speed.y -= smashed.fall * passed
			group.position.addScaledVector(speed, passed)
			group.rotation.x += smashed.spin.x * passed
			group.rotation.z += smashed.spin.z * passed
			if (item.left <= 0) this.release(item)
		}
		this.flying = flying.filter(({ left }) => left > 0)
	}

	/**
	 * @param things - What's on the road now
	 */
	private dropModels(things: ReadonlySet<Thing>) {
		const { shown } = this
		const gone = [...shown].filter(([thing]) => !things.has(thing))
		for (let i = 0, len = gone.length; i < len; i++) {
			const [thing, item] = gone[i]
			shown.delete(thing)
			this.release(item)
		}
	}

	/**
	 * @param thing - The thing
	 * @returns Its model
	 */
	private findModel(thing: Thing) {
		const { shown } = this
		const item = shown.get(thing) || this.takeModel(thing)
		shown.set(thing, item)
		return item.model
	}

	/**
	 * @param thing - The thing
	 * @returns What it looks like. Two things with the same name can use the same model.
	 */
	private nameLook(thing: Thing) {
		if (thing instanceof Sign) return thing.place
		if (thing.kind === ThingKind.capacitor) return `${thing.kind} ${this.backstage.dice.pick(looks)}`
		return thing.kind
	}

	/**
	 * @param item - A model that isn't needed right now
	 */
	private release({ look, model }: Shown) {
		const { spare } = this
		const models = spare.get(look) || []
		model.hide()
		models.push(model)
		spare.set(look, models)
	}

	/**
	 * @param thing - The thing
	 * @returns A model for it, which is new only if there's no spare one
	 */
	private takeModel(thing: Thing): Shown {
		const { backstage, spare } = this
		const look = this.nameLook(thing)
		const model = (spare.get(look) || []).pop() || _createModel()
		model.reuse()
		return { look, model }

		/**
		 * @returns A new model
		 */
		function _createModel() {
			const created = createThingModel(thing, backstage)
			backstage.world.add(created.group)
			return created
		}
	}
}

/**
 * @param backstage - What's needed to put things into the scene
 * @returns An empty road
 */
export function newTraffic(backstage: Backstage) {
	return new Traffic(backstage)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Flying = Shown & {
	left: number // How much longer it's there, in seconds.
	speed: Vector3
}

type Shown = {
	look: string
	model: ThingModel
}
