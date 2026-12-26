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

const height = 84 // The size of the space between two rows, in pixels.
const width = 250

// How far each trace goes across and down at its first turn, and then at its second.
const corners = { first: 24, second: 20 }
const reach = 210 // How far to the right each trace ends.
// How far each trace starts from the first one, and how far down it turns.
const traces = Array.from({ length: 5 }, (_, index) => ({ bend: 14 + (4 - index) * 10, start: index * 10 }))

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
						const across = bend + corners.first
						const end = start + reach
						return (
							<Trace
								key={start}
								points={[
									[start, 0],
									[start, bend],
									[start + corners.first, across],
									[end - corners.second, across],
									[end, across + corners.second],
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
