// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************
/** What parts of the site can tell each other, and what comes with it. */
type Signals = {
	/** One of the board's six buttons was pressed. */
	boardPress: number
	/** Someone calls the cats. */
	catCall: null
	/** The visitor petted the cat with this name. */
	catPet: string
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/**
 * Listens to another part of the site, without having to know that part.
 *
 * @param name - What to listen for
 * @param onSignal - What to do when it happens
 * @param signal - Stops listening
 */
export function listenFor<Name extends keyof Signals>(
	name: Name,
	onSignal: (detail: Signals[Name]) => void,
	signal: AbortSignal
) {
	document.addEventListener(`site:${name}`, (event) => {
		if (event instanceof CustomEvent) onSignal(event.detail)
	}, { signal })
}

/**
 * Tells the rest of the site that something happened.
 *
 * @param name - What happened
 * @param detail - What comes with it
 */
export function sendSignal<Name extends keyof Signals>(name: Name, detail: Signals[Name]) {
	document.dispatchEvent(new CustomEvent(`site:${name}`, { detail }))
}
