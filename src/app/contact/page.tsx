// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { Card } from "@/components/core/Card/Card"
import { ContactList } from "@/components/custom/contact/ContactList/ContactList"
import { Page } from "@/components/custom/layout/Page/Page"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { WiredColumns } from "@/components/custom/layout/WiredColumns/WiredColumns"
import { catText } from "@/content/placeholder"
import { ContactForm } from "@/features/contact/ContactForm"
import { site } from "@/shared/site"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const links = [
	{ href: `mailto:${site.email}`, label: "Email", text: site.email },
	{ href: site.github, label: "GitHub", text: "AliyahRoss" },
	{ href: site.linkedIn, label: "LinkedIn", text: site.name },
	{ href: "/resume", label: "Résumé", text: "Read it online" }
]

export const metadata: Metadata = { title: "Contact" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The contact page: a form that emails me, and my other links.
 *
 * @returns The page
 */
export default function ContactPage() {
	const side = (
		<Card>
			<ContactList links={links} title="Or reach me here" />
		</Card>
	)

	return (
		<>
			<Page>
				<PageHeader title="Get in touch">
					<p>{catText(2)}</p>
				</PageHeader>
				<WiredColumns side={side}>
					<Card>
						<ContactForm email={site.email} />
					</Card>
				</WiredColumns>
			</Page>
			<TitleBlock details={site} sheet="Contact" title={site.name} />
		</>
	)
}
