// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** A press that moves further than this many pixels picks the cat up. */
const steadyHand = 6

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type CarryActions = {
	/** The cat is in someone's hand, which moved. */
	onCarry: (x: number, y: number) => void
	onDrop: () => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Lets people pick a cat up by dragging it. A click without a drag still pets it.
 *
 * @param button - The button on top of the cat
 * @param actions - What to do when it's carried and dropped
 * @param signal - Stops watching
 */
export function watchCarry(button: HTMLElement, { onCarry, onDrop }: CarryActions, signal: AbortSignal) {
	let isCarried = false
	let start: { x: number, y: number } | null = null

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
	// The browser also sends a click after a drag, and nobody pets a cat by dropping it
	button.addEventListener("click", (event) => {
		if (isCarried && event.detail) event.stopImmediatePropagation()
	}, { signal })
}
