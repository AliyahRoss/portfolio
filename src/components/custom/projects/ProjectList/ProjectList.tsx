"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { useState, type ReactNode } from "react"
import { FilterBar } from "@/components/core/FilterBar/FilterBar"
import { ListRail, RowWires } from "./ListWires"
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
 * Every project in one list, with buttons that narrow it down. The rows plug into traces along the left side.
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
			<ListRail />
			<ul className={styles.list}>
				{shown.map(({ row, slug }) => (
					<li className={styles.item} key={slug}>
						<RowWires />
						{row}
					</li>
				))}
			</ul>
		</div>
	)
}
