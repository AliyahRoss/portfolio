// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Point } from "@/features/cats/world/world"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const steadyHand = 6 // A press that moves further than this many pixels picks something up.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type CarryActions = {
	onCarry: (x: number, y: number) => void // It's in someone's hand, which moved.
	onDrop: () => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Lets people pick up a cat or a toy by dragging it. A click without a drag still does its own thing.
 *
 * @param button - The button to drag
 * @param actions - What to do when it's carried and let go
 * @param signal - Stops watching
 */
export function watchCarry(button: HTMLElement, { onCarry, onDrop }: CarryActions, signal: AbortSignal) {
	let isCarried = false
	let start: Point | null = null

	const _onDown = ({ button: pressed, clientX, clientY, pointerId }: PointerEvent) => {
		if (pressed) return
		isCarried = false
		start = { x: clientX, y: clientY }
		button.setPointerCapture(pointerId)
	}
	const _onMove = ({ clientX, clientY }: PointerEvent) => {
		if (!start) return
		if (Math.hypot(clientX - start.x, clientY - start.y) > steadyHand) isCarried = true
		if (isCarried) onCarry(clientX, clientY)
	}
	const _onUp = () => {
		if (start && isCarried) onDrop()
		start = null
	}

	button.addEventListener("pointercancel", _onUp, { signal })
	button.addEventListener("pointerdown", _onDown, { signal })
	button.addEventListener("pointermove", _onMove, { signal })
	button.addEventListener("pointerup", _onUp, { signal })
	// The browser also sends a click after a drag, which would pet a cat that was just dropped
	button.addEventListener("click", (event) => {
		if (isCarried && event.detail) event.stopImmediatePropagation()
	}, { signal })
}
