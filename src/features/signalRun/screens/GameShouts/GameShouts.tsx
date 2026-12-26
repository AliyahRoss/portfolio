// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { ShoutTone, type GameState } from "@/features/signalRun/game/gameState"
import styles from "./GameShouts.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const tones: Readonly<Record<ShoutTone, string>> = {
	[ShoutTone.good]: styles.good,
	[ShoutTone.small]: styles.small,
	[ShoutTone.warning]: styles.warning
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * What the game says during a run, and a red flash when something hurts. The keys start the animations again.
 *
 * @param props - What's going on
 * @returns The words
 */
export function GameShouts({ state: { hits, note, shout } }: { state: GameState }) {
	return (
		<>
			{hits > 0 && <div className={styles.flash} key={hits} />}
			<div className={styles.shouts} role="status">
				{shout && <p className={tones[shout.tone]} key={shout.id}>{shout.text}</p>}
			</div>
			<div className={styles.notes} role="status">
				{note && <p className={styles.note} key={note.id}>{note.text}</p>}
			</div>
		</>
	)
}
