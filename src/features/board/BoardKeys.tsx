// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import styles from "./BoardKeys.module.css"
import { boardButtons } from "./boardProgram"
import type { BoardControls } from "./startBoard"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type BoardKeysProps = {
	/** Missing while the board is loading. */
	controls: BoardControls | null
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The six buttons of the board as a list that says what each of them does.
 *
 * @param props - What the buttons can do
 * @returns The list
 */
export function BoardKeys({ controls }: BoardKeysProps) {
	const _press = (button: number) => {
		if (controls) controls.press(button)
	}

	return (
		<ul className={styles.keys}>
			{boardButtons.map(({ label }, index) => (
				<li key={label}>
					<button className={styles.key} disabled={!controls} onClick={() => _press(index + 1)} type="button">
						<span className={styles.number}>{index + 1}</span>
						{label}
					</button>
				</li>
			))}
		</ul>
	)
}
