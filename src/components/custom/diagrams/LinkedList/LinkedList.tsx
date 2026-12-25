// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./LinkedList.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const values = [10, 20, 30]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A linked list, where every item points to the next one.
 *
 * @returns The drawing
 */
export function LinkedList() {
	return (
		<Drawing height={100} label="A linked list with three numbers that ends in NULL">
			{values.map((value, index) => (
				<g key={value} transform={`translate(${2 + index * 94} 0)`}>
					<rect className={styles.item} height="44" rx="3" width="66" y="28" />
					<path className={styles.item} d="M44 28 V72" />
					<text className={styles.value} textAnchor="middle" x="22" y="55">{value}</text>
					<circle className={styles.pointer} cx="55" cy="50" r="4" />
					<path className={styles.line} d="M55 50 H86" />
					<path className={styles.pointer} d="M94 50 l-9 -5 v10 z" />
				</g>
			))}
			<text className={styles.value} x="292" y="55">NULL</text>
		</Drawing>
	)
}
