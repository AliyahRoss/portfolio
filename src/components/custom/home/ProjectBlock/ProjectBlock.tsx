// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import Link from "next/link"
import { Card } from "@/components/core/Card/Card"
import { Heading } from "@/components/core/Heading/Heading"
import { Diagram, type DiagramKind } from "@/components/custom/diagrams/Diagram/Diagram"
import styles from "./ProjectBlock.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type ProjectBlockProps = {
	diagram?: DiagramKind
	name: string
	slug: string
	summary: string
	tools: readonly string[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A main project on the home page. The whole block opens the project's page.
 *
 * @param props - The project's name, address, summary, tools and drawing
 * @returns The block
 */
export function ProjectBlock({ diagram, name, slug, summary, tools }: ProjectBlockProps) {
	return (
		<div className={styles.block}>
			<Card as="article" padding="small">
				<div className={styles.content}>
					{diagram && <Diagram kind={diagram} />}
					<Heading level={2} size="card">
						<Link className={styles.link} href={`/projects/${slug}`}>{name}</Link>
					</Heading>
					<p className={styles.tools}>{tools.join(", ")}</p>
					<p>{summary}</p>
				</div>
			</Card>
		</div>
	)
}
