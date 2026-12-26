// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { readService } from "@/server/readService"
import type { HistoryEvent } from "@/shared/requests/news"
import { topics, upsetting } from "./historyTopics"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

const address = "https://en.wikipedia.org/api/rest_v1/feed/onthisday/events"

const day = 24 * 60 * 60 // How long an answer is kept, in seconds.

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type Article = { content_urls: { desktop: { page: string } }, description?: string, titles: { normalized: string } }

type WikipediaEvent = { pages: Article[], text: string, year: number }

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * @param date - The month and day, like 12-25
 * @returns The event, or null if nothing fits
 */
export async function findEvent(date: string): Promise<HistoryEvent | null> {
	const { events } = await readService<{ events: WikipediaEvent[] }>(`${address}/${date.replace("-", "/")}`, day)
	const pleasant = events.filter(({ pages, text, year }) => pages.length && year > 0 && !upsetting.test(text))

	for (let i = 0, len = topics.length; i < len; i++) {
		const topic = topics[i]
		const event = pleasant.find(({ text }) => topic.test(text))
		if (event) return { href: findArticle(event.pages, topic), text: event.text, year: event.year }
	}
	return null
}

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * Picks the article to read more in. An event links to several, and the first is often only a country.
 *
 * @param articles - The articles about the event
 * @param topic - What the event is about
 * @returns The article's address
 */
function findArticle(articles: Article[], topic: RegExp) {
	const onTopic = articles.find(({ description, titles }) => topic.test(`${titles.normalized} ${description || ""}`))
	const [article = null] = onTopic ? [onTopic] : articles
	if (!article) throw new Error("The event has no article.")
	return article.content_urls.desktop.page
}
