// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { TextLink } from "@/components/core/TextLink/TextLink"
import type { RepoUpdate } from "@/shared/requests/news"
import styles from "./RepoList.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const calendar = new Intl.DateTimeFormat("en-US", { dateStyle: "long" })

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type RepoListProps = { updates: readonly RepoUpdate[] }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The changes
 * @returns The section
 */
export function RepoList({ updates }: RepoListProps) {
	return (
		<section className={styles.section}>
			<Heading level={2} size={HeadingSize.section}>Latest on GitHub</Heading>
			<ul>
				{updates.map(({ change, date, href, name }) => (
					<li className={styles.update} key={name}>
						<div><TextLink href={href} isStandalone>{name}</TextLink></div>
						<p className={styles.change}>{change}</p>
						<time className={styles.date} dateTime={date}>{calendar.format(new Date(date))}</time>
					</li>
				))}
			</ul>
		</section>
	)
}
