// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Screen, type GameState } from "@/features/signalRun/game/gameState"
import type { LiveGame } from "@/features/signalRun/game/liveGame"
import { GameHud } from "@/features/signalRun/screens/GameHud/GameHud"
import { GameShouts } from "@/features/signalRun/screens/GameShouts/GameShouts"
import { GameTools } from "@/features/signalRun/screens/GameTools/GameTools"
import { PauseMenu } from "@/features/signalRun/screens/PauseMenu/PauseMenu"
import { ResultMenu } from "@/features/signalRun/screens/ResultMenu/ResultMenu"
import { StartMenu } from "@/features/signalRun/screens/StartMenu/StartMenu"
import styles from "./GameScreen.module.css"
import { useSignalRun } from "./useSignalRun"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const description = "A spark racing down a giant circuit board, with three giant kitties that hide in cardboard boxes"
const problem = "This browser can’t show 3D, so the kitties stayed in their boxes."
const waiting = "Waking the kitties up…"

// *********************************************************************************************************************
// Types ***************************************************************************************************************

type CurrentScreenProps = GameScreenProps & {
	game: LiveGame | null // Null until it's ready.
	state: GameState
}

type GameScreenProps = {
	onLeave?: () => void
}

// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The game: the picture, and everything around it.
 *
 * @param props - What to do when the player leaves
 * @returns The game, which fills whatever it's in
 */
export function GameScreen({ onLeave }: GameScreenProps) {
	const { canvas, game, state } = useSignalRun()

	return (
		<div className={styles.game}>
			<canvas aria-label={description} className={styles.picture} ref={canvas} role="img" tabIndex={-1} />
			<div className={styles.edges} />
			{game && <GameHud game={game} state={state} />}
			<CurrentScreen game={game} onLeave={onLeave} state={state} />
		</div>
	)
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The game, what to do when the player leaves, and what's going on
 * @returns What belongs on top of the picture right now
 */
function CurrentScreen({ game, onLeave, state }: CurrentScreenProps) {
	const { screen } = state
	const _start = () => {
		if (game) game.start()
	}

	if (screen === Screen.broken) return <p className={styles.message}>{problem}</p>
	if (!game) return <p className={styles.message} role="status">{waiting}</p>
	switch (screen) {
		case Screen.menu: return <StartMenu onLeave={onLeave} onStart={_start} state={state} />
		case Screen.over: return <ResultMenu onLeave={onLeave} onStart={_start} state={state} />
		case Screen.paused:
			return <PauseMenu onLeave={onLeave} onResume={() => game.resume()} onStart={_start} state={state} />
		case Screen.running:
			return (
				<>
					<GameShouts state={state} />
					<GameTools onMove={(move) => game.move(move)} state={state} />
				</>
			)
		default: return null
	}
}
