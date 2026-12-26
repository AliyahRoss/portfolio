// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./ProjectIndex.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type ProjectIndexProps = {
	projects: readonly {
		link?: { href: string, label: string }
		name: string
		tools: readonly string[]
	}[]
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * A short list of my smaller projects, under a shelf.
 *
 * @param props - The projects
 * @returns The list
 */
export function ProjectIndex({ projects }: ProjectIndexProps) {
	return (
		<div>
			<div className={styles.shelf}><BlockSides /></div>
			<ul>
				{projects.map(({ link, name, tools }) => (
					<li className={styles.project} key={name}>
						<h3 className={styles.name}>{name}</h3>
						<p className={styles.tools}>{tools.join(", ")}</p>
						{link && <TextLink href={link.href} isStandalone>{link.label}</TextLink>}
					</li>
				))}
			</ul>
		</div>
	)
}
