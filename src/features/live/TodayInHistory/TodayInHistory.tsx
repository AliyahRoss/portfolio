"use client"

// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { useEffect, useState } from "react"
import { HistoryCard } from "@/components/custom/about/HistoryCard/HistoryCard"
import { readNews } from "@/features/live/news/readNews"
import type { HistoryEvent } from "@/shared/requests/news"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

/**
 * Shows something that happened on this day in another year. It shows nothing until it has an event.
 *
 * @returns The card
 */
export function TodayInHistory() {
	const [event, setEvent] = useState<HistoryEvent | null>(null)

	useEffect(() => {
		const today = new Date()
		const day = [today.getMonth() + 1, today.getDate()].map((part) => String(part).padStart(2, "0")).join("-")
		readNews<HistoryEvent>(`/api/today?day=${day}`).then(setEvent)
	}, [])

	return event && <HistoryCard {...event} />
}
