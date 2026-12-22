// The ECharts option for a Sankey chart, built from flows as a pure function so the colouring, the
// lighting and the link trim can be tested without a browser. SankeyChart draws it.
import * as echarts from 'echarts';
import type { SankeyNode, SankeyLink } from '../../types/api';
import { answerColours, distColor, stripeStops, type AxisCounts, type ColourSpec } from '../../color/scheme';
import { isOutputNode, isOutputLink, stripOutputPrefix, OUTPUT_NODE_PREFIX } from '../../constants/outputNodes';
import { linkKey, litOpacity, type Lit } from '../../utils/lighting';

// The node and link objects this chart gives ECharts, as they come back in event and tooltip params
export type SankeyItemRef = { name?: string; id?: string; source?: string; target?: string };

// How nodes and links are coloured: by the input spec; the output column by its own spec, or
// without one by matching its categories to the input's colours. Stripes show exact shares.
export interface SankeyColours {
  input: ColourSpec;
  output: ColourSpec | null;
  stripes: boolean;
}

export interface SankeyOptionInput {
  nodes: SankeyNode[];
  links: SankeyLink[];
  colours: SankeyColours;
  nodeWidth: number;
  // The series' margins, in pixels or as a percentage string
  left: number | string;
  right: number | string;
  showLabels: boolean;
  // Nodes to outline, with a count each (nodes holding items raw space groups differently)
  outlined?: Record<string, number>;
  // What a selection lights (utils/lighting): lit nodes and links keep their colours, links by their
  // share of the lit items; the rest fade. Node sizes don't change, so nothing moves.
  lit?: Lit | null;
  // Nodes and links only read items take (utils/lighting ghostFlows), drawn grey and dashed
  ghosts?: Lit | null;
  // The node (its id) or the link ("source>target") the selection is, marked apart from the rest of
  // what the selection lights
  selected?: string;
  // Labels that would overlap are left out (the hover still names the node), the series keeps
  // clear of the chart's top and bottom so a label at the edge isn't cut, and with the chart's
  // `height` given the gap between nodes shrinks until a crowded column fits
  tidy?: boolean;
  height?: number;
  // What a hover says of a node (its id) or a link ("source>target") where the page knows more than
  // the chart: its written name, its size and what it holds, the first line as the heading. The
  // chart adds what only it knows (how much of it is lit, whether it is outlined). Without it, or
  // where it gives nothing, the chart's own lines stand
  describe?: (kind: 'node' | 'link', id: string) => string[] | undefined;
  // The part of the chart the window shows, in the chart's own pixels. Given, the hover box is drawn
  // over the page and kept whole inside that part; without it the box stays inside the chart's
  // frame as before, where a chart wider or shorter than its panel cuts it off
  shown?: () => Box;
}

export interface Box { left: number; top: number; right: number; bottom: number }

const POINTER_GAP = 16; // pixels between the pointer and its hover box
const EDGE_GAP = 4; // pixels kept between the box and the edge of what is shown

