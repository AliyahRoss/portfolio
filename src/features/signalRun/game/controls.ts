// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum Move {
	dash = "dash",
	duck = "duck",
	jump = "jump",
	left = "left",
	pause = "pause",
	right = "right",
	yarn = "yarn"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const swipeLength = 26 // A finger that moves less than this is a tap, in pixels.

const keys: Readonly<Partial<Record<string, Move>>> = {
	ArrowDown: Move.duck,
	ArrowLeft: Move.left,
	ArrowRight: Move.right,
	ArrowUp: Move.jump,
	Escape: Move.pause,
	KeyA: Move.left,
	KeyD: Move.right,
	KeyE: Move.yarn,
	KeyP: Move.pause,
	KeyS: Move.duck,
	KeyW: Move.jump,
	ShiftLeft: Move.dash,
	ShiftRight: Move.dash,
	Space: Move.jump
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param code - The code of a key
 * @returns What it does during a run, if anything
 */
export function findMove(code: string) {
	return keys[code]
}

/**
 * Turns swipes and taps into moves.
 *
 * @param canvas - The element to watch
 * @param onMove - Hears about each move
 * @param signal - Stops watching
 */
export function watchFingers(canvas: HTMLElement, onMove: (move: Move) => void, signal: AbortSignal) {
	let start: PointerEvent | null = null // Null once the finger has made its move.
	const _isSame = (event: PointerEvent) => Boolean(start) && Boolean(start && start.pointerId === event.pointerId)
	const _finish = (move: Move) => {
		start = null
		onMove(move)
	}

	canvas.addEventListener("pointercancel", () => { start = null }, { signal })
	canvas.addEventListener("pointerdown", (event) => {
		start = event
		canvas.setPointerCapture(event.pointerId)
	}, { signal })
	canvas.addEventListener("pointermove", (event) => {
		if (!start || !_isSame(event)) return
		const move = readSwipe(event.clientX - start.clientX, event.clientY - start.clientY)
		if (move) _finish(move)
	}, { signal })
	canvas.addEventListener("pointerup", (event) => {
		if (_isSame(event)) _finish(Move.jump)
	}, { signal })
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param across - How far the finger moved to the right, in pixels
 * @param down - How far it moved down, in pixels
 * @returns The move, or null if it's too short for a swipe
 */
function readSwipe(across: number, down: number) {
	const isSideways = Math.abs(across) > Math.abs(down)
	if (Math.max(Math.abs(across), Math.abs(down)) < swipeLength) return null
	if (isSideways && across > 0) return Move.right
	if (isSideways) return Move.left
	if (down > 0) return Move.duck
	return Move.jump
}
