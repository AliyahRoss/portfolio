// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { catText } from "@/content/placeholder"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
export const riscvProcessor: Project = {
	areas: ["FPGA"],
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
			{ label: "Tools", value: "Vivado, ILA" },
			{ label: "Hardware", value: "Xilinx FPGA" },
			{ label: "Memory", value: "128 KiB, dual-port" },
			{ label: "Source code", value: "Private" }
		]
	},
	diagram: "pipeline",
	// The hidden character after the dash keeps RISC-V on one line
	name: "Five-stage RISC-\u2060V processor",
	slug: "risc-v-processor",
	summary: catText(2),
	tools: ["SystemVerilog", "Xilinx FPGA", "Vivado"]
}
