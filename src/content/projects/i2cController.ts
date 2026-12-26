// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Area, DiagramKind, PanelColor } from "@/shared/projects/projectKinds"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const i2cController: Project = {
	name: "I2C controller",
	slug: "i2c-controller",

	areas: [Area.fpga, Area.testing],
	color: PanelColor.cerulean,
	diagram: DiagramKind.oscilloscope,

	details: {
		photos: [
			{
				alt: "An oscilloscope with a steady yellow clock signal above a green data signal",
				caption: "The clock and the data on an oscilloscope. The clock runs at 100 kHz.",
				isWide: true,
				ratio: "4 / 3",
				src: "/photos/i2c-oscilloscope.jpg"
			},
			{
				alt: "An oscilloscope screen with a yellow clock signal that starts, runs and stops above a green data signal",
				caption: "A whole message, from start to stop.",
				ratio: "4 / 3",
				src: "/photos/i2c-message.jpg"
			},
			{
				alt: "A close-up of an oscilloscope screen with a yellow data signal above a green clock signal",
				caption: "In the middle of debugging: the address goes out, but no chip answers.",
				ratio: "1175 / 1505",
				src: "/photos/i2c-debugging.jpg"
			},
			{
				alt: "Vivado’s logic analyzer showing the clock, the data and the controller’s steps as colored waveforms",
				caption: "The view from inside the FPGA, with Vivado’s ILA. Below the clock and the data are the bit counter "
					+ "and the state of the controller.",
				isWide: true,
				ratio: "1557 / 755",
				src: "/photos/i2c-logic-analyzer.jpg"
			}
		],
		sections: [
			{
				text: "I2C is a simple way for chips to talk over two wires: one for the clock and one for "
					+ "data. I designed a controller that handles the whole conversation, from the start signal "
					+ "and the address to the reply after every byte. To the processor it looks like a few memory "
					+ "addresses, so a program on Linux can use it by reading and writing them. Two small buffers "
					+ "hold up to 15 bytes in each direction.",
				title: "What I built"
			},
			{
				text: "My favorite bug was exactly one clock cycle long. Bytes coming back out of the buffer "
					+ "were read a moment too early, so the data was off. Once I accounted for that single cycle, "
					+ "all 15 test bytes came back in order.",
				title: "The hard part"
			},
			{
				text: "I tested it from both ends. From Linux, I wrote bytes into the controller and read "
					+ "them back. On the board, I watched the clock and data lines with an oscilloscope and a "
					+ "logic analyzer, and looked inside the FPGA with Vivado’s ILA.",
				title: "How I tested it"
			},
			{
				text: "Philips came up with I2C in 1982 so the chips inside a TV could talk without a mess "
					+ "of wiring. More than forty years later, it’s still one of the first things to look for on a "
					+ "circuit board.",
				title: "The history"
			}
		],
		specs: [
			{ label: "Language", value: "SystemVerilog" },
			{ label: "Tools", value: "Vivado, ILA, oscilloscope, logic analyzer" },
			{ label: "Hardware", value: "Xilinx Zynq" },
			{ label: "Buffers", value: "15 bytes each way" },
			{ label: "Source code", value: "Private" }
		]
	},
	summary: "A piece of hardware that lets a Linux system talk to small chips, like sensors, over just two "
		+ "wires. I designed it, put it on a Zynq board, connected it to an MCP23008, a chip that adds extra pins, "
		+ "and followed the signals with an oscilloscope.",
	tools: ["SystemVerilog", "Zynq", "AXI4-Lite", "Linux"]
}
