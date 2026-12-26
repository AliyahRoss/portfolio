// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Button } from "@/components/core/Button/Button"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import type { GameState } from "@/features/signalRun/game/gameState"
import { GoalList } from "@/features/signalRun/screens/GoalList/GoalList"
import { LeaveButton } from "@/features/signalRun/screens/LeaveButton/LeaveButton"
import { MenuScreen } from "@/features/signalRun/screens/MenuScreen/MenuScreen"
import { writeNumber } from "@/shared/helpers/numbers"
import styles from "./ResultMenu.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const fact = "A real signal crosses a small circuit board in about a billionth of a second."

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type ResultMenuProps = {
	onLeave?: () => void
	onStart: () => void
	state: GameState
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - What the buttons do, and what's going on
 * @returns What shows once a run is over
 */
export function ResultMenu({ onLeave, onStart, state }: ResultMenuProps) {
	const { best, result } = state
	if (!result) return null
	const { bits, isBest, meters, score, tip, title } = result
	const comparison = isBest ? "New best!" : `Best: ${writeNumber(best)}`

	return (
		<MenuScreen side={<GoalList state={state} />}>
			<Heading level={2} size={HeadingSize.title}>{title}</Heading>
			<p className={styles.score}>{writeNumber(score)}</p>
			<p>{writeNumber(meters)} m and {bits} bits · {comparison}</p>
			<div className={styles.buttons}>
				<Button autoFocus onClick={onStart}>Run again</Button>
				<LeaveButton onLeave={onLeave} />
			</div>
			<p>{tip}</p>
			<p className={styles.fact}>{fact}</p>
		</MenuScreen>
	)
}
