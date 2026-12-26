// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import styles from "./BlockSides.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type BlockSidesProps = {
	/** Goes from one edge of the screen to the other, so its right side can't be seen. */
	isEndless?: boolean
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Makes its parent look like a solid block: the top, the right side and the shadow on the ground. Every block is seen
 * from the same direction, a little from above and from the right. The top is marked as a perch, a place to sit.
 *
 * @param props - Whether the block fills the width of the screen
 * @returns The sides
 */
export function BlockSides({ isEndless = false }: BlockSidesProps) {
	if (isEndless) return <span aria-hidden="true" className={styles.endless} data-perch />

	return (
		<>
			<span aria-hidden="true" className={styles.shadow} />
			<span aria-hidden="true" className={styles.side} />
			<span aria-hidden="true" className={styles.top} data-perch />
		</>
	)
}
