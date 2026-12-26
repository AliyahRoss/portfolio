"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useState } from "react"
import { RepoList } from "@/components/custom/projects/RepoList/RepoList"
import { readNews } from "@/features/live/news/readNews"
import type { RepoUpdate } from "@/shared/requests/news"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Shows my newest changes on GitHub. It shows nothing until there are some.
 *
 * @returns The list
 */
export function GitHubUpdates() {
	const [updates, setUpdates] = useState<RepoUpdate[] | null>(null)

	useEffect(() => {
		readNews<RepoUpdate[]>("/api/github").then(setUpdates)
	}, [])

	return updates && updates.length > 0 && <RepoList updates={updates} />
}
