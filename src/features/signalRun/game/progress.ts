// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { readChoice, saveChoice } from "@/shared/theme/savedChoice"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const bestKey = "signal-run-best"
const goalsKey = "signal-run-goals-done"

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The best score and the finished goals. They're kept in this browser and nowhere else.
export class Progress {
	best = Number(readChoice(bestKey)) || 0
	done: readonly string[] = (readChoice(goalsKey) || "").split(",").filter(Boolean) // The IDs of the finished goals.

	/**
	 * @param id - The ID of a goal
	 */
	finishGoal(id: string) {
		this.done = [...this.done, id]
		saveChoice(goalsKey, this.done.join(","))
	}

	/**
	 * @param score - The score of a run
	 * @returns Whether it's the best one so far
	 */
	keepScore(score: number) {
		if (score <= this.best) return false
		this.best = score
		saveChoice(bestKey, String(score))
		return true
	}
}

/**
 * @returns What this browser remembers
 */
export function newProgress() {
	return new Progress()
}
