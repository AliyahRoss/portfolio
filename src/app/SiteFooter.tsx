// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { TitleBlock } from "@/components/custom/layout/TitleBlock/TitleBlock"
import { EggName } from "@/features/easterEggs/eggs/eggs"
import { EggSpot } from "@/features/easterEggs/EggSpot/EggSpot"
import { miniGames } from "@/shared/site/navigation"
import { site } from "@/shared/site/site"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type SiteFooterProps = {
	sheet: string
	title?: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The name of the page, and another heading if it needs one
 * @returns The footer
 */
export function SiteFooter({ sheet, title }: SiteFooterProps) {
	return (
		<TitleBlock details={site} games={miniGames} sheet={sheet} title={title}>
			<EggSpot name={EggName.binary}>01000001 01010010</EggSpot>
		</TitleBlock>
	)
}
