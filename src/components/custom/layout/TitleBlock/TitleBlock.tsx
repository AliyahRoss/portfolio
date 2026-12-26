// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { ReactNode } from "react"
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { Heading } from "@/components/core/Heading/Heading"
import { HeadingSize } from "@/components/core/Heading/headingSize"
import { SiteLink } from "@/components/core/SiteLink/SiteLink"
import { ContactLinks } from "@/components/custom/layout/ContactLinks/ContactLinks"
import { NapButton } from "@/components/custom/layout/NapButton/NapButton"
import styles from "./TitleBlock.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type TitleBlockProps = {
	children?: ReactNode // Something small beside the cats' button.
	details: { email: string, github: string, linkedIn: string, location: string }
	sheet: string
	title?: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The bottom of every page: contact links and a few notes, like the title block of an engineering drawing.
 *
 * @param props - The contact details, the name of this page, the heading and an extra
 * @returns The footer
 */
export function TitleBlock({ children, details, sheet, title = "Get in touch" }: TitleBlockProps) {
	return (
		<footer className={styles.footer}>
			<BlockSides isEndless />
			<div className={styles.content}>
				<div>
					<Heading level={2} size={HeadingSize.feature}>{title}</Heading>
					<ContactLinks details={details} />
				</div>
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
