// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************
import { i2cController } from "@/content/projects/i2cController"
import { noiseReduction } from "@/content/projects/noiseReduction"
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

/** Everything on the resume page except my contact details, which are in site.ts. The PDF is a print of that page. */
export const resume = {
	education: [
		{
			aside: "August 2026",
			detail: degree.issuer,
			link: { href: degree.href, label: "Verify degree" },
			name: "B.S. in Computer Engineering, minor in History"
		},
		{
			detail: certificate.issuer,
			link: { href: certificate.href, label: "Verify certificate" },
			name: certificate.name
		},
		{
			detail: "Computer Organization, Digital Logic Design, Circuit Analysis, Electronics, Embedded Systems, "
				+ "Operating Systems, System-on-Chip, Digital Signal Processing",
			name: "Coursework"
		}
	],
	headline: "Computer Engineer: FPGA, SoC, embedded systems and hardware validation",
	projects: [
		{
			aside: "SystemVerilog, Xilinx FPGA, Vivado",
			bullets: [
				"Built a 32-bit processor with five pipeline stages, 32 registers and 128 KiB of dual-port memory.",
				"Implemented forwarding, load-use stalls and branch flushes, so overlapping instructions still give "
					+ "the right results.",
				"Debugged it on the FPGA with Vivado ILA by tracing the program counter, datapath and control "
					+ "signals."
			],
			// Programs that read resumes only find RISC-V without the invisible character that keeps it on one line
			name: riscvProcessor.name.replace("\u2060", "")
		},
		{
			aside: "SystemVerilog, Zynq, AXI4-Lite, Linux, C",
			bullets: [
				"Designed it as an AXI4-Lite peripheral, with memory-mapped registers and 15-byte send and receive "
					+ "FIFOs.",
				"Wrote the state machine for start and stop, addressing, reads, writes, acknowledgments and "
					+ "multi-byte transfers.",
				"Fixed a one-clock delay in the FIFO readback, then confirmed from Linux that all 15 test bytes "
					+ "came back in order."
			],
			name: i2cController.name
		},
		{
			aside: "C, ARM assembly, TM4C123GH6PM (Cortex-M4F)",
			bullets: [
				"Implemented task creation, context switching and preemptive scheduling with eight priority levels.",
				"Added semaphores, mutexes, a memory allocator, and memory protection (MPU) that isolates each "
					+ "task’s stack.",
				"Built a UART command line for inspecting and controlling tasks, with diagnostics for four kinds of "
					+ "processor faults."
			],
			name: operatingSystem.name
		},
		{
			aside: "MicroPython, Python, IEEE 802.15.4, KiCad",
			bullets: [
				"Led hardware and firmware for a wireless system with many devices, alongside frontend and backend "
					+ "teams.",
				"Implemented TDMA scheduling with a coordinator, assigned time slots and requests for missing "
					+ "messages.",
				"Tested stability, range and interference, contributed to the PCB layout, and documented the results."
			],
			name: `${seniorDesign.name}, technical lead`
		},
		{
			aside: "C, STM32, I2C, UART",
			bullets: [
				"Wrote bare-metal C that drives the dispenser motor, checks a beam sensor, and reverses and retries "
					+ "when food jams."
			],
			name: petFeeder.name
		},
		{
			aside: "MATLAB",
			bullets: [
				"Designed a 19th-order low-pass Butterworth filter for 44.1 kHz audio and compared the spectrum "
					+ "before and after."
			],
			name: noiseReduction.name
		}
	],
	skills: [
		{
			label: "Digital design",
			value: "SystemVerilog, Verilog, RTL, FPGA, SoC, RISC-V, state machines, pipelining, FIFOs, memory-mapped I/O"
		},
		{
			label: "Embedded",
			value: "C, C++, Python, MicroPython, Java, MATLAB, ARM assembly, Cortex-M, RTOS, STM32, TM4C123"
		},
		{ label: "Interfaces", value: "AXI4-Lite, I2C, UART, GPIO, interrupts, timers, IEEE 802.15.4, TDMA" },
		{
			label: "Test",
			value: "Oscilloscope, logic analyzer, multimeter, ILA, soldering, breadboarding, PCB layout fundamentals, "
				+ "reliability testing"
		},
		{ label: "Tools", value: "Vivado, Quartus, KiCad, LTspice, Linux, Git, VS Code, STM32CubeMX, GCC, Keil" }
	],
	work: [
		{ aside: "May to August 2022", name: "Costco Wholesale, Stocker" },
		{ aside: "December 2020 to May 2022", name: "UPS, Package Handler" }
	]
} as const
