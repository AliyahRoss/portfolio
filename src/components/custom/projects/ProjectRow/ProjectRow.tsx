// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Card } from "@/components/core/Card/Card"
import { CardLink } from "@/components/core/CardLink/CardLink"
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { Diagram, type DiagramKind } from "@/components/custom/diagrams/Diagram/Diagram"
import styles from "./ProjectRow.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectRowProps = {
	areas: readonly string[]
	diagram?: DiagramKind
	/** The project's own page, if it has one. */
	href?: string
	link?: { href: string, label: string }
	name: string
	summary: string
	tools: readonly string[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * One project in the list on the projects page.
 *
 * @param props - The project's name, summary, tools, areas, drawing and links
 * @returns The row
 */
export function ProjectRow({ areas, diagram, href, link, name, summary, tools }: ProjectRowProps) {
	const title = href ? <CardLink href={href}>{name}</CardLink> : name

	return (
		<Card as="article" padding="small">
			<div className={styles.row}>
				<div>
					<Heading level={2} size="card">{title}</Heading>
					<p>{summary}</p>
					{link && <TextLink href={link.href} isStandalone>{link.label}</TextLink>}
				</div>
				<div>
					<p className={styles.tools}>{tools.join(", ")}</p>
					<p className={styles.areas}>{areas.join(", ")}</p>
				</div>
				{diagram && <Diagram kind={diagram} />}
			</div>
		</Card>
	)
}
