// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useRef, useState } from "react"
import { Screen, firstState } from "@/features/signalRun/game/gameState"
import type { LiveGame } from "@/features/signalRun/game/liveGame"
import { loadGame } from "@/features/signalRun/game/loadGame"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Loads the game, and stops it when the visitor leaves.
 *
 * @returns Where the game draws, the game once it's ready, and what to show around it
 */
export function useSignalRun() {
	const canvas = useRef<HTMLCanvasElement>(null)
	const [game, setGame] = useState<LiveGame | null>(null)
	const [state, setState] = useState(firstState)

	useEffect(() => {
		const leaving = new AbortController()
		const { signal } = leaving
		const _onProblem = () => setState({ ...firstState, screen: Screen.broken })
		if (canvas.current) loadGame(canvas.current, { onChange: setState, signal }).then(setGame, _onProblem)
		// The browser may keep this page for later, so the next visit starts at the first screen
		return () => {
			leaving.abort()
			setGame(null)
			setState(firstState)
		}
	}, [])

	return { canvas, game, state }
}
