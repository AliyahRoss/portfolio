// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { CardLink } from "@/components/core/CardLink/CardLink"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { Diagram } from "@/components/custom/diagrams/Diagram/Diagram"
import { Panel } from "@/components/custom/layout/Panel/Panel"
import { Outfit } from "@/shared/cats/outfit"
import type { DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import styles from "./ProjectCard.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type ProjectCardProps = {
	acronym?: string // The short name, shown after the full one.
	color: PanelColor
	diagram?: DiagramKind
	href?: string // Where the card leads, if there's more to see.
	name: string
	tools: readonly string[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * A project as a block of color with its drawing. If it leads somewhere, the whole card can be clicked.
 *
 * @param props - The project's name, tools, drawing, color and link
 * @returns The card
 */
export function ProjectCard({ acronym, color, diagram, href, name, tools }: ProjectCardProps) {
	const fullName = acronym ? `${name} (${acronym})` : name
	const title = href ? <CardLink href={href}>{fullName}</CardLink> : fullName

	return (
		<Panel as="article" color={color} outfit={Outfit.scholar}>
			<div className={styles.card}>
				{diagram && <div className={styles.drawing}><Diagram kind={diagram} /></div>}
				<div className={styles.bottom}>
					<div>
						<Heading level={2} size={HeadingSize.feature}>{title}</Heading>
						<p>{tools.join(", ")}</p>
					</div>
					{href && (
						<svg aria-hidden="true" className={styles.arrow} viewBox="0 0 34 34">
							<path d="M6 28 L27 7 M11 7 H27 V23" />
						</svg>
					)}
				</div>
			</div>
		</Panel>
	)
}
