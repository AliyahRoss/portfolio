// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Button } from "@/components/core/Button/Button"
import { ButtonVariant } from "@/components/core/Button/buttonLook"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import type { GameState } from "@/features/signalRun/game/gameState"
import { GoalList } from "@/features/signalRun/screens/GoalList/GoalList"
import { LeaveButton } from "@/features/signalRun/screens/LeaveButton/LeaveButton"
import styles from "./PauseMenu.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PauseMenuProps = {
	onLeave?: () => void
	onResume: () => void
	onStart: () => void
	state: GameState
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - What the buttons do, and what's going on
 * @returns What shows while the game waits
 */
export function PauseMenu({ onLeave, onResume, onStart, state }: PauseMenuProps) {
	return (
		<div className={styles.screen}>
			<Heading level={2} size={HeadingSize.title}>Paused</Heading>
			<div><GoalList state={state} /></div>
			<div className={styles.buttons}>
				<Button autoFocus onClick={onResume}>Keep going</Button>
				<Button onClick={onStart} variant={ButtonVariant.secondary}>Start over</Button>
				<LeaveButton onLeave={onLeave} />
			</div>
		</div>
	)
}
