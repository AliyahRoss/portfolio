// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** A press that moves further than this many pixels turns the board instead. */
const steadyHand = 5

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type Finger = { x: number, y: number }

type Gestures = {
	/** The mouse moved over the board without pressing anything. */
	onHover: (x: number, y: number) => void
	/** Two fingers moved: how much further apart they are, where they are now, and how far they went. */
	onPinch: (growth: number, middle: Finger, moved: Finger) => void
	/** The visitor clicked or tapped. */
	onPress: (x: number, y: number) => void
	/** The visitor dragged, by this many pixels. */
	onTurn: (across: number, down: number) => void
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Tells clicks, drags and pinches apart.
 *
 * @param canvas - The element to watch
 * @param gestures - What to do for each of them
 * @param signal - Stops watching
 */
export function watchGestures(canvas: HTMLElement, gestures: Gestures, signal: AbortSignal) {
	const fingers = new Map<number, Finger>()
	let distance = 0
	let isPinching = false

	const _onDown = ({ button, clientX, clientY, pointerId }: PointerEvent) => {
		if (button) return
		fingers.set(pointerId, { x: clientX, y: clientY })
		canvas.setPointerCapture(pointerId)
		canvas.style.cursor = "grabbing"
		if (fingers.size > 1) isPinching = true
		else distance = 0
	}
	const _onMove = ({ clientX, clientY, pointerId }: PointerEvent) => {
		const last = fingers.get(pointerId)
		if (!last) {
			gestures.onHover(clientX, clientY)
			return
		}
		const before = measureFingers(fingers)
		fingers.set(pointerId, { x: clientX, y: clientY })
		const after = measureFingers(fingers)
		const moved = { x: after.middle.x - before.middle.x, y: after.middle.y - before.middle.y }
		distance += Math.hypot(moved.x, moved.y)
		if (before.spread) gestures.onPinch(after.spread / before.spread, after.middle, moved)
		else if (!isPinching && distance > steadyHand) gestures.onTurn(moved.x, moved.y)
	}
	const _onUp = ({ clientX, clientY, pointerId, type }: PointerEvent) => {
		if (!fingers.delete(pointerId)) return
		canvas.style.cursor = "grab"
		const isPress = type === "pointerup" && !isPinching && distance <= steadyHand
		if (!fingers.size) isPinching = false
		if (isPress) gestures.onPress(clientX, clientY)
	}

	canvas.addEventListener("pointercancel", _onUp, { signal })
	canvas.addEventListener("pointerdown", _onDown, { signal })
	canvas.addEventListener("pointermove", _onMove, { signal })
	canvas.addEventListener("pointerup", _onUp, { signal })
	// One finger still scrolls the page up and down, but two fingers belong to the board
	canvas.addEventListener("touchstart", (event) => {
		if (event.touches.length > 1) event.preventDefault()
	}, { passive: false, signal })
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the middle of all fingers, and how far apart the first two are.
 *
 * @param fingers - The fingers on the board
 * @returns The middle and the distance
 */
function measureFingers(fingers: ReadonlyMap<number, Finger>) {
	const [first, second] = [...fingers.values()]
	if (!first || !second) return { middle: first || { x: 0, y: 0 }, spread: 0 }
	return {
		middle: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
		spread: Math.hypot(first.x - second.x, first.y - second.y)
	}
}
