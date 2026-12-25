// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { ReactNode } from "react"
import { Card } from "@/components/core/Card/Card"
import { Bus } from "@/components/custom/circuit/Bus/Bus"
import { WiredColumns } from "@/components/custom/layout/WiredColumns/WiredColumns"
import styles from "./ProjectDetails.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectDetailsProps = {
	children: ReactNode
	drawing: ReactNode
	photos?: ReactNode
	specs: ReactNode
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The cards on a project's page, joined by traces: the drawing, the story beside the specs, then the photos.
 *
 * @param props - What goes in each card. The story is the main content.
 * @returns The cards
 */
export function ProjectDetails({ children, drawing, photos, specs }: ProjectDetailsProps) {
	return (
		<div>
			<Card>{drawing}</Card>
			<div className={styles.down}>
				<Bus count={6} direction="down" length={112} />
			</div>
			<WiredColumns side={<Card>{specs}</Card>}>
				<Card>{children}</Card>
			</WiredColumns>
			{photos && (
				<>
					<div className={styles.down}>
						<Bus count={6} direction="down" length={112} />
					</div>
					<Card>{photos}</Card>
				</>
			)}
		</div>
	)
}
