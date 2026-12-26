// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** Something that happened on this day in another year. */
export type HistoryEvent = { href: string, text: string, year: number }

/** The newest change to one of my projects on GitHub. The date is in ISO format. */
export type RepoUpdate = { change: string, date: string, href: string, name: string }
