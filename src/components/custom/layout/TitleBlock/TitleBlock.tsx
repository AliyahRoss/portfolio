// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Heading } from "@/components/core/Heading/Heading"
import { BlockSides } from "@/components/core/BlockSides/BlockSides"
import { ContactLinks } from "@/components/custom/layout/ContactLinks/ContactLinks"
import { NapButton } from "@/components/custom/layout/NapButton/NapButton"
import styles from "./TitleBlock.module.css"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type TitleBlockProps = {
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
 * @param props - The contact details, the name of this page and the heading
 * @returns The footer
 */
export function TitleBlock({ details, sheet, title = "Get in touch" }: TitleBlockProps) {
	return (
		<footer className={styles.footer}>
			<BlockSides isEndless />
			<div className={styles.content}>
				<div>
					<Heading level={2} size="feature">{title}</Heading>
					<ContactLinks details={details} />
				</div>
				<div className={styles.notes}>
					<NapButton />
					<p>Drawing: {sheet}. {details.location}. Cats not drawn to scale.</p>
				</div>
			</div>
		</footer>
	)
}
