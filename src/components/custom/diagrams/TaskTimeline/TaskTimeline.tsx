// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Drawing } from "@/components/custom/diagrams/Drawing/Drawing"
import styles from "./TaskTimeline.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
/** Where the time line starts. */
const left = 92

/** Four of the tasks on my board. They share one processor, so only one runs at a time. */
const tasks: readonly Task[] = [
	{ color: "blue", name: "Blue light", priority: 0, runs: [[40, 66]], waits: [] },
	{ color: "yellow", name: "Yellow light", priority: 2, runs: [[134, 168]], waits: [] },
	{ color: "green", name: "Green light", priority: 4, runs: [[92, 108], [168, 184], [226, 242]], waits: [[152, 168]] },
	{
		color: "coral",
		name: "Long job",
		priority: 6,
		runs: [[0, 40], [66, 92], [108, 134], [184, 226], [242, 268]],
		waits: [[40, 66], [92, 108], [134, 184], [226, 242]]
	}
]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type Task = {
	color: "blue" | "coral" | "green" | "yellow"
	name: string
	/** Lower numbers go first. */
	priority: number
	/** When it has the processor. */
	runs: readonly Time[]
	/** When it could go on, but a more important task has the processor. */
	waits: readonly Time[]
}

type Time = readonly [start: number, end: number]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Four tasks that share one processor. The most important task that's ready always goes first.
 *
 * @returns The drawing
 */
export function TaskTimeline() {
	return (
		<Drawing height={230} label="Four tasks share one processor. The most important one runs, and the others wait.">
			{tasks.map(({ color, name, priority, runs, waits }, index) => (
				<g className={styles[color]} key={name} transform={`translate(0 ${18 + index * 36})`}>
					<text className={styles.name} x="0" y="12">{name}</text>
					<text className={styles.priority} x="0" y="26">priority {priority}</text>
					<path className={styles.line} d={`M${left} 22 H360`} />
					{waits.map(([start, end]) => (
						<rect
							className={styles.wait}
							height="18"
							key={start}
							rx="3"
							width={end - start - 2}
							x={left + start + 1}
							y="3"
						/>
					))}
					{runs.map(([start, end]) => (
						<g key={start}>
							<rect height="20" rx="3" width={end - start - 1.4} x={left + start + 0.7} y="2" />
							<rect height="26" width={end - start - 1.4} x={left + start + 0.7} y={154 - index * 36} />
						</g>
					))}
				</g>
			))}
			<text className={styles.name} x="0" y="189">Processor</text>
			<rect height="11" rx="3" width="20" x="0" y="214" />
			<text x="26" y="224">running</text>
			<rect className={styles.wait} height="11" rx="3" width="20" x="88" y="214" />
			<text x="114" y="224">waiting for a more important task</text>
		</Drawing>
	)
}
