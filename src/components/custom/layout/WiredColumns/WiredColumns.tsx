// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Bus } from "@/components/custom/circuit/Bus/Bus"
import styles from "./WiredColumns.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type WiredColumnsProps = {
	children: ReactNode
	side: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A wide card and a narrow column beside it, joined by traces. They stack on small screens.
 *
 * @param props - The wide card and the narrow column
 * @returns The columns
 */
export function WiredColumns({ children, side }: WiredColumnsProps) {
	return (
		<div className={styles.columns}>
			{children}
			<div className={styles.across}>
				<Bus count={4} direction="across" length={90} />
			</div>
			<div className={styles.stacked}>
				<Bus count={6} direction="down" length={112} />
			</div>
			<div>{side}</div>
		</div>
	)
}
