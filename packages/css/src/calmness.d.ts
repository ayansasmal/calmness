// CALMness behaviours — window.Calm (@calmness/css/calmness.js). Source: packages/css/src/calmness.d.ts
// Components are HTML classes + data attributes; this script wires their behaviour.
export type CalmTone = 'info' | 'success' | 'warning' | 'danger';
export type CalmApp = 'calm' | 'fintuition' | 'sous' | 'pip';
/** Background pattern (data-pattern). 'wash' is the soft glow alone. */
export type CalmPattern = 'wash' | 'clouds' | 'money' | 'meadow' | 'contours' | 'waves' | 'ribbon' | 'ridges' | 'seigaiha' | 'startrails' | 'dots';
export type CalmDensity = 'compact' | 'comfortable' | 'kiosk';
export interface ToastAction { label: string; onClick?: (toast: CalmToast) => void | false; variant?: 'ghost' | 'soft' | 'primary' | 'danger'; }
export interface ToastOptions {
  title?: string;
  body?: string;
  /** danger is announced assertively and stays until dismissed. */
  tone?: 'info' | 'success' | 'warning' | 'danger';
  /** Any bundled icon name; defaults to the tone's icon. */
  icon?: string;
  /** ms; 0 stays. Defaults: 4200, 6000 with undo, 8000 with actions, 0 for loading and danger. Pauses on hover, focus or hidden page. */
  duration?: number;
  actions?: ToastAction[];
  /** Adds an "Undo" action. */
  undo?: () => void;
  /** Spinner; waits until updated. */
  loading?: boolean;
  /** A toast with the same id is updated in place. */
  id?: string;
  position?: 'top' | 'center';
  /** Where the screen just opened lives, e.g. ['All', 'Money', 'Recurring'], so it can be found next time without asking. [] hides it. */
  route?: string[];
  onDismiss?: (why: 'closed' | 'timeout' | 'swiped' | 'action' | 'api') => void;
}
export interface CalmToast { el: HTMLElement; dismiss(): void; update(options: ToastOptions | string): CalmToast; pause(): void; resume(): void; }
export interface CalmToastFn {
  (options: ToastOptions | string): CalmToast;
  /** One toast that follows a promise: loading, then success or error. */
  promise<T>(p: Promise<T>, messages: { loading?: string | ToastOptions; success?: string | ToastOptions | ((value: T) => string | ToastOptions); error?: string | ToastOptions | ((err: unknown) => string | ToastOptions) }): CalmToast;
  clear(): void;
}
export type CalmChartType = 'line' | 'area' | 'bar' | 'donut' | 'pie' | 'sparkline' | 'gauge' | 'heatmap' | 'scatter';
/** 'currency' (AUD), 'percent', 'unit:°' (any suffix after "unit:"), 'number', or your own function. */
export type CalmChartFormat = 'number' | 'currency' | 'percent' | `unit:${string}` | ((value: number, compact?: boolean) => string);
/** A palette slot, a semantic tone, or any CSS colour. */
export type CalmChartColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'chart-6' | 'chart-7' | 'accent' | 'gain' | 'loss' | 'warning' | 'danger' | 'success' | 'muted' | (string & {});
export interface CalmChartPoint { x: number; y: number; label?: string; }
/** One bar with its own mark. The colour and hatch are never the only signal: the words are read out and shown in the tooltip. */
export interface CalmChartMark {
  value: number | null;
  /** Colours this bar only, e.g. 'warning' for over average. Give it a note that says why. */
  tone?: CalmChartColor;
  /** What the mark means, e.g. 'over average'. */
  note?: string;
  /** Not over yet (this week, this month): diagonal hatch, read as "not finished" unless note says otherwise. */
  partial?: boolean;
}
export interface CalmChartSeries {
  name?: string;
  /** Plain numbers; in bar charts any value can carry a mark. */
  values?: (number | null | CalmChartMark)[];
  /** Scatter only. */
  points?: CalmChartPoint[];
  color?: CalmChartColor;
  /** 'line' inside a bar chart draws a combo line over the bars. */
  type?: 'line' | 'bar';
  dashed?: boolean;
  /** Index from which the line is drawn dashed as a forecast. */
  forecastFrom?: number;
  /** Fill under this line (defaults to the chart type). */
  area?: boolean;
  /** Overrides the chart's format for this series in tooltips. */
  format?: CalmChartFormat;
  icon?: string;
}
export interface CalmChartData {
  /** Categories or ISO dates: '2026-12-19', '2026-12', '2026-12-19T08:00'. */
  labels?: (string | number)[];
  series?: CalmChartSeries[];
  /** Shorthand for one series (donut, pie, sparkline, heatmap). */
  values?: (number | null)[];
}
export interface CalmChartOptions {
  format?: CalmChartFormat;
  /**
   * Pixels. Leave it out (or 'auto') to use --calm-chart-height from CSS when set, as board tiles do.
   * 'fill' takes the height of the box it is in, and shows less when that is small: the legend goes first, then rows of a ranking ("+3 more").
   */
  height?: number | 'auto' | 'fill';
  /** Horizontal bars with height 'fill': which rows to keep when they don't all fit. Default 'first'. */
  keep?: 'first' | 'last';
  /** Accessible name of the chart (also read by Calm.voice). Defaults to title, then "<type> chart". */
  label?: string;
  title?: string;
  legend?: boolean;
  legendPosition?: 'top' | 'bottom';
  animate?: boolean;
  stacked?: boolean;
  horizontal?: boolean;
  /** The number that matters, big, above the chart. true: the latest value of the first series, with its forecast; or your own words. */
  headline?: boolean | { value: string; note?: string };
  /** Heatmap: a line under it saying which day is busiest and the highest value. On by itself on phones; or your own words. */
  summary?: boolean | string;
  /**
   * Print the values, so nothing needs a tap: on bars, at the end of each line or area, and as bigger cells with a summary
   * on a heatmap (the latest weeks that fit). Left out, it is on when the chart is under 600px wide or the
   * screen is touch-only (and the chart is at least 120px tall). true or false decides it.
   */
  values?: boolean;
  /** Bar charts: keep the y axis even when every value is printed. */
  yAxis?: boolean;
  curve?: 'smooth' | 'linear' | 'step';
  points?: boolean;
  zero?: boolean;
  axis?: boolean;
  yMin?: number;
  yMax?: number;
  /** Reference lines at a value: across the chart, or down every row when horizontal. The label is optional. */
  lines?: { value: number; label?: string; tone?: CalmChartColor }[];
  /** Shaded ranges. */
  bands?: { from?: number; to?: number; tone?: CalmChartColor }[];
  /** Vertical markers at an index or label. */
  marks?: { at: number | string; label?: string; tone?: CalmChartColor }[];
  xFormat?: (label: string | number) => string;
  /** Donut / pie / gauge. Set center false to leave the hole empty. */
  center?: boolean;
  centerLabel?: string;
  centerValue?: string;
  size?: number;
  thickness?: number;
  colors?: CalmChartColor[];
  legendValues?: boolean;
  /** Gauge. */
  value?: number;
  min?: number;
  /** Gauge / heatmap scale top; for push(), the number of points to keep. */
  max?: number;
  tone?: CalmChartColor;
  /** Bars. */
  barSize?: number;
  barMax?: number;
  multicolor?: boolean;
  /** Heatmap. */
  color?: CalmChartColor;
  cell?: number;
  gap?: number;
  valueLabel?: string;
  /** Sparkline: set false for a line with no fill. */
  area?: boolean;
  /** Sparkline: set false to hide the dot on the latest value. */
  dot?: boolean;
  /** Scatter. */
  xLabel?: string;
  xMin?: number;
  xFormatNumber?: CalmChartFormat;
  yLabel?: string;
  radius?: number;
}
export interface CalmChart {
  /** Morph to new data and/or options. Pass null to keep the data. */
  update(data?: CalmChartData | null, options?: CalmChartOptions): CalmChart;
  /** Append one point (one value per series); keep the last `max` points. */
  push(label: string | number, values: number | CalmChartMark | (number | null | CalmChartMark)[], max?: number): CalmChart;
  destroy(): void;
}
/** Chart events: calm:select ({index, label, values}) on click/Enter, calm:toggle ({index, name, visible}) on legend keys. */

