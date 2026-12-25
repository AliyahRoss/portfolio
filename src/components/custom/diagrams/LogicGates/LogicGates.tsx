// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./LogicGates.module.css"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Two AND gates that feed an OR gate.
 *
 * @returns The drawing
 */
export function LogicGates() {
	return (
		<Drawing height={120} label="Four inputs, two AND gates, and an OR gate that joins them">
			<path className={styles.gate} d="M10 24 H80 M10 48 H80 M10 78 H80 M10 102 H80" />
			<path className={styles.gate} d="M80 14 H106 a22 22 0 0 1 0 44 H80 Z M80 68 H106 a22 22 0 0 1 0 44 H80 Z" />
			<path className={styles.wire} d="M128 36 H170 L184 50 H214 M128 90 H170 L184 76 H214" />
			<path className={styles.gate} d="M206 38 q14 25 0 50 q46 0 66 -25 q-20 -25 -66 -25 Z" />
			<path className={styles.wire} d="M272 63 H340" />
			<circle className={styles.output} cx="346" cy="63" r="6" />
		</Drawing>
	)
}
