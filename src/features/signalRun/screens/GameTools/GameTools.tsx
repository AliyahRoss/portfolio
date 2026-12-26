// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { PointerEvent, ReactNode } from "react"
import { Move } from "@/features/signalRun/game/controls"
import type { GameState } from "@/features/signalRun/game/gameState"
import { joinNames } from "@/shared/helpers/classNames"
import styles from "./GameTools.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type GameToolsProps = {
	onMove: (move: Move) => void
	state: GameState
}

type ToolProps = {
	children: ReactNode
	hint: string
	isReady: boolean
	letter: string // The key that does the same.
	onPress: () => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The buttons for Dash and the yarn. Players with a keyboard use its keys, so Tab skips these.
 *
 * @param props - What to do, and what's going on
 * @returns The buttons
 */
export function GameTools({ onMove, state: { dash, yarn } }: GameToolsProps) {
	return (
		<div className={styles.tools}>
			<Tool hint="fill with bits" isReady={dash === 1} letter="Shift" onPress={() => onMove(Move.dash)}>
				Dash
				<span className={styles.fill} style={{ width: `${dash * 100}%` }} />
			</Tool>
			{yarn > 0 && (
				<Tool hint="kitties chase it" isReady letter="E" onPress={() => onMove(Move.yarn)}>
					Roll yarn ×{yarn}
				</Tool>
			)}
		</div>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * It reacts as soon as a finger is down, because a normal click would be too late.
 *
 * @param props - What it says and does
 * @returns The button
 */
function Tool({ children, hint, isReady, letter, onPress }: ToolProps) {
	const _onPointerDown = (event: PointerEvent) => {
		event.preventDefault()
		onPress()
	}

	return (
		<button
			className={joinNames(styles.tool, isReady && styles.ready)}
			onPointerDown={_onPointerDown}
			tabIndex={-1}
			type="button"
		>
			{children}
			<span className={styles.hint}><kbd className={styles.key}>{letter}</kbd>{hint}</span>
		</button>
	)
}
