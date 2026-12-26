// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Metadata } from "next"
import { SiteFooter } from "@/app/SiteFooter"
import { ButtonLink } from "@/components/core/Button/ButtonLink"
import { Card } from "@/components/core/Card/Card"
import { CardPadding } from "@/components/core/Card/cardPadding"
import { Page } from "@/components/custom/layout/Page/Page"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
import { ResumeEntry } from "@/components/custom/resume/ResumeEntry/ResumeEntry"
import { ResumeHeader } from "@/components/custom/resume/ResumeHeader/ResumeHeader"
import { ResumeSection } from "@/components/custom/resume/ResumeSection/ResumeSection"
import { SkillList } from "@/components/custom/resume/SkillList/SkillList"
import { resume } from "@/content/resume"
import { Outfit } from "@/shared/cats/outfit"
import { resumeFile } from "@/shared/site/resumeFile"
import { site } from "@/shared/site/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const metadata: Metadata = { title: "Resume" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * My resume as a web page. It prints as a clean document, without the menu or the drawing sheet.
 *
 * @returns The page
 */
export default function ResumePage() {
	return (
		<>
			<Page isNarrow outfit={Outfit.hungry}>
				<PageHeader title="Resume">
					<ButtonLink download href={resumeFile}>Download PDF</ButtonLink>
				</PageHeader>
				<div className={styles.sheet}>
					<Card padding={CardPadding.large}>
						<div className={styles.resume}>
							<ResumeHeader details={site} headline={resume.headline} />
							<ResumeSection title="Education">
								{resume.education.map((entry) => <ResumeEntry key={entry.name} {...entry} />)}
							</ResumeSection>
							<ResumeSection title="Skills">
								<SkillList skills={resume.skills} />
							</ResumeSection>
							<ResumeSection title="Projects">
								{resume.projects.map((entry) => <ResumeEntry key={entry.name} {...entry} />)}
							</ResumeSection>
							<ResumeSection title="Work experience">
								{resume.work.map((entry) => <ResumeEntry key={entry.name} {...entry} />)}
							</ResumeSection>
						</div>
					</Card>
				</div>
			</Page>
			<SiteFooter sheet="Resume" />
		</>
	)
}
