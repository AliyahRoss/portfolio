"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Fragment, useState, type ReactNode } from "react"
import { FilterBar } from "@/components/core/FilterBar/FilterBar"
import styles from "./ProjectList.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const everything = "All"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectListProps = {
	areas: readonly string[]
	children: ReactNode
	projects: readonly { areas: readonly string[], row: ReactNode, slug: string }[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Every project, one row at a time, with a filter that narrows them down.
 *
 * @param props - The page's heading, the areas to filter by and a row for each project
 * @returns The heading, filter and list
 */
export function ProjectList({ areas, children, projects }: ProjectListProps) {
	const [selected, setSelected] = useState(everything)
	const shown = projects.filter((project) => selected === everything || project.areas.includes(selected))

	return (
		<div>
			<div className={styles.top}>
				{children}
				<FilterBar
					label="Filter projects"
					onChange={setSelected}
					options={[everything, ...areas]}
					selected={selected}
				/>
			</div>
			<ul>
				{shown.map(({ row, slug }) => <Fragment key={slug}>{row}</Fragment>)}
			</ul>
		</div>
	)
}
