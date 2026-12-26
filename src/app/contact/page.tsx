// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { SiteFooter } from "@/app/SiteFooter"
import { Card } from "@/components/core/Card/Card"
import { ContactList } from "@/components/custom/contact/ContactList/ContactList"
import { Columns } from "@/components/custom/layout/Columns/Columns"
import { Page } from "@/components/custom/layout/Page/Page"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
import { ContactForm } from "@/features/contact/ContactForm"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const links = [
	{ href: `mailto:${site.email}`, label: "Email", text: site.email },
	{ href: site.github, label: "GitHub", text: "AliyahRoss" },
	{ href: site.linkedIn, label: "LinkedIn", text: site.name },
	{ href: "/resume", label: "Resume", text: "Read it online" }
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
	return (
		<>
			<Page>
				<PageHeader title="Get in touch">
					<p>
						Have a job in mind, a question about a project, or a strong opinion about kitties? Write to
						me, and I’ll get back to you.
					</p>
				</PageHeader>
				<div className={styles.content}>
					<Columns side={<ContactList links={links} title="Or reach me here" />}>
						<Card>
							<ContactForm email={site.email} />
						</Card>
					</Columns>
				</div>
			</Page>
			<SiteFooter sheet="Contact" title={site.name} />
		</>
	)
}
