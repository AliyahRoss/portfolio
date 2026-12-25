// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const cats = ["Kaneki", "Lady", "Muffin"]

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Stands in for text I haven't written yet. Delete this file before launch, and TypeScript will point to every
 * place that still needs real words.
 *
 * @param sentences - How many sentences to make
 * @returns Sentences made of my cats' names
 */
export function catText(sentences: number) {
	return Array.from({ length: sentences }, (_, index) => {
		const start = index % cats.length
		return `${[...cats.slice(start), ...cats.slice(0, start)].join(" ")}.`
	}).join(" ")
}
