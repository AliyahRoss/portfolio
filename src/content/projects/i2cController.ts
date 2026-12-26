// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { catText } from "@/content/placeholder"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
export const i2cController: Project = {
	areas: ["FPGA", "Testing"],
	color: "cerulean",
	details: {
		photos: [],
		sections: [
			{ text: catText(4), title: "What I built" },
			{ text: catText(3), title: "The hard part" },
			{ text: catText(3), title: "How I tested it" },
			{ text: catText(2), title: "The history" }
		],
		specs: [
			{ label: "Language", value: "SystemVerilog" },
			{ label: "Tools", value: "Vivado, ILA, oscilloscope, logic analyzer" },
			{ label: "Hardware", value: "Xilinx Zynq" },
			{ label: "Buffers", value: "15 bytes each way" },
			{ label: "Source code", value: "Private" }
		]
	},
	diagram: "oscilloscope",
	name: "I2C controller",
	slug: "i2c-controller",
	summary: catText(2),
	tools: ["SystemVerilog", "Zynq", "AXI4-Lite", "Linux"]
}
