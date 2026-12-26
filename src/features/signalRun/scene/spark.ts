// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import {
	BoxGeometry,
	Group,
	IcosahedronGeometry,
	Mesh,
	OctahedronGeometry,
	PointLight,
	Vector3
} from "three"
import { createHalo } from "@/features/signalRun/models/halo"
import { shine } from "@/features/signalRun/models/shine"
import { laneWidth } from "@/features/signalRun/road/places"
import { Phase, type Run } from "@/features/signalRun/rules/run"
import type { Runner } from "@/features/signalRun/rules/runner"
import { catchUp, limit } from "@/shared/helpers/numbers"
import type { Moment } from "./backstage"
import { newSparkTail } from "./sparkTail"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const bendPace = 26
const colors = { calm: "#ffb52e", core: "#fff6cf", dash: "#6fd4ff", glow: "#ffd35a", magnet: "#ff9a8a" }
const duckDepth = 3.6
const flatten = 0.35 // How flat it gets when it lands.
const middle = 7 // How high the middle of the spark is above its lowest point.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The spark: a bright core in a cage, with a face and a tail.
export class Spark {
	readonly group = new Group()
	readonly tail = newSparkTail()

	private readonly body = new Group()
	private readonly cage = new Mesh(new OctahedronGeometry(8), shine(colors.calm, { wireframe: true }))
	private readonly core = new Mesh(new IcosahedronGeometry(5, 2), shine(colors.core, {}))
	private readonly face = createFace()
	private readonly halo = createHalo(colors.glow, 46, 0.5)
	private readonly shield = new Mesh(
		new IcosahedronGeometry(11, 1),
		shine("#8fe0ff", { opacity: 0.35, transparent: true, wireframe: true })
	)

	private readonly size = new Vector3()
	private squash = 0 // 1 is flat, right after it lands.

	constructor() {
		const { body, cage, core, face, group, halo, shield } = this
		const light = new PointLight("#ffcf6a", 1100, 120, 1.7)
		light.position.y = 14
		halo.material.depthTest = false
		body.add(core, cage, face, ...createHorns())
		group.add(body, halo, light, shield)
	}

	/**
	 * @param run - The run
	 * @param moment - The time
	 */
	draw(run: Run, { now, passed }: Moment) {
		const { core, group, shield, tail } = this
		const { runner } = run
		const isOver = run.phase === Phase.over
		const isLow = runner.isDucking() && !isOver
		this.place(runner, isOver, isLow, now)
		this.bend(runner, isLow, passed)
		this.drawColors(runner, now)
		this.drawFace(run.isRunning(), now)
		shield.rotation.set(now, now * 1.4, 0)
		shield.visible = runner.isShielded
		tail.cubes.visible = run.isRunning()
		tail.draw(group.position, core.quaternion, runner.isDashing(), now)
	}

	land() {
		this.squash = 1
	}

	/**
	 * @param runner - The spark
	 * @param isLow - Whether it's ducking
	 * @param passed - The time since the last picture, in seconds
	 */
	private bend({ climb, lane, x }: Runner, isLow: boolean, passed: number) {
		const { body, size } = this
		this.squash = Math.max(0, this.squash - passed * 5)
		const stretch = 1 + limit(climb / 700, -0.2, 0.25) - this.squash * flatten
		if (isLow) size.set(1.35, 0.45, 1.35)
		else size.set(1 / Math.sqrt(stretch), stretch, 1)
		body.rotation.z = (x - lane * laneWidth) * 0.03
		body.scale.lerp(size, catchUp(bendPace, passed))
	}

	/**
	 * @param runner - The spark
	 * @param now - The time, in seconds
	 */
	private drawColors(runner: Runner, now: number) {
		const { cage, core, halo } = this
		cage.rotation.y = now * 3.1
		core.rotation.set(now * 5, now * 4, 0)
		if (runner.isDashing()) {
			cage.material.color.set(colors.dash)
			halo.material.color.set(colors.dash)
			halo.scale.setScalar(84)
			return
		}
		const glow = runner.magnetLeft > 0 ? colors.magnet : colors.glow
		cage.material.color.set(colors.calm)
		halo.material.color.set(glow)
		halo.scale.setScalar(44 + Math.sin(now * 12) * 4)
	}

	/**
	 * While it runs, its face looks ahead. Otherwise it looks at the player.
	 *
	 * @param isRunning - Whether it's on its way
	 * @param now - The time, in seconds
	 */
	private drawFace(isRunning: boolean, now: number) {
		const { rotation, scale } = this.face
		rotation.y = isRunning ? Math.PI : Math.sin(now * 0.8) * 0.3
		scale.y = Math.sin(now * 1.9) > 0.97 ? 0.15 : 1
	}

	/**
	 * @param runner - The spark
	 * @param isOver - Whether a kitty got it
	 * @param isLow - Whether it's ducking
	 * @param now - The time, in seconds
	 */
	private place({ safeLeft, x, y }: Runner, isOver: boolean, isLow: boolean, now: number) {
		const { group } = this
		const bob = isOver ? 4 + Math.abs(Math.sin(now * 5)) * 5 : middle + Math.sin(now * 9) * 0.7
		const down = isLow ? duckDepth : 0
		group.position.set(x, y + bob - down, 0)
		group.visible = safeLeft <= 0 || isOver || Math.sin(now * 38) > -0.25
	}
}

/**
 * @returns The spark
 */
export function newSpark() {
	return new Spark()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns Two eyes
 */
function createFace() {
	const eyes = [-1, 1].map((side) => {
		const eye = new Mesh(new BoxGeometry(1.5, 3, 0.6), shine("#4a1c10", { transparent: true }))
		eye.position.set(side * 1.9, 0.7, 5)
		eye.renderOrder = 9
		return eye
	})
	return new Group().add(...eyes)
}

/**
 * @returns The two sparks on top of its head
 */
function createHorns() {
	return [-1, 1].map((side) => {
		const horn = new Mesh(new BoxGeometry(1.1, 5, 1.1), shine("#ffc62e", {}))
		horn.position.set(side * 2.6, 6.4, 0)
		horn.rotation.z = side * -0.5
		return horn
	})
}
