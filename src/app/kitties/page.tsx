// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Metadata } from "next"
import { Page } from "@/components/custom/layout/Page/Page"
import { PageHeader } from "@/components/custom/layout/PageHeader/PageHeader"
import { CatStudio } from "@/features/catStudio/CatStudio/CatStudio"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// Only the footer leads here, so search engines shouldn't give it away.
export const metadata: Metadata = { robots: { follow: false, index: false }, title: "The kitties" }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * The secret page: my cats up close, in 3D. It has no footer, so everything fits on one screen.
 *
 * @returns The page
 */
export default function KittiesPage() {
	return (
		<Page>
			<CatStudio>
				<PageHeader title="You found the kitties">
					<p>
						Drag to spin, click to pet, and scroll or pinch to zoom. They’re looking down on you, but that’s
						just how kitties are.
					</p>
				</PageHeader>
			</CatStudio>
		</Page>
	)
}
