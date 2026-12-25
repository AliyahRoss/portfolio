// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./TaskTimeline.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
// When each task runs. They share one processor, so no two overlap.
const tasks = [
	{ level: "High", runs: [{ start: 0, width: 60 }, { start: 182, width: 68 }, { start: 303, width: 34 }] },
	{ level: "Medium", runs: [{ start: 62, width: 62 }, { start: 144, width: 36 }, { start: 252, width: 49 }] },
	{ level: "Low", runs: [{ start: 126, width: 16 }, { start: 339, width: 21 }] }
] as const

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Three tasks sharing one processor, where a higher priority always goes first.
 *
 * @returns The drawing
 */
export function TaskTimeline() {
	return (
		<Drawing height={150} label="Three tasks with different priorities taking turns on one processor">
			{tasks.map(({ level, runs }, index) => (
				<g key={level} transform={`translate(0 ${index * 50})`}>
					<text x="0" y="14">{level} priority</text>
					<path className={styles.line} d="M0 41 H360" />
					{runs.map(({ start, width }) => (
						<rect className={styles[level]} height="19" key={start} width={width} x={start} y="22" />
					))}
				</g>
			))}
		</Drawing>
	)
}
