// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const steadyHand = 5 // A press that moves further than this many pixels is a drag instead.

// *********************************************************************************************************************
// Classes *************************************************************************************************************
// *********************************************************************************************************************

// The fingers or the mouse on a canvas, and what they're doing.
class Hand {
	private readonly canvas: HTMLElement
	private distance: number // How far the fingers went since the first one came down, in pixels.
	private readonly fingers: Map<number, Finger> // Where each finger is, by its number.
	private readonly gestures: Gestures
	private isPinching: boolean // Stays on until every finger is up, so the end of a pinch isn't a drag.

	constructor(canvas: HTMLElement, gestures: Gestures) {
		this.canvas = canvas
		this.distance = 0
		this.fingers = new Map()
		this.gestures = gestures
		this.isPinching = false
	}

	/**
	 * @param event - Which finger, and where
	 */
	lift({ clientX, clientY, pointerId, type }: PointerEvent) {
		if (!this.fingers.delete(pointerId)) return
		this.canvas.style.cursor = "grab"
		const isPress = type === "pointerup" && !this.isPinching && this.distance <= steadyHand
		if (!this.fingers.size) this.isPinching = false
		if (isPress) this.gestures.onPress(clientX, clientY)
	}

	/**
	 * A finger moves, or the mouse moves without pressing anything.
	 *
	 * @param event - Which finger, and where
	 */
	move({ clientX, clientY, pointerId }: PointerEvent) {
		if (!this.fingers.has(pointerId)) {
			this.gestures.onHover(clientX, clientY)
			return
		}
		const before = measureFingers(this.fingers)
		this.fingers.set(pointerId, { x: clientX, y: clientY })
		const after = measureFingers(this.fingers)
		const moved = { x: after.middle.x - before.middle.x, y: after.middle.y - before.middle.y }
		this.distance += Math.hypot(moved.x, moved.y)
		if (before.spread) this.gestures.onPinch(after.spread / before.spread, after.middle, moved)
		else if (!this.isPinching && this.distance > steadyHand) this.gestures.onTurn(moved.x, moved.y)
	}

	/**
	 * @param event - Which finger, and where
	 */
	touch({ button, clientX, clientY, pointerId }: PointerEvent) {
		if (button) return
		this.fingers.set(pointerId, { x: clientX, y: clientY })
		this.canvas.setPointerCapture(pointerId)
		this.canvas.style.cursor = "grabbing"
		if (this.fingers.size > 1) this.isPinching = true
		else this.distance = 0
	}
}

/**
 * Starts without any fingers on the canvas.
 *
 * @param canvas - The element to watch
 * @param gestures - What to do for each gesture
 * @returns The hand
 */
function newHand(canvas: HTMLElement, gestures: Gestures) {
	return new Hand(canvas, gestures)
}

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Finger = { x: number, y: number }

type Gestures = {
	onHover: (x: number, y: number) => void // The mouse moved over the canvas without pressing anything.
	// Two fingers moved: how much further apart they are, where they are now, and how far they went.
	onPinch: (growth: number, middle: Finger, moved: Finger) => void
	onPress: (x: number, y: number) => void // The visitor clicked or tapped.
	onTurn: (across: number, down: number) => void // The visitor dragged, by this many pixels.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param canvas - The element to watch
 * @param gestures - What to do for each of them
 * @param signal - Stops watching
 */
export function watchGestures(canvas: HTMLElement, gestures: Gestures, signal: AbortSignal) {
	const hand = newHand(canvas, gestures)
	const _lift = (event: PointerEvent) => hand.lift(event)

	canvas.addEventListener("pointercancel", _lift, { signal })
	canvas.addEventListener("pointerdown", (event) => hand.touch(event), { signal })
	canvas.addEventListener("pointermove", (event) => hand.move(event), { signal })
	canvas.addEventListener("pointerup", _lift, { signal })
	// One finger still scrolls the page up and down, but two fingers belong to the canvas
	canvas.addEventListener("touchstart", (event) => {
		if (event.touches.length > 1) event.preventDefault()
	}, { passive: false, signal })
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param fingers - The fingers on the canvas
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
