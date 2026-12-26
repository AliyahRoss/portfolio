"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useContext } from "react"
import { Button } from "@/components/core/Button/Button"
import { ButtonVariant } from "@/components/core/Button/buttonLook"
import { GameChoiceContext } from "@/features/signalRun/GameSwitch/gameChoice"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Starts the game. It only works inside a GameSwitch. After a game it has the focus again, so nobody loses their place.
 *
 * @returns The button
 */
export function PlayButton() {
	const { hasLeft, play } = useContext(GameChoiceContext)
	return <Button autoFocus={hasLeft} onClick={play} variant={ButtonVariant.secondary}>Play Signal Run</Button>
}
