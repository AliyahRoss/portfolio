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
	color: "wine",
	details: {
		photos: [],
		pipelineNotes: {
			"Decode": catText(2),
			"Execute": catText(3),
			"Fetch": catText(1),
			"Forwarding": catText(3),
			"Memory": catText(1),
			"Overview": catText(2),
			"Write back": catText(2)
		},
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