// Where a hover box goes: below and to the right of the pointer, on its other side where that would
// pass the edge, and always whole inside what is shown (its top-left corner when it is larger)
export function boxPlace([x, y]: number[], [width, height]: number[], shown: Box): [number, number] {
  const along = (at: number, size: number, low: number, high: number) => {
    const after = at + POINTER_GAP;
    const placed = after + size + EDGE_GAP <= high ? after : at - POINTER_GAP - size;
    return Math.max(low + EDGE_GAP, Math.min(placed, high - EDGE_GAP - size));
  };
  return [along(x, width, shown.left, shown.right), along(y, height, shown.top, shown.bottom)];
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

const GHOST = '#9ca3af';
// The selected node's ring and the selected link's glow: the kit's accent, which no palette colour is
export const SELECTED = '#4338ca';
const EDGE = 10; // pixels kept clear above and below a tidy series
const NODE_GAP = 8; // pixels between a column's nodes
const LABEL_LINE = 13; // pixels: a tidy label's line height

// The gap between nodes that leaves a column of `most` nodes at least three quarters of the chart's
// height for the nodes themselves. With more gaps than height the layout has nothing left to draw
// them with; and one scale serves every column, so what the fullest column loses to gaps, the
// others leave empty
export function nodeGapFor(height: number | undefined, most: number): number {
  if (!height || most < 2) return NODE_GAP;
  return Math.max(1, Math.min(NODE_GAP, Math.floor((height - 2 * EDGE) / (4 * (most - 1)))));
}

// A faded node's and a faded link's opacity while something is lit
export const FADED_NODE = 0.2;
export const FADED_LINK = 0.04;

const countsOf = (item: SankeyNode | SankeyLink): AxisCounts =>
  ({ label: item.label_distribution ?? {}, ...(item.category_distributions ?? {}) });

// A node's colour as the Sankey draws it without stripes (the 3-D view colours points by node with it)
export const nodeFill = (node: SankeyNode, colours: SankeyColours): string => distColor(countsOf(node), colours.input);

// Busier links are wider and more opaque (square-root scale)
function trafficStyle(value: number, maxValue: number): { opacity: number; lineWidth: number } {
  if (maxValue <= 0) return { opacity: 0.3, lineWidth: 1 };
  const share = Math.sqrt(value) / Math.sqrt(maxValue);
  return { opacity: 0.3 + share * 0.6, lineWidth: 1 + share * 5 };
}

// The strongest `n` links leaving each layer, plus every link into the output column and every
// lit link (a selection's path is drawn whole).
export function topLinks(links: SankeyLink[], n: number, lit?: Lit | null): SankeyLink[] {
  const byLayer = new Map<string, SankeyLink[]>();
  const kept: SankeyLink[] = [];
  for (const link of links) {
    if (isOutputLink(link) || lit?.links[linkKey(link.source, link.target)]) { kept.push(link); continue; }
    const layer = /^L(\d+)/.exec(link.source)?.[1] ?? '';
    byLayer.set(layer, [...(byLayer.get(layer) ?? []), link]);
  }
  for (const group of byLayer.values()) {
    kept.push(...[...group].sort((a, b) => b.value - a.value).slice(0, n));
  }
  return kept;
}

// The share of the flow between layers that the kept links carry (the links into the output column
// apart: they are always drawn); null when there is no flow to speak of
export function shareDrawn(links: SankeyLink[], kept: SankeyLink[]): number | null {
  const flow = (list: SankeyLink[]) => list.reduce((sum, link) => sum + (isOutputLink(link) ? 0 : link.value), 0);
  const all = flow(links);
  return all > 0 ? flow(kept) / all : null;
}

export function sankeyOption({ nodes, links, colours, nodeWidth, left, right, showLabels, outlined, lit, ghosts, selected, tidy, height, describe, shown }: SankeyOptionInput): echarts.EChartsOption {
  const { input, output, stripes } = colours;

  // Compute depth offset for proper column placement
  const minLayer = nodes.length > 0 ? Math.min(...nodes.map(n => n.layer)) : 0;

  // Without an output spec, output categories take the input's colours by name (answerColours)
  const answers = answerColours(input, nodes.filter(n => isOutputNode(n.name)).map(n => stripOutputPrefix(n.name)));

  const nodeColor = (node: SankeyNode): string | echarts.graphic.LinearGradient => {
    if (isOutputNode(node.name)) {
      return output
        ? distColor(node.output_distributions ?? {}, output)
        : answers[stripOutputPrefix(node.name)];
    }
    if (!stripes) return distColor(countsOf(node), input);
    // Bands top to bottom, in the axis's order; a gradient with hard stops
    return new echarts.graphic.LinearGradient(0, 0, 0, 1, stripeStops(countsOf(node), input));
  };
  const linkColor = (link: SankeyLink): string =>
    isOutputLink(link) && output
      ? distColor(link.output_distributions ?? {}, output)
      : distColor(countsOf(link), input);

  const lighting = lit && lit.total > 0 ? lit : null;
  const boxStyle = `max-width: 300px;${tidy ? ' white-space: normal;' : ''}`; // a tidy chart's hover wraps inside its box
  // The page's lines for a hover, then the chart's own
  const told = ([heading, ...rest]: string[], own: string[]) => `
    <div style="max-width: 340px; white-space: normal; line-height: 1.4;">
      <strong>${escapeHtml(heading)}</strong>
      ${[...rest.map(escapeHtml), ...own].map(text => `<br/>${text}`).join('')}
    </div>
  `;
  const sankeyNodes = nodes.map(node => ({
    id: node.id,
    name: node.name,
    value: Math.max(1, node.token_count),
    depth: node.layer - minLayer,
    itemStyle: {
      color: nodeColor(node),
      ...(outlined?.[node.id] ? { borderColor: '#111827', borderWidth: 2 } : {}),
      ...(lighting ? { opacity: lighting.nodes[node.id] ? 1 : FADED_NODE } : {}),
      ...(selected === node.id ? { borderColor: SELECTED, borderWidth: 3, shadowColor: SELECTED, shadowBlur: 6, opacity: 1 } : {}),
    },
  }));

  // Ghosts: a node's column from its id (the output column after the last layer)
  const maxLayer = nodes.length > 0 ? Math.max(...nodes.map(n => n.layer)) : 0;
  const outputDepth = nodes.some(n => isOutputNode(n.name)) ? Math.max(...nodes.filter(n => isOutputNode(n.name)).map(n => n.layer)) - minLayer
    : maxLayer - minLayer + 1;
  const ghostNodes = Object.entries(ghosts?.nodes ?? {}).map(([id, count]) => ({
    id, name: id, value: count, ghost: count,
    depth: isOutputNode(id) ? outputDepth : Number(/^L(\d+)/.exec(id)?.[1] ?? minLayer) - minLayer,
    itemStyle: {
      color: '#f3f4f6', borderColor: GHOST, borderType: 'dashed' as const, borderWidth: 1,
      ...(lighting ? { opacity: lighting.nodes[id] ? 1 : FADED_NODE } : {}),
    },
  }));

  const perColumn = new Map<number, number>();
  for (const node of [...sankeyNodes, ...ghostNodes]) perColumn.set(node.depth, (perColumn.get(node.depth) ?? 0) + 1);
  const nodeGap = tidy ? nodeGapFor(height, Math.max(0, ...perColumn.values())) : NODE_GAP;

  const maxLinkValue = Math.max(...links.map(l => l.value));
  const sankeyLinks = links.map(link => {
    const { opacity, lineWidth } = trafficStyle(link.value, maxLinkValue);
    const count = lighting?.links[linkKey(link.source, link.target)];
    return {
      source: link.source,
      target: link.target,
      value: Math.max(0.5, link.value),
      lineStyle: {
        color: linkColor(link), width: lineWidth, curveness: 0.3,
        opacity: lighting ? (count ? litOpacity(count, lighting.total) : FADED_LINK) : opacity,
        ...(selected === linkKey(link.source, link.target) ? { opacity: 1, shadowColor: SELECTED, shadowBlur: 8 } : {}),
      },
    };
  });
  const ghostLinks = Object.entries(ghosts?.links ?? {}).map(([key, value]) => {
    const [source, target] = key.split('>');
    const count = lighting?.links[key];
    return {
      source, target, value, ghost: value,
      lineStyle: {
        color: GHOST, type: 'dashed' as const, width: 1, curveness: 0.3,
        opacity: lighting ? (count ? litOpacity(count, lighting.total) : FADED_LINK) : 0.35,
      },
    };
  });

  return {
    tooltip: {
      trigger: 'item',
      ...(tidy ? { padding: [5, 8], textStyle: { fontSize: 12 } } : {}), // the room's text size, as in its 3-D view
      ...(shown ? {
        appendTo: 'body' as const,
        position: (point: number[], _params: unknown, _dom: unknown, _rect: unknown, size: { contentSize: number[] }) =>
          boxPlace(point, size.contentSize, shown()),
      } : {}),
      formatter: function(params) {
        if (Array.isArray(params)) return '';
        const item = params.data as SankeyItemRef;
        const ghost = (params.data as { ghost?: number }).ghost;
        if (ghost !== undefined) {
          const isNode = params.dataType === 'node';
          const id = isNode ? String(item.name) : linkKey(String(item.source), String(item.target));
          const litCount = lighting?.[isNode ? 'nodes' : 'links'][id];
          return `
            <div style="${boxStyle}">
              <strong>${isNode ? item.name : `${item.source} → ${item.target}`}</strong><br/>
              <hr style="margin: 4px 0;"/>
              Only read items take this: ${ghost} of the ${ghosts?.total ?? 0} read; no lens item does<br/>
              ${litCount ? `Lit: ${litCount} of the ${lighting?.total} lit items<br/>` : ''}
            </div>
          `;
        }
        if (params.dataType === 'node') {
          const node = nodes.find(n => n.name === item.name);
          if (!node) return '';
          const lines = describe?.('node', node.id);
          if (lines?.length) {
            return told(lines, [
              ...(lighting?.nodes[node.id] ? [`Lit: ${lighting.nodes[node.id]} of the ${lighting.total} lit items`] : []),
              ...(outlined?.[node.id] ? [`Outlined: ${outlined[node.id]} of its items are grouped differently in raw space`] : []),
            ]);
          }

          // Output node tooltip
          if (isOutputNode(node.name)) {
            const category = stripOutputPrefix(node.name);
            return `
              <div style="${boxStyle}">
                <strong>${OUTPUT_NODE_PREFIX}${category}</strong><br/>
                <hr style="margin: 4px 0;"/>
                Probes: ${node.token_count}<br/>
                Labels: ${node.label_distribution ? Object.entries(node.label_distribution).map(([k, v]) => `${k}: ${v}`).join(', ') : 'N/A'}
                ${node.category_distributions ? '<br/>Categories: ' + Object.entries(node.category_distributions).map(([axis, dist]) => `${axis}: ${Object.entries(dist).map(([k, v]) => `${k}(${v})`).join(', ')}`).join('; ') : ''}
              </div>
            `;
          }

          return `
            <div style="${boxStyle}">
              <strong>${node.name}</strong><br/>
              <hr style="margin: 4px 0;"/>
              ${/^L\d+C\d+$/.test(node.id) ? 'Cluster' : 'Expert'}: ${node.expert_id}<br/>
              Layer: ${node.layer}<br/>
              Token Count: ${node.token_count}<br/>
              ${lighting?.nodes[node.id] ? `Lit: ${lighting.nodes[node.id]} of the ${lighting.total} lit items<br/>` : ''}
              ${outlined?.[node.id] ? `Outlined: ${outlined[node.id]} of its items are grouped differently in raw space<br/>` : ''}
              Labels: ${node.label_distribution ? Object.entries(node.label_distribution).map(([k, v]) => `${k}: ${v}`).join(', ') : 'N/A'}
            </div>
          `;
        } else if (params.dataType === 'edge') {
          const link = links.find(l => l.source === item.source && l.target === item.target);
          if (!link) return '';
          const key = linkKey(link.source, link.target);
          const lines = describe?.('link', key);
          if (lines?.length) return told(lines, lighting?.links[key] ? [`Lit: ${lighting.links[key]} of the ${lighting.total} lit items`] : []);
          return `
            <div style="${boxStyle}">
              <strong>Route</strong><br/>
              <hr style="margin: 4px 0;"/>
              ${link.source} → ${link.target}<br/>
              Flow: ${link.value} tokens<br/>
              ${lighting?.links[linkKey(link.source, link.target)] ? `Lit: ${lighting.links[linkKey(link.source, link.target)]} of the ${lighting.total} lit items<br/>` : ''}
              Route: ${link.route_signature}
            </div>
          `;
        }
        return '';
      }
    },
    series: [{
      type: 'sankey',
      emphasis: {
        focus: 'adjacency',
        label: {
          fontWeight: 'bold',
          fontSize: 11,
          color: '#1f2937'
        }
      },
      data: [...sankeyNodes, ...ghostNodes],
      links: [...sankeyLinks, ...ghostLinks],
      nodeAlign: 'justify',
      nodeGap,
      nodeWidth,
      layoutIterations: 0,
      left,
      right,
      top: tidy ? EDGE : '2%',
      bottom: tidy ? EDGE : '2%',
      ...(tidy ? { labelLayout: { hideOverlap: true } } : {}),
      label: {
        show: showLabels,
        position: 'right',
        fontSize: 11,
        // a stated line height: left to itself the library measures one from a glyph that not every
        // browser has, and labels it takes for shorter than they are aren't kept apart
        ...(tidy ? { lineHeight: LABEL_LINE } : {}),
        color: '#1f2937',
        // The output column shows its categories without the "Generated:" prefix
        formatter: (params) => stripOutputPrefix(params.name || '')
      }
    }],
    animation: true,
    animationDuration: 1000
  };
}
