// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { TextLink } from "@/components/core/TextLink/TextLink"
import styles from "./ContactList.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type ContactListProps = {
	links: readonly { href: string, label: string, text: string }[]
	title: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The title, and what each link is and where it goes
 * @returns The list
 */
export function ContactList({ links, title }: ContactListProps) {
	return (
		<div className={styles.contact}>
			<Heading level={2} size={HeadingSize.card}>{title}</Heading>
			<ul>
				{links.map(({ href, label, text }) => (
					<li className={styles.item} key={href}>
						<p className={styles.label}>{label}</p>
						<TextLink href={href} isStandalone>{text}</TextLink>
					</li>
				))}
			</ul>
		</div>
	)
}
