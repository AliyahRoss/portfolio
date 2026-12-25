// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./RadioSchedule.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const turns = [1, 2, 3, 4]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Devices sharing one radio channel: a beacon starts each round, then everyone takes a turn.
 *
 * @returns The drawing
 */
export function RadioSchedule() {
	return (
		<Drawing height={122} label="Four devices taking turns on one radio channel, after a starting beacon">
			<rect className={styles.beacon} height="60" rx="6" width="64" y="8" />
			<text className={styles.name} textAnchor="middle" x="32" y="43">Beacon</text>
			{turns.map((turn) => (
				<g key={turn} transform={`translate(${turn * 74 - 2} 0)`}>
					<rect className={styles.turn} height="60" rx="6" width="66" y="8" />
					<text className={styles.name} textAnchor="middle" x="33" y="43">Turn {turn}</text>
				</g>
			))}
			<path className={styles.time} d="M0 84 H350" />
			<path d="M360 84 l-11 -5 v10 z" />
			<text x="0" y="112">Everyone shares one channel by taking turns</text>
		</Drawing>
	)
}
