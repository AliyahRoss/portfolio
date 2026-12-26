// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { createYarnBall } from "@/features/signalRun/models/yarnBall"
import type { YarnChase } from "@/features/signalRun/rules/yarnChase"
import { ease } from "@/shared/helpers/numbers"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const hop = { height: 9, pace: 7 }
const path = { ahead: 200, leaving: 800, start: 12, swing: 16 }
const radius = 9
const spin = 14 // In radians per second.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The ball of yarn that all three kitties run after.
export class LooseYarn {
	readonly group = createYarnBall()

	/**
	 * @param chase - The chase
	 */
	draw(chase: YarnChase) {
		const { group } = this
		group.visible = chase.isOn()
		if (!group.visible) return
		const time = chase.getPassed()
		const gone = ease(0.9, 0, chase.left) ** 2 * path.leaving
		const start = ease(0, 0.8, time)
		group.position.set(
			chase.x * (1 - start) + Math.sin(time * 3) * path.swing * start,
			radius + Math.abs(Math.sin(time * hop.pace)) * hop.height,
			-path.start - path.ahead * ease(0, 0.7, time) - gone
		)
		group.rotation.x = -time * spin
	}
}

/**
 * @returns The yarn, which nobody has rolled yet
 */
export function newLooseYarn() {
	return new LooseYarn()
}
