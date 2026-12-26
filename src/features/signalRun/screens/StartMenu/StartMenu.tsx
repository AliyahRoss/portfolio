// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Button } from "@/components/core/Button/Button"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import type { GameState } from "@/features/signalRun/game/gameState"
import { GoalList } from "@/features/signalRun/screens/GoalList/GoalList"
import { KeyHints } from "@/features/signalRun/screens/KeyHints/KeyHints"
import { LeaveButton } from "@/features/signalRun/screens/LeaveButton/LeaveButton"
import { MenuScreen } from "@/features/signalRun/screens/MenuScreen/MenuScreen"
import { writeNumber } from "@/shared/helpers/numbers"
import styles from "./StartMenu.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type StartMenuProps = {
	onLeave?: () => void
	onStart: () => void
	state: GameState
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - What the buttons do, and what's going on
 * @returns The first screen of the game
 */
export function StartMenu({ onLeave, onStart, state }: StartMenuProps) {
	const { best } = state

	return (
		<MenuScreen isSideExtra side={<Goals state={state} />}>
			<h1 className={styles.title}>Signal Run</h1>
			<p className={styles.lead}>
				You’re a tiny spark on a giant circuit board. Three kitties would like to play with you.
			</p>
			<div className={styles.start}>
				<Button autoFocus onClick={onStart}>Play</Button>
				<LeaveButton onLeave={onLeave} />
				{best > 0 && <span>Best: {writeNumber(best)}</span>}
			</div>
			<KeyHints />
			<p>Found some yarn? Roll it. The kitties run after it and leave you alone.</p>
		</MenuScreen>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - What's going on
 * @returns What to try
 */
function Goals({ state }: { state: GameState }) {
	return (
		<>
			<Heading level={2} size={HeadingSize.card}>Try these</Heading>
			<GoalList state={state} />
		</>
	)
}
