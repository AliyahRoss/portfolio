// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { boardButtons, type BoardButton } from "@/features/board/program/boardProgram"
import type { LiveBoard } from "@/features/board/view/liveBoard"
import styles from "./BoardKeys.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type BoardKeysProps = {
	board: LiveBoard | null // Missing while the board is loading.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - What the buttons can do
 * @returns The list
 */
export function BoardKeys({ board }: BoardKeysProps) {
	const _press = (button: BoardButton) => {
		if (board) board.pushBlue(button)
	}

	return (
		<ul className={styles.keys}>
			{boardButtons.map(({ button, label }) => (
				<li key={label}>
					<button className={styles.key} disabled={!board} onClick={() => _press(button)} type="button">
						<span className={styles.number}>{button}</span>
						{label}
					</button>
				</li>
			))}
		</ul>
	)
}
