// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Card } from "@/components/core/Card/Card"
import { Heading } from "@/components/core/Heading/Heading"
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./SmallProject.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
export type SmallProjectProps = {
	link?: { href: string, label: string }
	name: string
	summary: string
	tools: readonly string[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A smaller project on the home page.
 *
 * @param props - The project's name, summary, tools and link
 * @returns The card
 */
export function SmallProject({ link, name, summary, tools }: SmallProjectProps) {
	return (
		<Card as="article" padding="small">
			<div className={styles.content}>
				<Heading level={2} size="card">{name}</Heading>
				<p className={styles.tools}>{tools.join(", ")}</p>
				<p>{summary}</p>
				{link && <TextLink href={link.href} isStandalone>{link.label}</TextLink>}
			</div>
		</Card>
	)
}
