// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import styles from "./ProjectRow.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const height = 84
// How far each trace starts from the first one, and how far down it turns
const traces = Array.from({ length: 5 }, (_, index) => ({ bend: 14 + (4 - index) * 10, start: index * 10 }))
const width = 250

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectRowProps = {
	card: ReactNode
	children: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * One project in the list: its card, with the text beside it. Every other row is the other way around, and traces lead
 * from each card to the next.
 *
 * @param props - The card and the text
 * @returns The row
 */
export function ProjectRow({ card, children }: ProjectRowProps) {
	return (
		<li className={styles.row}>
			<div className={styles.card}>{card}</div>
			<div className={styles.text}>{children}</div>
			<div className={styles.traces}>
				<Wiring height={height} width={width}>
					{traces.map(({ bend, start }) => {
						const across = bend + 24
						const end = start + 210
						return (
							<Trace
								key={start}
								points={[
									[start, 0],
									[start, bend],
									[start + 24, across],
									[end - 20, across],
									[end, across + 20],
									[end, height]
								]}
							/>
						)
					})}
				</Wiring>
			</div>
		</li>
	)
}
