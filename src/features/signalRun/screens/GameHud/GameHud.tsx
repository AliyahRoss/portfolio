// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { IconButton } from "@/components/core/IconButton/IconButton"
import { Move } from "@/features/signalRun/game/controls"
import { Screen, type GameState } from "@/features/signalRun/game/gameState"
import type { LiveGame } from "@/features/signalRun/game/liveGame"
import { mostHearts } from "@/features/signalRun/rules/runner"
import { GameIcon } from "@/features/signalRun/screens/GameIcon/GameIcon"
import { IconName } from "@/features/signalRun/screens/GameIcon/iconName"
import { joinNames } from "@/shared/helpers/classNames"
import { writeNumber } from "@/shared/helpers/numbers"
import styles from "./GameHud.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type GameHudProps = {
	game: LiveGame
	state: GameState
}

type TimerProps = {
	children: ReactNode
	left: number // From 0 to 1.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The row at the top: the score and the lives during a run, and always the sound button.
 *
 * @param props - The game, and what's going on
 * @returns The row
 */
export function GameHud({ game, state }: GameHudProps) {
	const isRunning = state.screen === Screen.running
	const icon = state.isSoundOn ? IconName.soundOn : IconName.soundOff

	return (
		<div className={styles.row}>
			<div className={styles.numbers}>{isRunning && <Numbers state={state} />}</div>
			<div className={styles.buttons}>
				{isRunning && <Hearts count={state.hearts} />}
				<IconButton aria-pressed={state.isSoundOn} label="Sound" onClick={() => game.toggleSound()}>
					<GameIcon name={icon} />
				</IconButton>
				{isRunning && (
					<IconButton label="Pause" onClick={() => game.move(Move.pause)}>
						<GameIcon name={IconName.pause} />
					</IconButton>
				)}
			</div>
		</div>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - How many lives are left
 * @returns The hearts
 */
function Hearts({ count }: { count: number }) {
	return (
		<div aria-label={`${count} of ${mostHearts} lives left`} className={styles.pill} role="img">
			{Array.from({ length: mostHearts }, (_, index) => (
				<span className={joinNames(styles.heart, index >= count && styles.gone)} key={index}>
					<GameIcon name={IconName.heart} />
				</span>
			))}
		</div>
	)
}

/**
 * @param props - What's going on
 * @returns The numbers of this run, and what ends soon
 */
function Numbers({ state: { bits, chase, magnet, score, streak } }: { state: GameState }) {
	return (
		<>
			<p className={styles.pill}><span className={styles.name}>Score</span>{writeNumber(score)}</p>
			<p className={styles.pill}>
				<span className={styles.name}>Bits</span>
				<span className={styles.gold}><GameIcon name={IconName.bit} /></span>
				{bits}
			</p>
			{streak > 1 && <p className={joinNames(styles.pill, styles.gold)}>×{streak}</p>}
			{magnet > 0 && <Timer left={magnet}>Magnet</Timer>}
			{chase > 0 && <Timer left={chase}>Kitties are busy</Timer>}
		</>
	)
}

/**
 * @param props - What it's for, and how much is left
 * @returns A bar that runs out
 */
function Timer({ children, left }: TimerProps) {
	return (
		<div className={styles.pill}>
			{children}
			<span className={styles.bar}><span style={{ width: `${left * 100}%` }} /></span>
		</div>
	)
}
