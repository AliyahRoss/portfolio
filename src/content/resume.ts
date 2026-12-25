// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { catText } from "@/content/placeholder"
import { i2cController } from "@/content/projects/i2cController"
import { operatingSystem } from "@/content/projects/operatingSystem"
import { petFeeder } from "@/content/projects/petFeeder"
import { riscvProcessor } from "@/content/projects/riscvProcessor"
import { seniorDesign } from "@/content/projects/seniorDesign"

// *********************************************************************************************************************
// Exports *************************************************************************************************************
// *********************************************************************************************************************
/** My certificate, and where anyone can check that it's real. */
export const certificate = {
	href: "https://www.parchment.com/lp/award/94784c67-977d-4d05-8c48-424cdba6ac1a",
	issuer: "University of Texas at Arlington",
	name: "Undergraduate Certificate in Embedded Systems"
} as const

/** Everything on the résumé page except my contact details, which are in site.ts. */
export const resume = {
	education: [
		{ detail: "University of Texas at Arlington, August 2026", name: "B.S. in Computer Engineering, minor in History" },
		{
			detail: certificate.issuer,
			link: { href: certificate.href, label: "Verify on Parchment" },
			name: certificate.name
		}
	],
	headline: "Computer engineer: FPGA, SoC, embedded systems and hardware validation",
	projects: [
		{ bullets: [catText(1), catText(2), catText(3)], project: riscvProcessor },
		{ bullets: [catText(1), catText(2), catText(3)], project: i2cController },
		{ bullets: [catText(1), catText(2), catText(3)], project: operatingSystem },
		{ bullets: [catText(1), catText(2), catText(3)], project: seniorDesign },
		{ bullets: [catText(2)], project: petFeeder }
	],
	skills: [
		{
			label: "Digital design",
			value: "SystemVerilog, Verilog, RTL, FPGA, SoC, RISC-\u2060V, state machines, pipelining, FIFOs, memory-mapped I/O"
		},
		{
			label: "Embedded and programming",
			value: "C, C++, Python, MicroPython, Java, MATLAB, ARM assembly, Cortex-M, RTOS, bare-metal C, STM32, TM4C123"
		},
		{
			label: "Interfaces and wireless",
			value: "AXI4-Lite, I2C, UART, GPIO, interrupts, timers, IEEE 802.15.4, TDMA"
		},
		{
			label: "Electronics and test",
			value: "Oscilloscope, logic analyzer, multimeter, ILA, soldering, breadboarding, PCB layout fundamentals, "
				+ "reliability testing"
		},
		{ label: "Tools", value: "Vivado, Quartus, KiCad, LTspice, Linux, Git, VS Code, STM32CubeMX, GCC, Keil" }
	],
	work: [
		{ detail: "Stocker, May to August 2022", name: "Costco Wholesale" },
		{ detail: "Package Handler, December 2020 to May 2022", name: "UPS" }
	]
} as const
