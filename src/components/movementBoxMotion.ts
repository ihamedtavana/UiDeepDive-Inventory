type Property = '--movement-x' | '--movement-y' | '--movement-turn' | 'opacity'
type Track = [property: Property, values: number[], offsets: number[], easing: string[]]

// Figma Movement Box tracks, in order of the carton layers and parcels in each variant.
export const movementBoxMotion: Record<'inbound' | 'outbound' | 'transfer', Track[][]> = {
  inbound: [
    [
      ["--movement-y", [0, 0, 1.2, 0, 0, 1.2, 0, 0, 1.2, 0, 0, 1.2, 0, 0, 1.2, 0, 0], [0, 0.25, 0.275, 0.315, 0.32, 0.345, 0.385, 0.39, 0.415, 0.455, 0.46, 0.485, 0.525, 0.53, 0.555, 0.595, 1], ["cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "linear"]],
    ],
    [
      ["--movement-turn", [-0.139626, -0.139626, 0, 0], [0, 0.11, 0.32, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [-78, -78, 0, 0], [0, 0.11, 0.32, 1], ["linear", "cubic-bezier(0.55, 0, 0.9, 0.55)", "linear"]],
      ["opacity", [0, 0, 1, 1], [0, 0.11, 0.17, 1], ["linear", "ease-out", "linear"]],
    ],
    [
      ["--movement-turn", [-0.20944, -0.20944, 0, 0], [0, 0.25, 0.46, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [-78, -78, 0, 0], [0, 0.25, 0.46, 1], ["linear", "cubic-bezier(0.55, 0, 0.9, 0.55)", "linear"]],
      ["opacity", [0, 0, 1, 1], [0, 0.25, 0.31, 1], ["linear", "ease-out", "linear"]],
    ],
    [
      ["--movement-turn", [0.174533, 0.174533, 0, 0], [0, 0.04, 0.25, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [-78, -78, 0, 0], [0, 0.04, 0.25, 1], ["linear", "cubic-bezier(0.55, 0, 0.9, 0.55)", "linear"]],
      ["opacity", [0, 0, 1, 1], [0, 0.04, 0.1, 1], ["linear", "ease-out", "linear"]],
    ],
    [
      ["--movement-turn", [0.15708, 0.15708, 0, 0], [0, 0.32, 0.53, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [-78, -78, 0, 0], [0, 0.32, 0.53, 1], ["linear", "cubic-bezier(0.55, 0, 0.9, 0.55)", "linear"]],
      ["opacity", [0, 0, 1, 1], [0, 0.32, 0.38, 1], ["linear", "ease-out", "linear"]],
    ],
    [
      ["--movement-turn", [0.10472, 0.10472, 0, 0], [0, 0.18, 0.39, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [-78, -78, 0, 0], [0, 0.18, 0.39, 1], ["linear", "cubic-bezier(0.55, 0, 0.9, 0.55)", "linear"]],
      ["opacity", [0, 0, 1, 1], [0, 0.18, 0.24, 1], ["linear", "ease-out", "linear"]],
    ],
  ],
  outbound: [
    [
      ["--movement-y", [0, 0, 1.2, 0, 0, 1.2, 0, 0, 1.2, 0, 0, 1.2, 0, 0, 1.2, 0, 0], [0, 0.05, 0.075, 0.115, 0.12, 0.145, 0.185, 0.19, 0.215, 0.255, 0.26, 0.285, 0.325, 0.33, 0.355, 0.395, 1], ["cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, 0.139626, 0.139626], [0, 0.12, 0.37, 1], ["linear", "ease-out", "linear"]],
      ["--movement-x", [0, 0, -7, -7], [0, 0.12, 0.37, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [0, 0, -76, -76], [0, 0.12, 0.37, 1], ["linear", "ease-out", "linear"]],
      ["opacity", [1, 1, 0, 0], [0, 0.27, 0.37, 1], ["linear", "ease-in", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, 0.20944, 0.20944], [0, 0.26, 0.51, 1], ["linear", "ease-out", "linear"]],
      ["--movement-x", [0, 0, -3, -3], [0, 0.26, 0.51, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [0, 0, -76, -76], [0, 0.26, 0.51, 1], ["linear", "ease-out", "linear"]],
      ["opacity", [1, 1, 0, 0], [0, 0.41, 0.51, 1], ["linear", "ease-in", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, -0.174533, -0.174533], [0, 0.05, 0.3, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [0, 0, -76, -76], [0, 0.05, 0.3, 1], ["linear", "ease-out", "linear"]],
      ["opacity", [1, 1, 0, 0], [0, 0.2, 0.3, 1], ["linear", "ease-in", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, -0.15708, -0.15708], [0, 0.33, 0.58, 1], ["linear", "ease-out", "linear"]],
      ["--movement-x", [0, 0, 4, 4], [0, 0.33, 0.58, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [0, 0, -76, -76], [0, 0.33, 0.58, 1], ["linear", "ease-out", "linear"]],
      ["opacity", [1, 1, 0, 0], [0, 0.48, 0.58, 1], ["linear", "ease-in", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, -0.10472, -0.10472], [0, 0.19, 0.44, 1], ["linear", "ease-out", "linear"]],
      ["--movement-x", [0, 0, 7, 7], [0, 0.19, 0.44, 1], ["linear", "ease-out", "linear"]],
      ["--movement-y", [0, 0, -76, -76], [0, 0.19, 0.44, 1], ["linear", "ease-out", "linear"]],
      ["opacity", [1, 1, 0, 0], [0, 0.34, 0.44, 1], ["linear", "ease-in", "linear"]],
    ],
  ],
  transfer: [
    [
      ["--movement-y", [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], [0, 0.05, 0.075, 0.115, 0.15, 0.175, 0.215, 0.25, 0.275, 0.315, 1], ["cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "linear"]],
    ],
    [
      ["--movement-y", [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], [0, 0.33, 0.355, 0.395, 0.43, 0.455, 0.495, 0.53, 0.555, 0.595, 1], ["cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "cubic-bezier(0.5, 0, 0.5, 1)", "ease-out", "ease-in-out", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, 0.20944, 0, 0], [0, 0.05, 0.19, 0.33, 1], ["linear", "ease-out", "ease-in", "linear"]],
      ["--movement-x", [-200, -200, 0, 0], [0, 0.05, 0.33, 1], ["linear", "ease-in-out", "linear"]],
      ["--movement-y", [0, 0, -88, 0, 0], [0, 0.05, 0.19, 0.33, 1], ["linear", "ease-out", "ease-in", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, 0.20944, 0, 0], [0, 0.15, 0.29, 0.43, 1], ["linear", "ease-out", "ease-in", "linear"]],
      ["--movement-x", [-200, -200, 0, 0], [0, 0.15, 0.43, 1], ["linear", "ease-in-out", "linear"]],
      ["--movement-y", [0, 0, -88, 0, 0], [0, 0.15, 0.29, 0.43, 1], ["linear", "ease-out", "ease-in", "linear"]],
    ],
    [
      ["--movement-turn", [0, 0, 0.20944, 0, 0], [0, 0.25, 0.39, 0.53, 1], ["linear", "ease-out", "ease-in", "linear"]],
      ["--movement-x", [-200, -200, 0, 0], [0, 0.25, 0.53, 1], ["linear", "ease-in-out", "linear"]],
      ["--movement-y", [0, 0, -88, 0, 0], [0, 0.25, 0.39, 0.53, 1], ["linear", "ease-out", "ease-in", "linear"]],
    ],
  ],
}
