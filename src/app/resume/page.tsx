// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { Card } from "@/components/core/Card/Card"
import { Page } from "@/components/custom/layout/Page/Page"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { ResumeEntry } from "@/components/custom/resume/ResumeEntry/ResumeEntry"
import { ResumeHeader } from "@/components/custom/resume/ResumeHeader/ResumeHeader"
import { ResumeSection } from "@/components/custom/resume/ResumeSection/ResumeSection"
import { SkillList } from "@/components/custom/resume/SkillList/SkillList"
import { resume } from "@/content/resume"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
export const metadata: Metadata = { title: "Résumé" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * My résumé as a web page. It prints as a clean document, without the menu or the drawing sheet.
 *
 * @returns The page
 */
export default function ResumePage() {
	return (
		<>
			<Page isNarrow>
				<PageHeader title="Résumé" />
				<Card padding="large">
					<div className={styles.resume}>
						<ResumeHeader details={site} headline={resume.headline} />
						<ResumeSection title="Projects">
							{resume.projects.map(({ bullets, project: { name, tools } }) => (
								<ResumeEntry bullets={bullets} detail={tools.join(", ")} key={name} name={name} />
							))}
						</ResumeSection>
						<ResumeSection title="Skills">
							<SkillList skills={resume.skills} />
						</ResumeSection>
						<ResumeSection title="Education">
							{resume.education.map((entry) => <ResumeEntry key={entry.name} {...entry} />)}
						</ResumeSection>
						<ResumeSection title="Work experience">
							{resume.work.map((entry) => <ResumeEntry key={entry.name} {...entry} />)}
						</ResumeSection>
					</div>
				</Card>
			</Page>
			<TitleBlock details={site} sheet="Résumé" />
		</>
	)
}
