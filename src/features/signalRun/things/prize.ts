// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { News } from "@/features/signalRun/rules/news"
import type { Run } from "@/features/signalRun/rules/run"
import { ThingKind } from "./thingKind"
import { Treasure } from "./treasure"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Something that helps the spark.
export class Prize extends Treasure {
	protected readonly reach = { across: 15, along: 14 }

	/**
	 * @param run - The run
	 */
	protected give(run: Run) {
		const { runner } = run
		switch (this.kind) {
			case ThingKind.heart: runner.heal(); break
			case ThingKind.magnet: runner.takeMagnet(); break
			case ThingKind.shield: runner.takeShield(); break
			case ThingKind.yarn: runner.takeYarn(); break
		}
		run.tell({ news: News.prizeTaken, thing: this })
	}
}

/**
 * @param kind - The prize
 * @param at - How far along the road
 * @param x - How far across the road
 * @returns The prize
 */
export function newPrize(kind: ThingKind, at: number, x: number) {
	return new Prize(kind, at, x)
}
