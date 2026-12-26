// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

export enum LightColor {
	blue = "blue",
	green = "green",
	orange = "orange",
	red = "red",
	yellow = "yellow"
}

// *********************************************************************************************************************
// Constants ***********************************************************************************************************
// *********************************************************************************************************************

// The colors of the real parts, so they stay the same in light and dark mode.
export const boardColors = {
	blue: "#2a5d8c",
	blueEdge: "#1b4166",
	hole: "#0a0f18",
	outline: "#7ebdeb",
	silk: "#c9d6e6",

	arrow: "#e7b3aa",
	lettering: "#f0ded2",
	red: "#9d2f29",
	redEdge: "#5d201b",
	redLight: "#e2a19b",
	redLine: "#d96a6a",
	redShade: "#8a2722",
	ring: "#e9d9c6",

	buttonBody: "#1d1b1a",
	buttonCap: "#0f0e0e",
	buttonCorner: "#4a4744",
	buttonMetal: "#b9b4ad",

	chip: "#262525",
	chipMark: "#8d8a86",
	partDark: "#6b4a35",
	partLight: "#e8dccb",

	resistor: "#dcc39a",
	resistorBrown: "#7a3b1c",
	resistorGold: "#d4a017",
	resistorRed: "#b3261e",

	wire: "#b5382f",
	wireLight: "#d9776f",

	black: "#1b1a1c",
	copper: "#c9b98c",
	plastic: "#171616",
	silver: "#d5d0c6",

	powerLight: "#7dff6a",
	spark: "#ffffff"
} as const

// Each light: its color when it's off, and the light it gives.
export const lightColors = {
	[LightColor.blue]: { glow: "#4d9dff", off: "#dfe8f2" },
	[LightColor.green]: { glow: "#4dff9a", off: "#1f9d55" },
	[LightColor.orange]: { glow: "#ffa53a", off: "#d9730d" },
	[LightColor.red]: { glow: "#ff4b55", off: "#c0202a" },
	[LightColor.yellow]: { glow: "#fff04a", off: "#d8b400" }
} as const
