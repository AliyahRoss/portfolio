// *********************************************************************************************************************
// Enums ***************************************************************************************************************
// *********************************************************************************************************************

// What a project can be about. The projects page has a filter for each one, in this order.
export enum Area {
	fpga = "FPGA",
	testing = "Testing",
	embedded = "Embedded",
	software = "Software"
}

// The drawing that goes with a project.
export enum DiagramKind {
	logicGates = "logicGates",
	noiseFilter = "noiseFilter",
	oscilloscope = "oscilloscope",
	petFeeder = "petFeeder",
	pipeline = "pipeline",
	radioSchedule = "radioSchedule",
	taskTimeline = "taskTimeline"
}

// The color of a large block.
export enum PanelColor {
	cerulean = "cerulean",
	espresso = "espresso",
	navy = "navy",
	night = "night",
	wine = "wine"
}

// The parts of the processor that can be explored.
export enum PipelinePart {
	decode = "Decode",
	execute = "Execute",
	fetch = "Fetch",
	forwarding = "Forwarding",
	memory = "Memory",
	overview = "Overview",
	writeBack = "Write back"
}
