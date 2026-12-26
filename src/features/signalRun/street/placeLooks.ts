// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Print } from "@/features/signalRun/models/prints"
import { Place } from "@/features/signalRun/road/places"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

type PlaceLook = {
	board: string
	edge: string // The lines along the road.
	fog: string
	glow: string
	lane: string
	sign: Print
	sky: string // The top of the sky. It turns into the fog at the bottom.
	sun: string
	tower: string // The buildings far away.
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

export const placeLooks: Readonly<Record<Place, PlaceLook>> = {
	[Place.mainBoard]: {
		board: "#1f5f9c",
		edge: "#a9d2f2",
		fog: "#3f7fb8",
		glow: "#7cc8ff",
		lane: "#e0a54a",
		sign: Print.mainBoard,
		sky: "#081634",
		sun: "#ffe3b8",
		tower: "#1b3556"
	},
	[Place.powerSupply]: {
		board: "#8c2f38",
		edge: "#ffd08a",
		fog: "#c9604a",
		glow: "#ffb84d",
		lane: "#e0b060",
		sign: Print.powerSupply,
		sky: "#33102e",
		sun: "#ffc98c",
		tower: "#5c2230"
	},
	[Place.memoryLane]: {
		board: "#3d2d84",
		edge: "#8ff0e6",
		fog: "#6a4bb8",
		glow: "#6ff0e0",
		lane: "#a892f0",
		sign: Print.memoryLane,
		sky: "#0a0622",
		sun: "#e6dcff",
		tower: "#2a1d5e"
	},
	[Place.fanRoom]: {
		board: "#1c7a5c",
		edge: "#ffffff",
		fog: "#69b89c",
		glow: "#ffe07a",
		lane: "#e6bd68",
		sign: Print.fanRoom,
		sky: "#0b3e4e",
		sun: "#fff0cc",
		tower: "#1c5550"
	}
}