/** Result of Calm.voice.run. pressed/focused: done · ask: several matched, numbers shown · none: not a control (use your intent layer). */
export interface CalmVoiceResult {
  status: 'pressed' | 'focused' | 'ask' | 'none' | 'back' | 'cancelled' | 'no-engine' | 'error';
  text: string;
  target?: { el: Element; name: string; score: number };
  matches: { el: Element; name: string; score?: number; onScreen?: boolean }[];
}
/** A speech engine: send partial text while the person speaks, final text at the end. */
export interface CalmVoiceEngine {
  start(handlers: { partial(text: string): void; final(text: string): void; error(err: unknown): void }): void;
  stop(): void;
}
export interface CalmVoice {
  /** Press, focus or ask about the control whose accessible name matches what was said or typed. */
  run(text: string, options?: { root?: ParentNode; threshold?: number }): CalmVoiceResult;
  /** Ranked matches without acting. */
  match(text: string, root?: ParentNode): { el: Element; name: string; score: number; onScreen: boolean }[];
  /** Every speakable control right now (open dialogs and sheets only, when one is open). */
  commands(root?: ParentNode): { el: Element; name: string; say: string[]; onScreen: boolean }[];
  /** Accessible name and visible text of a control. */
  nameOf(el: Element): string;
  visibleText(el: Element): string;
  /** Number every control on screen ("show numbers"), or clear the numbers. */
  showNumbers(): CalmVoiceResult;
  clearNumbers(): void;
  /** Polite screen-reader announcement through one aria-live region. */
  announce(message: string): void;
  /** Live accessibility audit: controls with no name, or a name that doesn't contain the visible label. */
  audit(root?: ParentNode): { el: Element; problem: 'no name' | 'label not in name'; name: string; label: string }[];
  setEngine(engine: CalmVoiceEngine | null): void;
  /** True when a speech engine is set. Search fields fall back to typing when it isn't. */
  available(): boolean;
  /** Send the words straight to these handlers (no command is run). Returns a stop function, or null with no engine. */
  capture(handlers: { partial?(text: string): void; final?(text: string): void; error?(err: unknown): void }): (() => void) | null;
  /** Start the engine. Partial text arrives as calm:transcript events; the final text runs as a command unless run: false. */
  listen(options?: { run?: boolean; root?: ParentNode }): boolean;
  stop(): void;
  engines: { /** Browser speech (may send audio to Apple or Google). null if unsupported. */ webSpeech(lang?: string): CalmVoiceEngine | null };
}
/** Voice events: calm:voice (CalmVoiceResult) after every run; calm:transcript ({text, final}) while listening; calm:back before going back (cancelable). */

