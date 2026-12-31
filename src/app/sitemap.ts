// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import type { MetadataRoute } from "next"
import { projectAddress, projectsWithPages } from "@/content/projects/projects"
import { miniGames, navigation } from "@/shared/site/navigation"
import { site } from "@/shared/site/site"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The pages that search engines should know about. The kitties stay a secret.
 */
export default function sitemap(): MetadataRoute.Sitemap {
	const pages = [...navigation, ...miniGames].map(({ href }) => href)
	const projects = projectsWithPages.map(({ slug }) => projectAddress(slug))
	return ["/", ...pages, ...projects].map((path) => ({ url: new URL(path, site.address).href }))
}
