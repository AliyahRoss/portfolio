// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import type { RepoUpdate } from "@/shared/news"
import { site } from "@/shared/site"
import { readService } from "./readService"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const address = "https://api.github.com"
const hour = 60 * 60
const mostRepos = 3

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
type Commit = { commit: { committer: { date: string }, message: string } }

type Repo = { fork: boolean, full_name: string, html_url: string, name: string, size: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the newest change to each of the public projects I worked on last.
 *
 * @returns The changes, newest first
 */
export async function findUpdates(): Promise<RepoUpdate[]> {
	const user = new URL(site.github).pathname
	const repos = await readService<Repo[]>(`${address}/users${user}/repos?per_page=20&sort=pushed`, hour)
	// GitHub gives an error for the changes of an empty project
	const mine = repos.filter(({ fork, size }) => !fork && size > 0).slice(0, mostRepos)
	const updates = await Promise.all(mine.map(findUpdate))
	return updates.sort((first, second) => second.date.localeCompare(first.date))
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************
/**
 * Finds the newest change to a project.
 *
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
