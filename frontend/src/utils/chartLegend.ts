// A chart's legend under its plot, and a title in two lines. ECharts draws both on the canvas and
// does not move the plot out of their way: a legend that wraps onto more rows than the plot left
// room for lies over the layer names, and a title longer than the chart is wide is cut at both ends.
// So a chart says how many rows its legend may take at its narrowest (the room's charts are drawn
// for windows from 1280 pixels wide) and leaves that room; and a long title puts its condition in a
// second, smaller line. The marks are the small ones the k profile draws (utils/kProfile.ts).

/** A legend's marks: small, so that a row holds more names */
export const LEGEND_MARKS = { itemWidth: 16, itemHeight: 10, itemGap: 8 } as const

const LAYER_NAMES = 28 // the axis's own labels, under the plot and above the legend

/** The room a plot leaves under itself for the layer names and `rows` rows of legend, in pixels */
export const legendRoom = (rows: number): number => LAYER_NAMES + rows * (LEGEND_MARKS.itemHeight + LEGEND_MARKS.itemGap)

/** A legend along the bottom of a chart, drawn with the small marks */
export const legendBelow = <T extends object>(more: T = {} as T) =>
  ({ bottom: 0, ...LEGEND_MARKS, textStyle: { fontSize: 10 }, ...more })

export const TITLE_ROOM = { one: 28, two: 44 } as const // the plot's top, under a title of one line or of two

/** A chart's title, centred: what is drawn and, when given, the condition it is drawn under in a second, smaller line */
export const chartTitle = (text: string, under?: string) => ({
  text, left: 'center' as const, textStyle: { fontSize: 12 },
  ...(under ? { subtext: under, subtextStyle: { fontSize: 10 } } : {}),
})
