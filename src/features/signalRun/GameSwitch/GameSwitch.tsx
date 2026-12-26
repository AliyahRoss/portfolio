"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useState, type ReactNode } from "react"
import { SignalRun } from "@/features/signalRun/SignalRun/SignalRun"
import { GameChoiceContext } from "./gameChoice"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type GameSwitchProps = {
	children: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Shows a page until someone presses its PlayButton, and then the game in its place. Leaving the game brings the page
 * back. The 3D part doesn't load before that.
 *
 * @param props - The page, with a PlayButton somewhere in it
 * @returns The page or the game
 */
export function GameSwitch({ children }: GameSwitchProps) {
	const [hasLeft, setHasLeft] = useState(false)
	const [isPlaying, setIsPlaying] = useState(false)
	const _leave = () => {
		setHasLeft(true)
		setIsPlaying(false)
	}
	const _play = () => setIsPlaying(true)

	if (isPlaying) return <SignalRun onLeave={_leave} />
	return <GameChoiceContext value={{ hasLeft, play: _play }}>{children}</GameChoiceContext>
}
