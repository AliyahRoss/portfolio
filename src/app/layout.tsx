// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { Metadata } from "next"
import { Archivo } from "next/font/google"
import { SkipLink } from "@/components/core/SkipLink/SkipLink"
import { Sheet } from "@/components/custom/layout/Sheet/Sheet"
import { SiteHeader } from "@/components/custom/layout/SiteHeader/SiteHeader"
import { CatLayer } from "@/features/cats/CatLayer/CatLayer"
import { EasterEggs } from "@/features/easterEggs/EasterEggs/EasterEggs"
import { contentID, navigation } from "@/shared/site/navigation"
import { site } from "@/shared/site/site"
import { themeScript } from "@/shared/theme/theme"
import "@/styles/tokens.css"
import "@/styles/base.css"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" })

export const metadata: Metadata = {
	description: site.description,
	robots: { follow: false, index: false },
	title: { default: site.name, template: `%s | ${site.name}` }
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param props - The page to show, which ends with its own title block
 * @returns The HTML document around the page
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
	// The script adds the theme to <html> before React starts, so React should expect that difference.
	return (
		<html className={archivo.variable} lang="en" suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
			</head>
			<body>
				<SkipLink targetID={contentID} />
				<Sheet>
					<SiteHeader name={site.name} pages={navigation} />
					{children}
				</Sheet>
				<CatLayer />
				<EasterEggs />
			</body>
		</html>
	)
}
