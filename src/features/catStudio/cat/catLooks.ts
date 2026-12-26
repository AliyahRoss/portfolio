// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { CatName } from "@/shared/cats/catName"

// *********************************************************************************************************************
// Types ***************************************************************************************************************
// *********************************************************************************************************************

// The size of a jointed cat, in cubes.
export type Build = {
	gap: number // How far the chest and the hips are from the middle.
	height: number
	length: number
	width: number

	neck: readonly [x: number, y: number, z: number] // Where the neck starts, from the middle of the body.
	shin: number
	tail: { joints: number, length: number, plume: number, radius: number }
	thigh: number
}

export type Coat = {
	base: string
	cream: string
	dark: string
	light: string

	chin: string
	ear: string
	eye: string
	nose: string
	toes: string
}

export type CatLook = {
	build: Build
	coat: Coat
	name: CatName
	yaw: number // How far the cat turns to the side when it sits.
}

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

// Colors that only one of my cats has, and the things around them.
export const extraColors = {
	bell: "#f4b92f",
	bellHole: "#6b4a10",

	bow: "#3f86f0",
	bowEdge: "#2456ad",
	bowKnot: "#1b3f82",
	bowStrap: "#2f6fd6",

	flower: "#ff9cc8",
	flowerInside: "#f06ba6",
	flowerMiddle: "#ffd75e",
	flowerStrap: "#d94f8c",

	glint: "#ffffff",
	patch: "#d07f3a",
	pouch: "#ad9b80",
	pouchLight: "#c4b296",
	pupil: "#15110f",
	whisker: "#b3a899",

	mothBody: "#4a382c",
	mothDark: "#6b4a30",
	mothLight: "#e2c496",
	mothWing: "#c49a63",

	chip: "#1a1614",
	chipMark: "#fbf1e6",
	chipPin: "#d5d0c6",
	treadmill: "#7ebdeb",

	heart: "#ff7f9f",
	sleep: "#5f97c9"
} as const

// My cats, in the order of the buttons.
export const catLooks: readonly CatLook[] = [
	{
		build: {
			gap: 5,
			height: 7,
			length: 7.5,
			neck: [0, 7, 11],
			shin: 6,
			tail: { joints: 7, length: 3, plume: 1.3, radius: 2.3 },
			thigh: 5,
			width: 7
		},
		coat: {
			base: "#7f6a4c",
			chin: "#efe3d0",
			cream: "#d9b077",
			dark: "#2c251d",
			ear: "#c9a493",
			eye: "#c5cf5e",
			light: "#a08760",
			nose: "#b0604f",
			toes: "#7f6a4c"
		},
		name: CatName.kaneki,
		yaw: 0.38
	},
	{
		build: {
			gap: 5,
			height: 7.8,
			length: 8,
			neck: [0, 7, 11],
			shin: 5,
			tail: { joints: 7, length: 2.8, plume: 0, radius: 1.9 },
			thigh: 4,
			width: 9
		},
		coat: {
			base: "#76695a",
			chin: "#cfc0a8",
			cream: "#a8967c",
			dark: "#26211d",
			ear: "#a88475",
			eye: "#d2cb5c",
			light: "#93846f",
			nose: "#5e3f36",
			toes: "#93846f"
		},
		name: CatName.lady,
		yaw: 0
	},
	{
		build: {
			gap: 3.6,
			height: 5.6,
			length: 6,
			neck: [0, 5.5, 8],
			shin: 4,
			tail: { joints: 6, length: 2.6, plume: 0, radius: 1.8 },
			thigh: 3,
			width: 7.2
		},
		coat: {
			base: "#7a6047",
			chin: "#fbf3e6",
			cream: "#d07f3a",
			dark: "#2d231b",
			ear: "#d99c8c",
			eye: "#e8bd45",
			light: "#9a7a55",
			nose: "#bf6a55",
			toes: "#fbf3e6"
		},
		name: CatName.muffin,
		yaw: -0.38
	}
]
