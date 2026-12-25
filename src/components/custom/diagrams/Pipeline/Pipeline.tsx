// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./Pipeline.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const stages = ["Fetch", "Decode", "Execute", "Memory", "Write"]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The five stages of my processor, with a result forwarded from Memory back to Execute.
 *
 * @returns The drawing
 */
export function Pipeline() {
	return (
		<Drawing height={112} label="Five processor stages in a row, with forwarding from Memory back to Execute">
			{stages.map((stage, index) => (
				<g key={stage} transform={`translate(${1 + index * 73.5} 0)`}>
					{index > 0 && <path className={styles.wire} d="M-9.5 37 H0" />}
					<rect className={styles.stage} height="54" width="64" y="10" />
					<text className={styles.name} textAnchor="middle" x="32" y="42">{stage}</text>
				</g>
			))}
			<path className={styles.forward} d="M253.5 64 V92 H180 V74" />
			<path className={styles.arrow} d="M180 65 l-5 9 h10 z" />
			<text x="263" y="97">Forwarding</text>
		</Drawing>
	)
}
