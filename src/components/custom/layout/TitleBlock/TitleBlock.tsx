// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { SiteLink } from "@/components/core/SiteLink/SiteLink"
import { TextLink } from "@/components/core/TextLink/TextLink"
import { ContactLinks } from "@/components/custom/layout/ContactLinks/ContactLinks"
import { NapButton } from "@/components/custom/layout/NapButton/NapButton"
import styles from "./TitleBlock.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type TitleBlockProps = {
	children?: ReactNode // Something small beside the cats' button.
	details: { email: string, github: string, linkedIn: string, location: string }
	games: readonly { href: string, label: string }[]
	sheet: string
	title?: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The bottom of every page: contact links, the mini games and a few notes, like the title block of an engineering
 * drawing.
 *
 * @param props - The contact details, the games, the name of this page, the heading and an extra
 * @returns The footer
 */
export function TitleBlock({ children, details, games, sheet, title = "Get in touch" }: TitleBlockProps) {
	return (
		<footer className={styles.footer}>
			<BlockSides isEndless />
			<div className={styles.content}>
				<div>
					<Heading level={2} size={HeadingSize.feature}>{title}</Heading>
					<ContactLinks details={details} />
				</div>
				<nav aria-label="Mini games">
					<Heading level={2} size={HeadingSize.feature}>Mini games</Heading>
					<ul className={styles.games}>
						{games.map(({ href, label }) => (
							<li key={href}><TextLink href={href} isStandalone>{label}</TextLink></li>
						))}
					</ul>
				</nav>
				<div className={styles.notes}>
					<div className={styles.extras}>
						<NapButton />
						{children}
					</div>
					<p>
						Drawing: {sheet}. {details.location}.{" "}
						<SiteLink className={styles.secret} href="/kitties">Kitties not drawn to scale.</SiteLink>
					</p>
				</div>
			</div>
		</footer>
	)
}
