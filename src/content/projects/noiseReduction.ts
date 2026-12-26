// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Area, DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const noiseReduction: Project = {
	name: "Audio noise reduction",
	slug: "audio-noise-reduction",

	areas: [Area.software],
	color: PanelColor.wine,
	diagram: DiagramKind.noiseFilter,

	details: {
		photos: [],
		sections: [
			{
				text: "This is a low-pass filter: it lets the low sounds through and holds back the high ones, "
					+ "where the noise is. I designed it in MATLAB for audio at 44.1 kHz. Everything up to 2 kHz "
					+ "stays, and by 2.5 kHz the sound is turned down by about 31 decibels.",
				title: "What I built"
			},
			{
				text: "The gap between what stays and what goes is only 500 Hz wide. A gentle filter would let "
					+ "noise through or eat into the sound I wanted to keep. It took a 19th-order Butterworth "
					+ "filter to make the cut steep enough.",
				title: "The hard part"
			},
			{
				text: "I plotted how the filter treats every frequency, then compared the recording’s spectrum "
					+ "before and after. The design loses 1 decibel at the edge of what it keeps. After that I "
					+ "exported the result, because the last test for audio is to listen to it.",
				title: "How I tested it"
			},
			{
				text: "Stephen Butterworth, a British engineer, described this filter in 1930. He wanted one that "
					+ "treats everything it keeps as evenly as possible, and nearly a hundred years later it’s "
					+ "still a standard choice.",
				title: "The history"
			}
		],
		specs: [
			{ label: "Tool", value: "MATLAB" },
			{ label: "Filter", value: "Low-pass Butterworth, 19th order" },
			{ label: "Audio", value: "44.1 kHz" },
			{ label: "Keeps", value: "Up to 2 kHz" },
			{ label: "Removes", value: "From 2.5 kHz, by 30.96 dB" }
		]
	},
	summary: "A filter that takes high-pitched noise out of a recording and leaves the low sounds alone. I "
		+ "designed it in MATLAB and compared the sound before and after.",
	tools: ["MATLAB"]
}
