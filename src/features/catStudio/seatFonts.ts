// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { Chewy, Permanent_Marker as PermanentMarker, Pirata_One as PirataOne } from "next/font/google"
import type { CatName } from "./catLooks"

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************
const chewy = Chewy({ preload: false, subsets: ["latin"], weight: "400" })
const marker = PermanentMarker({ preload: false, subsets: ["latin"], weight: "400" })
const pirata = PirataOne({ preload: false, subsets: ["latin"], weight: "400" })

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** The font of the name on each seat. */
export const seatFonts: Record<CatName, string> = {
	Kaneki: marker.style.fontFamily,
	Lady: pirata.style.fontFamily,
	Muffin: chewy.style.fontFamily
}

/**
 * Loads the fonts of the names. A canvas doesn't wait for them by itself.
 *
 * @returns When they're ready
 */
export function loadSeatFonts() {
	return Promise.all(Object.values(seatFonts).map((font) => document.fonts.load(`100px ${font}`)))
}
