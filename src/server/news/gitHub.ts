// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { readService } from "@/server/readService"
import type { RepoUpdate } from "@/shared/requests/news"
import { site } from "@/shared/site/site"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const address = "https://api.github.com"
const hour = 60 * 60 // How long an answer is kept, in seconds.

const mostRepos = 3 // How many projects show on my site.
// How many projects to ask for. It's more than I show, because some of them are copies or empty.
const reposToCheck = 20

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Commit = { commit: { committer: { date: string }, message: string } }

type Repo = { fork: boolean, full_name: string, html_url: string, name: string, size: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @returns The changes, newest first
 */
export async function findUpdates(): Promise<RepoUpdate[]> {
	const user = new URL(site.github).pathname
	const repos = await readService<Repo[]>(`${address}/users${user}/repos?per_page=${reposToCheck}&sort=pushed`, hour)
	// GitHub gives an error for the changes of an empty project
	const mine = repos.filter(({ fork, size }) => !fork && size > 0).slice(0, mostRepos)
	const updates = await Promise.all(mine.map(findUpdate))
	return updates.sort((first, second) => second.date.localeCompare(first.date))
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param repo - The project
 * @returns The change
 */
async function findUpdate({ full_name, html_url, name }: Repo): Promise<RepoUpdate> {
	const [newest] = await readService<Commit[]>(`${address}/repos/${full_name}/commits?per_page=1`, hour)
	if (!newest) throw new Error(`${name} has no changes.`)
	const { committer, message } = newest.commit
	const [change = ""] = message.split("\n")
	return { change, date: committer.date, href: html_url, name }
}
