// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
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

/** My degree, and where anyone can check that it's real. */
export const degree = {
	href: "https://www.parchment.com/lp/award/77fa6eb2-c1ea-44e9-bc40-f36134fa946d",
	issuer: "University of Texas at Arlington",
	name: "Bachelor of Science in Computer Engineering"
} as const

/** Everything on the resume page except my contact details, which are in site.ts. */
export const resume = {
	education: [
		{
			detail: `${degree.issuer}, August 2026`,
			link: { href: degree.href, label: "Verify on Parchment" },
			name: "B.S. in Computer Engineering, minor in History"
		},
		{
			detail: certificate.issuer,
			link: { href: certificate.href, label: "Verify on Parchment" },
			name: certificate.name
		}
	],
	headline: "Computer engineer: FPGA, SoC, embedded systems and hardware validation",
	projects: [
		{
			bullets: [
				"Built a 32-bit processor in SystemVerilog with five pipeline stages, 32 registers and 128 "
					+ "KiB of dual-port memory.",
				"Implemented forwarding, load-use stalls and branch flushes, so that overlapping "
					+ "instructions still give the right results.",
				"Debugged it on the FPGA with Vivado ILA by tracing the program counter, datapath and "
					+ "control signals."
			],
			project: riscvProcessor
		},
		{
			bullets: [
				"Designed an I2C controller as an AXI4-Lite peripheral, with memory-mapped registers and "
					+ "separate 15-byte send and receive buffers.",
				"Wrote the state machine for start and stop, addressing, reads, writes, acknowledgments and "
					+ "transfers of several bytes.",
				"Found and fixed a one-clock delay in the buffer readback, then confirmed from Linux that "
					+ "all 15 test bytes came back in order."
			],
			project: i2cController
		},
		{
			bullets: [
				"Implemented task creation, context switching and scheduling with eight priority levels on "
					+ "an ARM Cortex-M4F, in C and assembly.",
				"Added semaphores, mutexes, a memory allocator, and memory protection that isolates each "
					+ "task’s stack.",
				"Built a UART command line for inspecting and controlling tasks, with diagnostics for four "
					+ "kinds of processor faults."
			],
			project: operatingSystem
		},
		{
			bullets: [
				"Led the technical work on the hardware and firmware of a wireless system with many devices, "
					+ "alongside frontend and backend teams.",
				"Implemented TDMA scheduling with a coordinator, assigned time slots and requests for "
					+ "missing messages.",
				"Tested stability, range and interference, contributed to the circuit board layout in KiCad, "
					+ "and documented the results."
			],
			project: seniorDesign
		},
		{
			bullets: [
				"Wrote bare-metal C for an STM32 that drives the dispenser motor, checks a beam sensor, and "
					+ "reverses and retries when food jams."
			],
			project: petFeeder
		}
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
