// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Bus } from "@/components/custom/circuit/Bus/Bus"
import { Chip } from "@/components/custom/circuit/Chip/Chip"
import { chipSize } from "@/components/custom/circuit/Chip/chipLayout"
import { Trace } from "@/components/custom/circuit/Trace/Trace"
import { Wiring } from "@/components/custom/circuit/Wiring/Wiring"
import { places, planDownWires } from "@/components/custom/home/homeLayout"
import { ProjectBlock, type ProjectBlockProps } from "@/components/custom/home/ProjectBlock/ProjectBlock"
import { BlockWires } from "./BlockWires"
import styles from "./CircuitBoard.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type CircuitBoardProps = {
	children: ReactNode
	/** Something that sits on the traces under the chip. */
	model: ReactNode
	photo: ReactNode
	projects: readonly ProjectBlockProps[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The main part of the home page: my photo in a chip, with a model below it and traces to four projects. On small
 * screens everything stacks under the chip.
 *
 * @param props - The introduction above the chip, the photo inside it, the model below it and the projects around it
 * @returns The board
 */
export function CircuitBoard({ children, model, photo, projects }: CircuitBoardProps) {
	const { length, pins } = planDownWires()

	return (
		<div className={styles.board}>
			<div className={styles.middle}>
				<div className={styles.introduction}>{children}</div>
				<Chip hasTestPoints>{photo}</Chip>
				<div className={styles.wires}>
					<Wiring height={length} width={chipSize}>
						{pins.map((x) => <Trace key={x} points={[[x, 0], [x, length]]} />)}
					</Wiring>
				</div>
				<div className={styles.model}>{model}</div>
			</div>
			{places.map((place) => <BlockWires key={place} place={place} />)}
			{projects.slice(0, places.length).map(({ diagram, name, slug, summary, tools }, index) => (
				<div className={`${styles.block} ${styles[String(places[index])]}`} key={slug}>
					<div className={styles.bus}>
						<Bus count={5} direction="down" length={112} />
					</div>
					<ProjectBlock diagram={diagram} name={name} slug={slug} summary={summary} tools={tools} />
				</div>
			))}
		</div>
	)
}
