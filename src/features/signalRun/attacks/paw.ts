// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Runner } from "@/features/signalRun/rules/runner"
import { CatName } from "@/shared/cats/catName"
import { Attack } from "./attack"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const reach = 11 // How close the spark has to be along the road.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// Lady's long arm, across the whole road. Whether it's low or high makes the difference.
export abstract class Paw extends Attack {
	readonly kitty = CatName.lady

	/**
	 * @returns The middle of the road
	 */
	protected findX() {
		return 0
	}

	/**
	 * @param runner - The spark
	 * @returns Whether the spark is as high as the paw
	 */
	protected abstract isInWay(runner: Runner): boolean

	/**
	 * @param runner - The spark
	 * @param along - How far apart they are along the road
	 * @returns Whether the paw touches the spark
	 */
	protected touches(runner: Runner, along: number) {
		return along < reach && this.isInWay(runner)
	}
}
