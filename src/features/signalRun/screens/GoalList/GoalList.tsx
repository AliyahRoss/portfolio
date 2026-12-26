// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { GameState } from "@/features/signalRun/game/gameState"
import { goals, listNextGoals } from "@/features/signalRun/rules/goals"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./GoalList.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const freshShown = 3 // The list only has room for this many that were just finished.

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * What to try next, after the goals that were finished in this run.
 *
 * @param props - What's going on
 * @returns The list
 */
export function GoalList({ state: { done, fresh } }: { state: GameState }) {
	const shown = [...fresh.slice(-freshShown), ...listNextGoals(done)]

	return (
		<>
			<ul className={styles.list}>
				{shown.map(({ id, text }) => (
					<li className={joinNames(styles.goal, done.includes(id) && styles.done)} key={id}>{text}</li>
				))}
			</ul>
			<p className={styles.count}>{done.length} of {goals.length} goals done</p>
		</>
	)
}
