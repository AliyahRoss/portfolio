// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { Area, DiagramKind, PanelColor, PipelinePart } from "@/shared/projects/projectKinds"
import type { Project } from "./projectType"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************

export const riscvProcessor: Project = {
	name: "Five-stage RISC-\u2060V processor", // The hidden character after the dash keeps RISC-V on one line.
	slug: "risc-v-processor",

	areas: [Area.fpga],
	color: PanelColor.wine,
	diagram: DiagramKind.pipeline,

	details: {
		photos: [],
		pipelineNotes: {
			[PipelinePart.decode]: "This stage works out what the instruction is asking for. It also reads the values it "
				+ "needs from the 32 registers.",
			[PipelinePart.execute]: "The arithmetic unit does the actual work here: adding, comparing, shifting. For a "
				+ "load or a store, it works out the memory address instead. The blue wires bring in results that "
				+ "are too new to be in the registers yet.",
			[PipelinePart.fetch]: "The program counter says which instruction is next, and this stage reads it from memory.",
			[PipelinePart.forwarding]: "An instruction often needs the result of the one right before it, which isn’t "
				+ "saved yet. These wires hand it over early, so the processor doesn’t have to wait. The one "
				+ "exception is a value that is still being loaded from memory, which costs one short stall.",
			[PipelinePart.memory]: "Loads and stores reach the data memory here, and everything else just passes through.",
			[PipelinePart.overview]: "Every instruction moves through five stages, from left to right. The tall bars hold "
				+ "each one’s work until the next clock tick. Pick a stage to see what it does.",
			[PipelinePart.writeBack]: "The result goes back into the registers, where later instructions can find it. "
				+ "That’s the end of the line."
		},
		sections: [
			{
				text: "This is a 32-bit RISC-\u2060V processor with five stages: fetch, decode, execute, "
					+ "memory and write back. I brought together the stages, 32 registers, the arithmetic unit, "
					+ "and the logic for branches and jumps. It has 128 KiB of memory, and it talks to the outside "
					+ "world through memory addresses too. Because the stages overlap, up to five instructions are "
					+ "in progress at any moment.",
				title: "What I built"
			},
			{
				text: "Overlapping instructions get in each other’s way. One may need a result that the one "
					+ "before it hasn’t saved yet, or a branch may mean that the next few should never have "
					+ "started. I added forwarding to pass results along early, a short stall for when a value is "
					+ "still on its way from memory, and a flush that throws out the wrong instructions.",
				title: "The hard part"
			},
			{
				text: "I ran it on a real FPGA with Vivado’s logic analyzer built into the design. That let "
					+ "me watch the program counter, the data and the control signals from inside the running "
					+ "chip. When something went wrong, I could go to the exact clock cycle where it started.",
				title: "How I tested it"
			},
			{
				text: "The idea of simpler, faster instructions took off at Berkeley and Stanford in the "
					+ "early 1980s. RISC-\u2060V came out of Berkeley in 2010, and since it’s an open standard, "
					+ "anyone can build a processor for it, including me.",
				title: "The history"
			}
		],
		specs: [
			{ label: "Language", value: "SystemVerilog" },
			{ label: "Tools", value: "Vivado, ILA" },
			{ label: "Hardware", value: "Xilinx FPGA" },
			{ label: "Memory", value: "128 KiB, dual-port" },
			{ label: "Source code", value: "Private" }
		]
	},
	summary: "A 32-bit processor that works on five instructions at once, like an assembly line. I built it "
		+ "in SystemVerilog and ran it on an FPGA.",
	tools: ["SystemVerilog", "Xilinx FPGA", "Vivado"]
}
