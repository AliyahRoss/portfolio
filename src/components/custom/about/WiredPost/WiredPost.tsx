// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Bus } from "@/components/custom/circuit/Bus/Bus"
import styles from "./WiredPost.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type WiredPostProps = {
	children: ReactNode
	isWide?: boolean
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A place in PostGrid, with traces that join the post to the card above it.
 *
 * @param props - The post, and whether it takes the full width
 * @returns The post with its traces
 */
export function WiredPost({ children, isWide = false }: WiredPostProps) {
	const className = isWide ? `${styles.place} ${styles.wide}` : styles.place

	return (
		<div className={className}>
			<div className={styles.wires}>
				<Bus count={6} direction="down" length={112} />
			</div>
			{children}
		</div>
	)
}
