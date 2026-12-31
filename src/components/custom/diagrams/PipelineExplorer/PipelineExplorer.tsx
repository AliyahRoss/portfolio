"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useState } from "react"
import { FilterBar } from "@/components/core/FilterBar/FilterBar"
import { PipelinePart } from "@/shared/projects/projectKinds"
import { PipelineMap } from "./PipelineMap"
import styles from "./PipelineExplorer.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The buttons, in order.
const parts = [
	PipelinePart.overview,
	PipelinePart.fetch,
	PipelinePart.decode,
	PipelinePart.execute,
	PipelinePart.memory,
	PipelinePart.writeBack,
	PipelinePart.forwarding
]

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PipelineExplorerProps = {
	notes: Readonly<Record<PipelinePart, string>>
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - What to say about each part
 * @returns The drawing, buttons and explanation
 */
export function PipelineExplorer({ notes }: PipelineExplorerProps) {
	const [selected, setSelected] = useState(PipelinePart.overview)

	return (
		<div className={styles.explorer}>
			{/* On a phone the drawing is wider than the screen. Focus lets a keyboard scroll it. */}
			<div aria-label="Drawing of the processor" className={styles.scroller} role="group" tabIndex={0}>
				<PipelineMap selected={selected} />
			</div>
			<FilterBar label="Parts of the processor" onChange={setSelected} options={parts} selected={selected} />
			<p aria-live="polite" className={styles.note}>{notes[selected]}</p>
		</div>
	)
}
