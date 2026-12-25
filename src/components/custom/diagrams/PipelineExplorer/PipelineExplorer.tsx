"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useState } from "react"
import { FilterBar } from "@/components/core/FilterBar/FilterBar"
import { PipelineMap, type PipelinePart } from "./PipelineMap"
import styles from "./PipelineExplorer.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const parts = ["Overview", "Fetch", "Decode", "Execute", "Memory", "Write back", "Forwarding"] as const

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type PipelineExplorerProps = {
	notes: Record<PipelinePart, string>
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A detailed drawing of my processor, with buttons that point out each part and explain it.
 *
 * @param props - What to say about each part
 * @returns The drawing, buttons and explanation
 */
export function PipelineExplorer({ notes }: PipelineExplorerProps) {
	const [selected, setSelected] = useState<PipelinePart>("Overview")

	return (
		<div className={styles.explorer}>
			<div aria-label="Processor drawing" className={styles.scroller} role="group" tabIndex={0}>
				<PipelineMap selected={selected} />
			</div>
			<FilterBar label="Parts of the processor" onChange={setSelected} options={parts} selected={selected} />
			<p aria-live="polite" className={styles.note}>{notes[selected]}</p>
		</div>
	)
}
