// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** The colors of the real parts, so they stay the same in light and dark mode. */
export const boardColors = {
	arrow: "#e7b3aa",
	black: "#1b1a1c",
	blue: "#2a5d8c",
	blueEdge: "#1b4166",
	buttonBody: "#1d1b1a",
	buttonCap: "#0f0e0e",
	buttonCorner: "#4a4744",
	buttonMetal: "#b9b4ad",
	chip: "#262525",
	chipMark: "#8d8a86",
	copper: "#c9b98c",
	hole: "#0a0f18",
	lettering: "#f0ded2",
	outline: "#7ebdeb",
	partDark: "#6b4a35",
	partLight: "#e8dccb",
	plastic: "#171616",
	powerLight: "#7dff6a",
	red: "#9d2f29",
	redEdge: "#5d201b",
	redLight: "#e2a19b",
	redLine: "#d96a6a",
	redShade: "#8a2722",
	resistor: "#dcc39a",
	resistorBrown: "#7a3b1c",
	resistorGold: "#d4a017",
	resistorRed: "#b3261e",
	ring: "#e9d9c6",
	silk: "#c9d6e6",
	silver: "#d5d0c6",
	spark: "#ffffff",
	wire: "#b5382f",
	wireLight: "#d9776f"
} as const

/** Each light: its color when it's off, and the light it gives. */
export const lightColors = {
	blue: { glow: "#4d9dff", off: "#dfe8f2" },
	green: { glow: "#4dff9a", off: "#1f9d55" },
	orange: { glow: "#ffa53a", off: "#d9730d" },
	red: { glow: "#ff4b55", off: "#c0202a" },
	yellow: { glow: "#fff04a", off: "#d8b400" }
} as const
