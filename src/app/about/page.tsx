// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { Photo } from "@/components/core/Photo/Photo"
import { Certificate } from "@/components/custom/about/Certificate/Certificate"
import { Post } from "@/components/custom/about/Post/Post"
import { Columns } from "@/components/custom/layout/Columns/Columns"
import { Page } from "@/components/custom/layout/Page/Page"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { photos } from "@/content/photos"
import { catText } from "@/content/placeholder"
import { posts } from "@/content/posts/posts"
import { certificate } from "@/content/resume"
import { TodayInHistory } from "@/features/live/TodayInHistory"
import { joinNames } from "@/shared/classNames"
import { site } from "@/shared/site"
import styles from "./page.module.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
export const metadata: Metadata = { title: "About" }

const [newest, ...others] = posts

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * The About page: posts about my life outside of work.
 *
 * @returns The page
 */
export default function AboutPage() {
	const side = (
		<div className={styles.side}>
			<Photo {...photos.graduationCap} isBlock ratio="4 / 5" sizes="(max-width: 800px) 100vw, 440px" />
			<Certificate {...certificate} />
		</div>
	)

	return (
		<>
			<Page>
				<PageHeader title="Off the bench">
					<p>{catText(3)}</p>
				</PageHeader>
				<div className={styles.latest}>
					<Columns side={side}>
						<Post isFirstOnPage photos={newest.photos} title={newest.title}>
							<newest.Body />
						</Post>
					</Columns>
				</div>
				<div className={styles.posts}>
					{others.map(({ Body, isWide, photos, title }) => (
						<div className={joinNames(isWide && styles.wide)} key={title}>
							<Post photos={photos} title={title}>
								<Body />
							</Post>
						</div>
					))}
				</div>
				<TodayInHistory />
			</Page>
			<TitleBlock details={site} sheet="About" />
		</>
	)
}
