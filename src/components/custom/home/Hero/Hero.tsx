// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Heading } from "@/components/core/Heading/Heading"
import { Trace, type Point } from "@/components/custom/circuit/Trace/Trace"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import styles from "./Hero.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const gap = 14
const height = 150
const turn = 52
// Each trace turns a little lower than the one before it, so they stay evenly spaced
const traces = Array.from({ length: 9 }, (_, index): readonly Point[] => {
	const bend = 26 + index * gap
	const start = turn + index * gap
	return [[start, 0], [start, bend], [start - turn, bend + turn], [start - turn, height]]
})
const width = turn + 8 * gap

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type HeroProps = {
	children: ReactNode
	name: string
	photo: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The top of the home page: my name on the left and my photo on the right, with traces that lead down the page.
 *
 * @param props - My name, the photo, and what goes under the name
 * @returns The hero
 */
export function Hero({ children, name, photo }: HeroProps) {
	return (
		<div className={styles.hero}>
			<div className={styles.text}>
				<div className={styles.name}>
					<Heading level={1} size="display">{name}</Heading>
				</div>
				{children}
			</div>
			<div className={styles.photo} data-perch>
				{photo}
				<div className={styles.traces}>
					<Wiring height={height} width={width}>
						{traces.map((points) => <Trace key={String(points[0])} points={points} />)}
					</Wiring>
				</div>
			</div>
		</div>
	)
}
