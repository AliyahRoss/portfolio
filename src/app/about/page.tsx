// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { Metadata } from "next"
import { Card } from "@/components/core/Card/Card"
import { Photo } from "@/components/core/Photo/Photo"
import { Certificate } from "@/components/custom/about/Certificate/Certificate"
import { PostCard } from "@/components/custom/about/PostCard/PostCard"
import { WiredPost } from "@/components/custom/about/WiredPost/WiredPost"
import { Bus } from "@/components/custom/circuit/Bus/Bus"
import { Page } from "@/components/custom/layout/Page/Page"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { WiredColumns } from "@/components/custom/layout/WiredColumns/WiredColumns"
import { photos } from "@/content/photos"
import { catText } from "@/content/placeholder"
import { posts } from "@/content/posts/posts"
import { certificate } from "@/content/resume"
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
		<>
			<Card padding="small">
				<Photo {...photos.graduationCap} ratio="4 / 5" sizes="(max-width: 800px) 100vw, 440px" />
			</Card>
			<div className={styles.wires}>
				<Bus count={6} direction="down" length={112} />
			</div>
			<Card>
				<Certificate {...certificate} />
			</Card>
		</>
	)

	return (
		<>
			<Page>
				<PageHeader title="Off the bench">
					<p>{catText(3)}</p>
				</PageHeader>
				<div>
					<WiredColumns side={side}>
						<PostCard photos={newest.photos} title={newest.title}>
							<newest.Body />
						</PostCard>
					</WiredColumns>
					<div className={styles.posts}>
						{others.map(({ Body, isWide, photos, title }) => (
							<WiredPost isWide={isWide} key={title}>
								<PostCard photos={photos} title={title}>
									<Body />
								</PostCard>
							</WiredPost>
						))}
					</div>
				</div>
			</Page>
			<TitleBlock details={site} sheet="About" />
		</>
	)
}
