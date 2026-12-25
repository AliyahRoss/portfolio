// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Button } from "@/components/core/Button/Button"
import styles from "./BoardKeys.module.css"
import type { BoardControls } from "./startBoard"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const buttons = [1, 2, 3, 4, 5, 6]

// In rows of three: up, down and closer, then left, right and further away
const moves: readonly Move[] = [
	{ label: "Tip back", move: ({ turn }) => turn(0, -1), sign: "↑" },
	{ label: "Tip forward", move: ({ turn }) => turn(0, 1), sign: "↓" },
	{ label: "Zoom in", move: ({ zoom }) => zoom(1), sign: "+" },
	{ label: "Turn left", move: ({ turn }) => turn(-1, 0), sign: "←" },
	{ label: "Turn right", move: ({ turn }) => turn(1, 0), sign: "→" },
	{ label: "Zoom out", move: ({ zoom }) => zoom(-1), sign: "−" }
]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type BoardKeysProps = {
	/** Missing while the board is loading. */
	controls: BoardControls | null
}

type Move = {
	label: string
	move: (controls: BoardControls) => void
	sign: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Buttons that turn the board, zoom, and press the buttons on it.
 *
 * @param props - What the buttons can do
 * @returns The buttons
 */
export function BoardKeys({ controls }: BoardKeysProps) {
	if (!controls) return <div className={styles.keys} />

	return (
		<div className={styles.keys}>
			<div aria-label="Turn and zoom" className={styles.row} role="group">
				{moves.map(({ label, move, sign }) => (
					<Button
						aria-label={label}
						key={label}
						onClick={() => move(controls)}
						size="small"
						variant="secondary"
					>
						{sign}
					</Button>
				))}
			</div>
			<p className={styles.label}>Press its buttons</p>
			<div aria-label="The board’s buttons" className={styles.row} role="group">
				{buttons.map((button) => (
					<Button
						aria-label={`Button ${button}`}
						key={button}
						onClick={() => controls.press(button)}
						size="small"
						variant="secondary"
					>
						{button}
					</Button>
				))}
			</div>
		</div>
	)
}
