// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Columns } from "@/components/custom/layout/Columns/Columns"
import { Panel, type PanelColor } from "@/components/custom/layout/Panel/Panel"
import styles from "./ProjectDetails.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectDetailsProps = {
	/** Takes the place of the drawing. */
	board?: ReactNode
	children: ReactNode
	color: PanelColor
	drawing: ReactNode
	photos?: ReactNode
	specs: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The main part of a project's page: the drawing in the project's color, the story beside the specs, then the photos.
 *
 * @param props - What goes in each part, and the color. The story is the main content.
 * @returns The parts
 */
export function ProjectDetails({ board, children, color, drawing, photos, specs }: ProjectDetailsProps) {
	return (
		<div className={styles.details}>
			{board || (
				<Panel color={color} outfit="scholar">
					<div className={styles.drawing}>{drawing}</div>
				</Panel>
			)}
			<Columns side={specs}>{children}</Columns>
			{photos}
		</div>
	)
}
