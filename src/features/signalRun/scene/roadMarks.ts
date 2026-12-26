// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { CircleGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry } from "three"
import { AttackKind, type Attack } from "@/features/signalRun/attacks/attack"
import { pounceTimes } from "@/features/signalRun/attacks/pounce"
import { shine } from "@/features/signalRun/models/shine"
import type { Run } from "@/features/signalRun/rules/run"
import { ease } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const colors = { duck: "#5ad0ff", jump: "#ff5a4e", locked: "#ff3b2e", moving: "#ffc24a", shadow: "#160508" }
const height = 2.2
const seen = { from: 1.6, to: -0.05 } // When a mark shows, in seconds before the spark is there.
const shadowSize = { grows: 9, least: 8 }

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The marks on the road that warn of a kitty: a band for Lady's paw, and a shadow for Kaneki.
export class RoadMarks {
	readonly group = new Group()

	private readonly band = createMark(new PlaneGeometry(92, 20), colors.jump, 0.5)
	private readonly ring = new Mesh(
		new RingGeometry(0.86, 1, 40),
		shine(colors.moving, { depthWrite: false, transparent: true })
	)
	private readonly shadow = createMark(new CircleGeometry(1, 40), colors.shadow, 0.6)

	constructor() {
		const { band, group, ring, shadow } = this
		ring.position.z = 0.1
		shadow.add(ring)
		group.add(band, shadow)
	}

	/**
	 * @param run - The run
	 */
	draw(run: Run) {
		const { band, shadow } = this
		const _findSeen = (kinds: readonly AttackKind[]) => run.attacks.find(({ at, kind }) => {
			const wait = run.getWait(at)
			return kinds.includes(kind) && wait < seen.from && wait > seen.to
		})
		const paw = _findSeen([AttackKind.slam, AttackKind.swipe])
		const pounce = _findSeen([AttackKind.pounce])
		band.visible = Boolean(paw)
		shadow.visible = Boolean(pounce)
		if (paw) this.drawBand(paw, run)
		if (pounce) this.drawShadow(pounce, run)
	}

	/**
	 * @param paw - The slam or the swipe
	 * @param run - The run
	 */
	private drawBand({ at, kind }: Attack, run: Run) {
		const { material, position } = this.band
		const color = kind === AttackKind.swipe ? colors.duck : colors.jump
		material.color.set(color)
		material.opacity = 0.25 + 0.4 * ease(0, 1, 1.4 - run.getWait(at))
		position.z = run.far - at
	}

	/**
	 * @param pounce - The pounce
	 * @param run - The run
	 */
	private drawShadow({ at, x }: Attack, run: Run) {
		const { ring, shadow } = this
		const wait = run.getWait(at)
		const color = wait < pounceTimes.locked ? colors.locked : colors.moving
		ring.material.color.set(color)
		shadow.position.set(x, height, run.far - at)
		shadow.scale.setScalar(shadowSize.least + shadowSize.grows * ease(0, 1.2, seen.from - wait))
	}
}

/**
 * @returns The marks, which don't show yet
 */
export function newRoadMarks() {
	return new RoadMarks()
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param geometry - Its shape
 * @param color - Its color
 * @param opacity - How well it shows, from 0 to 1
 * @returns A mark that lies on the road
 */
function createMark(geometry: CircleGeometry | PlaneGeometry, color: string, opacity: number) {
	const mark = new Mesh(geometry, new MeshBasicMaterial({ color, depthWrite: false, opacity, transparent: true }))
	mark.position.y = height
	mark.rotation.x = -Math.PI / 2
	return mark
}