/** Smart dropdown on a <select data-calm-combo> ("create" to allow adding). The <select> stays the source of truth. */
export interface CalmCombo {
  value: string;
  open(): void;
  close(): void;
  /** Re-read the <select>'s options after you change them. */
  refresh(): void;
  /** Add an option and return its value. */
  add(label: string, value?: string): string;
}
/** detail of calm:create, fired (cancelable) on the <select> when someone picks "Add …". */
export interface CalmComboCreateDetail {
  label: string;
  /** Suggested value (a slug of the label). */
  value: string;
  /** Save it first: resolve with the stored value, or { value, label, group }. Reject to show "Couldn't add". */
  waitUntil(p: Promise<string | { value: string; label?: string; group?: string }>): void;
}
/** One part of a meter. color: a palette slot ('chart-3'), a tone or any CSS colour; by default chart-1…6 in order, and chart-7 for a piece named "Other". */
export interface CalmMeterPiece {
  name: string; value: number; color?: CalmChartColor;
  /** Sent back in calm:select; defaults to name. */
  id?: string;
  /** This piece's own budget. Its legend row then says "$40 left", "$18 over" or "All used", and an over piece is ringed in a red halo in the bar. */
  limit?: number;
}
export interface CalmMeterOptions {
  pieces: CalmMeterPiece[];
  /** The whole. Larger than the pieces' sum: the rest is drawn empty and listed as `rest`. Smaller: the bar is full and the legend says "Over by". Defaults to the sum. */
  total?: number;
  /** How values are written in the legend and the spoken label. Default 'number'. */
  format?: CalmChartFormat;
  /** Start of the spoken label, e.g. 'Spent against budget'. Every piece and its amount follow it. */
  label?: string;
  /** Show the legend under the bar (default true). */
  legend?: boolean;
  /** Name of the empty remainder in the legend (default 'Left'); false leaves it out of the legend. */
  rest?: string | false;
  /** Pieces and legend rows are pressable and fire calm:select ({ id, name, value, index }). Default false. */
  select?: boolean;
  /** While amounts are hidden (Calm.privacy), draw equal pieces so proportions are hidden too. */
  hideShares?: boolean;
}
export interface CalmMeter {
  el: HTMLElement;
  /** Redraw with changed options; with the same pieces, widths slide instead of regrowing. */
  update(options: Partial<CalmMeterOptions>): CalmMeter;
  destroy(): void;
}
/** One suggestion for a .calm-suggest. `feature` groups suggestions that open the same place. */
export interface CalmSuggestion { id: string; text: string; feature?: string; icon?: string; }
/** A suggestion to rank. relevance is 0..1 (how much it matters right now; default 0.5). */
export interface CalmSuggestCandidate extends CalmSuggestion { relevance?: number; }
/** What the app remembers between visits (CALMness stores nothing). `last` is ms since 1970 or an ISO date. */
export interface CalmSuggestHistory { opened?: Record<string, number>; dismissed?: Record<string, { count: number; last: number | string }>; }
export interface CalmSuggestRankOptions { max?: number; now?: number; coolDays?: number; giveUp?: number; weight?: number; }
export interface CalmSuggest {
  /** Fill a .calm-suggest with these suggestions (replaces what is there). Each gets a "Not now" button unless the host has data-no-dismiss. */
  render(host: Element | string, list: CalmSuggestion[]): void;
  /**
   * Order candidates by weight × relevance + (1 − weight) × novelty, novelty being 1 / (1 + times its feature was opened).
   * A dismissal hides a candidate for coolDays (30); giveUp (3) dismissals hide it for good. One per feature; max (3) returned.
   */
  rank<T extends CalmSuggestCandidate>(candidates: T[], history?: CalmSuggestHistory, options?: CalmSuggestRankOptions): (T & { score: number })[];
  /** A new history with this feature opened once more. */
  opened(history: CalmSuggestHistory | undefined, feature: string): CalmSuggestHistory;
  /** A new history with this suggestion dismissed once more. */
  dismissed(history: CalmSuggestHistory | undefined, id: string, now?: number): CalmSuggestHistory;
}
/** Pins: pages kept at the top of an All menu with data-pins. Nothing is stored: save `pins` from calm:pin and give it back with set(). */
export interface CalmPins {
  /** Pinned ids, in the person's order. */
  get(): string[];
  /** What the app remembered. Fires nothing. */
  set(ids: string[]): void;
  has(id: string): boolean;
  /** Pin or unpin; returns true when it is now pinned. Fires calm:pin on document. */
  toggle(id: string, label?: string): boolean;
  /** Show "You open X often. Pin" in the menu, or null for none. "Not now" fires calm:dismiss ({ id: 'pin:<id>', feature }). */
  offer(id: string | null): void;
  /** The page opened most (at least min times, default 5) that is not pinned and whose offer was never dismissed; null if none. */
  often(history?: CalmSuggestHistory, options?: { min?: number }): string | null;
  /** Wire a .calm-pin page button by hand (needed inside [data-calm-managed]). home: true or false when the page can also be on Home; null when it can't. */
  button(el: Element | string, options?: CalmPinOptions): CalmPinButton | null;
}
export interface CalmPinOptions { id?: string; label?: string; home?: boolean | null; toast?: boolean; }
export interface CalmPinButton { el: HTMLElement; update(options: CalmPinOptions): CalmPinButton; destroy(): void; }
export interface CalmPinEvents {
  /** A person pinned, unpinned or moved something: save `pins`. `moved` is true when only the order changed. */
  'calm:pin': CustomEvent<{ id: string; label: string; pinned: boolean; pins: string[]; moved?: true }>;
  /** "On Home" was turned on or off from a page's pin. */
  'calm:pinhome': CustomEvent<{ id: string; label: string; on: boolean }>;
}
/** One card's place on a board with data-sizes. The order of the list is the order of the cards. */
export interface CalmBoardCard { id: string; /** Columns, 1 to 3. */ w: number; /** Rows, 1 to 3. */ h: number; /** The chosen chart, when the card has data-kinds. */ kind?: string; }
export interface CalmBoardOptions {
  /** What the app saved from calm:layout. Cards it doesn't name go last; names with no card on the page are kept for later. */
  layout?: CalmBoardCard[];
  /** What Reset goes back to. Default: the cards as they were in the page. */
  defaults?: CalmBoardCard[];
  /** false leaves out the one-line hint, once the person has arranged cards before. */
  hint?: boolean;
}
export interface CalmBoard {
  el: HTMLElement;
  /** Start or end arranging; leave `on` out to only ask. */
  arrange(on?: boolean): boolean;
  layout(): CalmBoardCard[];
  /** Apply a saved layout. Fires nothing. */
  set(layout: CalmBoardCard[]): void;
  /** Back to the original layout, with Undo. Fires calm:layout. */
  reset(): boolean;
  destroy(): void;
}
export interface CalmBoardEvents {
  /** A person moved, sized or changed a card, reset the board, or pressed Undo: save `layout`. */
  'calm:layout': CustomEvent<{ layout: CalmBoardCard[]; id: string | null; change: 'move' | 'size' | 'kind' | 'reset' | 'undo' }>;
  'calm:arrange': CustomEvent<{ on: boolean }>;
  /** On a card, when its size or chart is set or changes: draw what suits it. Bubbles. */
  'calm:card': CustomEvent<CalmBoardCard>;
}
export interface CalmSideEvents {
  /** A person folded or opened the sidebar (a menu with data-fold): save it, and give it back as data-fold="folded" or "open". */
  'calm:fold': CustomEvent<{ folded: boolean }>;
}
/** How a press, tap or lock was made. 'lock' is Keep listening. */
export type CalmTalkBy = 'touch' | 'mouse' | 'space' | 'key' | 'click' | 'swipe' | 'lock' | 'again';
export type CalmTalkState = 'idle' | 'holding' | 'armed' | 'cancelling' | 'starting' | 'listening' | 'off';
/** Why listening is off: the person, 2 minutes without a command, page hidden, connection lost, could not start. */
export type CalmTalkReason = 'person' | 'quiet' | 'hidden' | 'lost' | 'failed';
/** Every word the talk button shows or reads out; pass the ones to change (another language, "Off after 5 quiet minutes"). */
export interface CalmTalkWords {
  ask: string; askHint: string; askHintTop: string;
  holding: string; holdingUp: string; holdingDown: string; keepKey: string; cancelKey: string;
  armed: string; armedUp: string; armedDown: string;
  cancel: string; cancelling: string; cancellingHint: string;
  starting: string; startingHint: string;
  listening: string; listeningHint: string; stop: string; keep: string; still: string;
  person: string; quiet: string; hidden: string; lost: string; failed: string;
  again: string; retry: string;
}
export interface CalmTalkOptions {
  /** Offer always listening (default true). false hides Keep listening, the rail and the hint; tap and hold still work. */
  lock?: boolean;
  /** Hold Space anywhere on the page to talk, except where Space already does something (default true). */
  keys?: boolean;
  /** Pressed during a hold, turns listening on (default 'l'); '' for none. */
  lockKey?: string;
  /** Longest hold in ms (default 30000; 0 for none). At the limit the command is sent. It never starts listening. */
  maxHold?: number;
  /** The button's name (default 'Ask'). */
  label?: string;
  words?: Partial<CalmTalkWords>;
}
/** What is on show: detail of calm:talkstate, enough to draw the button yourself. */
export interface CalmTalkView {
  state: CalmTalkState;
  /** Icon in the button, and its visible name. */
  icon: string; name: string;
  /** The message, empty when there is none; action is the label of its button. */
  title: string; hint: string; action: string; noteIcon: string;
  /** Key and what it does, while a hold can be steered by keyboard. */
  keys: [string, string][] | null;
  reason?: CalmTalkReason;
}
export interface CalmTalk {
  el: HTMLElement;
  readonly state: CalmTalkState;
  /** The microphone hears now: Starting becomes Listening. Does nothing if the person has already turned it off. */
  listening(): void;
  /** Show a recognised command for 1.5 seconds. */
  recognised(text: string): void;
  /** Turn listening off, or say why it could not start. Fires calm:listenstop if it was on. action: false leaves out "Try again". */
  stop(reason?: CalmTalkReason, info?: { title?: string; action?: string | false }): void;
  /** Turn listening on. Call it synchronously inside a click, so iPhones allow audio. */
  lock(): void;
  /** Make a button "Keep listening" (Stop listening while on; hidden when not offered). Returns a function that undoes it. */
  keep(el: Element | string): (() => void) | null;
  /** Drop a hold in progress (calm:talkcancel, 'interrupted'). */
  cancel(): void;
  /** Show any state without firing talk or listen events (previews, tests). */
  show(state: CalmTalkState, info?: { reason?: CalmTalkReason; heard?: string; title?: string; action?: string | false }): void;
  update(options: CalmTalkOptions): CalmTalk;
  /** Remove listeners and anything it drew. First ends what is running: calm:talkcancel ('interrupted') or calm:listenstop ('removed'). */
  destroy(): void;
}
/** Talk button events. All bubble. calm:listenstart fires synchronously inside the person's pointerup, click or keydown: start audio there. */
export interface CalmTalkEvents {
  /** A press began: start recording now, so the first word isn't lost. */
  'calm:talkstart': CustomEvent<{ by: CalmTalkBy }>;
  /** Send what was said. */
  'calm:talkend': CustomEvent<{ by: CalmTalkBy; reason: 'release' | 'limit'; ms: number }>;
  /** Drop what was said. 'tap' is followed by calm:tap (not for a short press of Space), 'lock' by calm:listenstart. */
  'calm:talkcancel': CustomEvent<{ by: CalmTalkBy; reason: 'tap' | 'away' | 'escape' | 'lock' | 'interrupted'; ms: number }>;
  /** Open typing. */
  'calm:tap': CustomEvent<{ by: CalmTalkBy }>;
  'calm:listenstart': CustomEvent<{ by: CalmTalkBy }>;
  /** Stop audio. 'removed' means destroy() was called while it was on. */
  'calm:listenstop': CustomEvent<{ reason: CalmTalkReason | 'removed' }>;
  'calm:talkstate': CustomEvent<CalmTalkView>;
}
/** Fires calm:submit ({values, form}) when everything is valid and calm:dirty ({dirty}) as it changes. */
export interface CalmForm {
  /** Show errors from a server, by field name: { email: 'That address is already used.' } */
  errors(byName: Record<string, string>): void;
  /** Call after saving: what is there now is no longer a change. */
  saved(): void;
  /** Is anything different from when it was last saved? */
  dirty(): boolean;
}
export interface CalmApi {
  /** Wire every CALMness component under root (idempotent). Runs automatically on load and for added nodes. */
  init(root?: ParentNode): void;
  /** Inline Lucide SVG string for a bundled icon name. */
  icon(name: string, className?: string): string;
  /** Names of bundled icons. */
  icons: string[];
  toast: CalmToastFn;
  /** Run a DOM update inside a View Transition (skipped under reduced motion). */
  transition(update: () => void): Promise<void>;
  setTheme(mode: 'light' | 'dark' | 'auto'): void;
  setApp(app: CalmApp): void;
  setDensity(density: CalmDensity): void;
  /** Re-tint the CALMness default (no data-app, or data-app="calm"). Ignored inside an app. null removes it. */
  setAccent(accent: 'purple' | 'orange' | null, el?: Element): void;
  /** Background pattern for the page, or for `el`. Works in every app, in its accent. null or 'none' removes it. Not remembered: save the choice yourself. */
  setPattern(pattern: CalmPattern | 'none' | null, el?: Element): void;
  /** Slow drift of the pattern: on by default, false stops it. Reduce Motion always stops it. Not remembered: save the choice yourself. */
  setPatternMotion(on: boolean, el?: Element): void;
  /** How fast the pattern drifts: 1 is normal, 2 twice as fast, 0.5 half (0.1 to 10). Not remembered. */
  setPatternSpeed(speed: number, el?: Element): void;
  /** A form that says what needs fixing. Every form.calm-form gets one by itself; this returns it. */
  form(el: HTMLFormElement | string): CalmForm | null;
  /** Every pattern with its label, for a settings screen. */
  patterns: { name: CalmPattern; label: string }[];
  /** Draw (or update) a chart in an element. Declarative: <div data-calm-chart="line"><script type="application/json">{…}</script></div>. */
  /** The chart class behind Calm.chart, for direct use. */
  Chart: new (el: Element, config: { type: CalmChartType; data?: CalmChartData; options?: CalmChartOptions }) => CalmChart;
  chart(el: Element | string, config: { type: CalmChartType; data?: CalmChartData; options?: CalmChartOptions }): CalmChart;
  /** Say-what-you-see voice commands built on accessible names. */
  voice: CalmVoice;
  /** Number formatting used by charts. */
  format(value: number, format?: CalmChartFormat, compact?: boolean): string;
  /**
   * Hide or show money on screen; call with no argument to read it. Turn it on for a page with <html data-calm-privacy>
   * (hidden until turned off; data-calm-privacy="shown" starts shown) or by placing a .calm-privacy button.
   * While hidden, every text node with a money amount ("$1,500", "−$45.00", "US$1,000", "$1.5K") becomes "$•••" and
   * every coin quantity ("0.0111 BTC") becomes "••• BTC", including text added later; anything marked data-calm-sensitive
   * is masked too (dots, blurred chart numbers, disc inputs). Remembered on this device; the page stays blank until masking starts.
   * Sets data-calm-private on <html> and fires calm:private ({private}).
   */
  privacy(on?: boolean): boolean;
  /** The smart dropdown controller for a <select data-calm-combo> (wires it up if needed). */
  combo(el: Element | string): CalmCombo | null;
  /**
   * A stacked bar showing how a total splits into parts (like a storage bar), with a legend of values. Calling it again
   * on the same element updates it. Hand-written markup works too: .calm-meter with .calm-meter__piece (--_v share, --_c colour).
   */
  meter(el: Element | string, options: CalmMeterOptions): CalmMeter | null;
  /**
   * A talk button: hold to talk, or lock listening on. On an empty .calm-talk it draws everything; if the element already holds a
   * .calm-talk__button it adds behaviour only. Works inside [data-calm-managed]. Calling it again returns the same controller.
   * It never touches the microphone: listen for CalmTalkEvents and answer with listening(), recognised() and stop().
   */
  talk(el: Element | string, options?: CalmTalkOptions): CalmTalk | null;
  /** Suggestions under an ask or search field: show them, and rank them by relevance and novelty. */
  suggest: CalmSuggest;
  /** Pages pinned to the top of All. */
  pins: CalmPins;
  /** Cards people can move and size (.calm-board with data-sizes). Works inside [data-calm-managed]. Calling it again returns the same controller. */
  board(el: Element | string, options?: CalmBoardOptions): CalmBoard | null;
  /** Fold or open a sidebar (a docked .calm-menu with data-fold); leave `folded` out to only ask. Returns whether it is folded. Fires nothing. */
  fold(menu: Element | string, folded?: boolean): boolean;
  /** Clear the "not opened yet" dot (data-calm-new="id") wherever it shows, as if it were opened; fires calm:seen. */
  seen(id: string): void;
  /** Register an init function (runs on every Calm.init and on new nodes). */
  use(init: (root: ParentNode) => void): void;
  /** True if the element is inside [data-calm-managed]. */
  managed(el: Element): boolean;
  /** Live prefers-reduced-motion query; check .matches before animating. */
  reduced: MediaQueryList;
  version: string;
}
/** Events: calm:pick ({value, label, created}) and calm:create (CalmComboCreateDetail) on a smart dropdown's <select>; calm:ask ({text}) on an All menu when nothing matched and the person chose Ask instead; calm:search ({text, final, voice}) on a standalone .calm-search; calm:seen ({id, label}) when something marked data-calm-new is opened; calm:suggest ({id, text, feature}) and calm:dismiss ({id, feature}) on a .calm-suggest; calm:dock ({docked}) on a menu with data-dock-at; calm:select ({id, name, value, index}) on a meter piece or legend row with data-id; calm:private ({private}) on <html> when privacy changes, calm:change ({value}|{checked}|{on}|{index}|{tab}), calm:select ({value}), calm:sort ({column, direction}). */
declare global { interface Window { Calm: CalmApi } interface HTMLElementEventMap extends CalmTalkEvents, CalmPinEvents, CalmSideEvents, CalmBoardEvents {} interface DocumentEventMap extends CalmTalkEvents, CalmPinEvents, CalmSideEvents, CalmBoardEvents {} }
