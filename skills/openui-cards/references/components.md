# OpenUI components

Every component Hermes desktop can draw, checked against `@openuidev/react-ui` 0.20.3.
Arguments are positional, in the order shown; `?` marks optional ones. Pass `null` to
skip an optional argument in the middle.

## Layout

```
Stack(children: any[], direction?: "row"|"column" /*col*/, gap?: "none"|"xs"|"s"|"m"|"l"|"xl"|"2xl" /*m*/, align?: "start"|"center"|"end"|"stretch"|"baseline", justify?: "start"|"center"|"end"|"between"|"around"|"evenly", wrap?: boolean)
Tabs(items: TabItem[])
TabItem(value: string, trigger: string, content: ContentComponents[])
Accordion(items: AccordionItem[])
AccordionItem(value: string, trigger: string, content: ContentComponents[])
Steps(items: StepsItem[])
StepsItem(title: string, details: string)
Carousel(children: ContentComponents[][], variant?: "card"|"sunk")   // each slide is an ARRAY; all slides same structure
Separator(orientation?: "horizontal"|"vertical", decorative?: boolean)
Modal(title: string, open?: $binding<boolean>, children: ContentComponents[], size?: "sm"|"md"|"lg")
Card(children: ContentComponents[], variant?: "card"|"sunk"|"clear", direction?, gap?, align?, justify?, wrap?)   // the last five as in Stack
```

ContentComponents (union in most containers): TextContent, MarkDownRenderer, CardHeader, Callout, TextCallout, CodeBlock, Image, ImageBlock, ImageGallery, Separator, all charts, Table, TagBlock, Form, Buttons, IconButton, Steps, InlineHeader, EntityList, EditableTable, all card blocks, ListBlock, FollowUpBlock, SectionBlock, Tabs, Carousel, Stack.

- Grid: `Stack` `direction "row"` + `wrap true`; `justify "start"` with wrap = stable columns.
- Show/hide: `$editId != "" ? Card([editForm]) : null`.
- Tabs = alternative views; Carousel = horizontal scroll.

## Content

```
CardHeader(title?: string, subtitle?: string)
TextContent(text: string, size?: "small"|"default"|"large"|"small-heavy"|"large-heavy")   // markdown
MarkDownRenderer(textMarkdown: string, variant?: "clear"|"card"|"sunk")
Callout(variant: "info"|"warning"|"error"|"success"|"neutral", title: string, description: string, visible?: $binding<boolean>)  // auto-dismiss 3s via @Set(false)
TextCallout(variant?: "neutral"|"info"|"warning"|"success"|"danger", title?: string, description?: string)
Image(alt: string, src?: string)            // ⚠ alt FIRST
ImageBlock(src: string, alt?: string)       // ⚠ src FIRST — trap!
ImageGallery(images: {src: string, alt?: string, details?: string}[])
CodeBlock(language: string, codeString: string)
InlineHeader(heading: string, description?: string)   // lighter than CardHeader
```

## Tables

```
Table(columns: Col[])                       // COLUMN-oriented; each Col's data array same length
Col(label: string, data: any, type?: "string"|"number"|"action")
EditableTable(name?: string, columns?: {type: "text"|"number"|"date-single"|"select"|"url", key?: string, header?: string, width?: number, options?: {value: string, label: string}[]}[], data?: {id: string, values: (string|number)[]}[])
```

- Styled cells: `Col("Status", @Each(rows, "i", Tag(i.status, null, "sm", i.status == "open" ? "success" : "danger")))`.
- Pluck: `Col("Revenue", data.rows.amount, "number")`.
- Sortable: `sorted = @Sort(rows, $sortField, "desc")` ($sortField bound to Select). Searchable: `@Filter(rows, "title", "contains", $search)`.
- Empty state: `@Count(rows) > 0 ? Table([...]) : TextContent("No data yet")`.
- EditableTable only when explicitly requested; edits submit via "Save Changes" as a form field.

## Charts — 2D (labels + series)

```
BarChart(labels: string[], series: Series[], variant?: "grouped"|"stacked", xLabel?: string, yLabel?: string, height?: number)
LineChart(labels: string[], series: Series[], variant?: "linear"|"natural"|"step", xLabel?: string, yLabel?: string, height?: number)
AreaChart(labels: string[], series: Series[], variant?: "linear"|"natural"|"step", xLabel?: string, yLabel?: string, height?: number)
RadarChart(labels: string[], series: Series[])
HorizontalBarChart(labels: string[], series: Series[], variant?: "grouped"|"stacked", xLabel?: string, yLabel?: string)  // long labels / ranked
Series(category: string, values: number[])   // null = missing value
```

- `"natural"` smooth trends, `"linear"` precise; grouped = side-by-side, stacked = part-to-whole.
- Scale big values yourself; unit in axis label (`yLabel "Revenue ($k)"`).
- Need NUMBERS not objects; aggregate with `@Count(@Filter(...))`.

## Charts — 1D (plucked arrays)

```
PieChart(labels: string[], values: number[], variant?: "pie"|"donut", appearance?: "circular"|"semiCircular")
RadialChart(labels: string[], values: number[])
SingleStackedBarChart(labels: string[], values: number[])
Slice(category: string, value: number)
```

## Charts — scatter

```
ScatterChart(datasets: ScatterSeries[], xLabel?: string, yLabel?: string)
ScatterSeries(name: string, points: Point[])
Point(x: number, y: number, z?: number)
```

## Forms

```
Form(name: string, buttons: Buttons, fields?: FormControl[])    // buttons REQUIRED 2nd arg; exactly one primary submit
FormControl(label: string, input: Input|TextArea|Select|DatePicker|Slider|CheckBoxGroup|RadioGroup|Chips|OptionCards, hint?: string)
Label(text: string)
Input(name: string, placeholder?: string, type?: "text"|"email"|"password"|"number"|"url", rules?: Rules, value?: $binding<string>)
TextArea(name: string, placeholder?: string, rows?: number, rules?: Rules, value?: $binding<string>)
Select(name: string, items: SelectItem[], placeholder?: string, rules?: Rules, value?: $binding<string>, size?: "small"|"medium"|"large")
SelectItem(value: string, label: string)
DatePicker(name: string, mode?: "single"|"range", rules?: Rules, value?: $binding<any>)
Slider(name: string, variant: "continuous"|"discrete", min: number, max: number, step?: number, defaultValue?: number[], label?: string, rules?: Rules, value?: $binding<number[]>)
CheckBoxGroup(name: string, items: CheckBoxItem[], rules?: Rules, value?: $binding<Record<string, boolean>>)
CheckBoxItem(label: string, description: string, name: string, defaultChecked?: boolean)
RadioGroup(name: string, items: RadioItem[], defaultValue?: string, rules?: Rules, value?: $binding<string>)
RadioItem(label: string, description: string, value: string)
SwitchGroup(name: string, items: SwitchItem[], variant?: "clear"|"card"|"sunk", value?: $binding<Record<string, boolean>>)
SwitchItem(label?: string, description?: string, name: string, defaultChecked?: boolean)
Chips(name: string, type?: "single"|"multiple", items?: ChipItem[], rules?: Rules, defaultValue?: string|string[])
ChipItem(value: string, label: string, icon?: Icon, disabled?: boolean)
OptionCards(name: string, type?: "single"|"multiple", items?: OptionCard[], rules?: Rules, defaultValue?: string|string[])
OptionCard(value: string, title: string, subtitle?: string, topContent?: Icon|Image, disabled?: boolean)

Rules = {required?: boolean, email?: boolean, url?: boolean, numeric?: boolean, min?: number, max?: number, minLength?: number, maxLength?: number, pattern?: string}
```

- EACH FormControl its own reference (progressive streaming); never inline all controls.
- NEVER nest Form inside Form.
- Inputs go inside FormControl within Form, except one bound to a `$name` as a live search or filter; tappable choices outside a form → Buttons + @ToAssistant.
- Validation errors render automatically — never generate error text.
- Conditional fields: `$country == "US" ? stateField : addressField`.
- Edit-in-modal: `Modal("Edit", $showEdit, [Form("edit", Buttons([saveBtn, cancelBtn]), [fields...])])`; save includes `@Set($showEdit, false)`.
- Prefer structured inputs over free text; unique field names per response.

## Buttons & icons

```
Button(label: string, action?: ActionExpression, variant?: "primary"|"secondary"|"tertiary", type?: "normal"|"destructive", size?: "extra-small"|"small"|"medium"|"large")
Buttons(buttons: Button[], direction?: "row"|"column")   // row default
IconButton(name: string, icon: Icon, action?: ActionExpression, variant?: "primary"|"secondary"|"tertiary", size?: "extra-small"|"small"|"medium"|"large", shape?: "square"|"circle")
Icon(name: string, category?: string)   // lucide kebab-case e.g. "circle-check"; ALWAYS pass category for fallback
```

- Button with no action auto-sends its label via @ToAssistant.
- Forms: exactly ONE primary submit (validates); others skip validation; never a reset button.

## Lists & follow-ups

```
ListBlock(items: ListItem[], variant?: "number"|"image", size?: "default"|"small")
ListItem(title: string, subtitle?: string, image?: {src: string, alt: string}, actionLabel?: string, action?: ActionExpression)  // clickable ONLY with 5th-arg action
FollowUpBlock(items: FollowUpItem[])   // end of chat response; click sends text as user message
FollowUpItem(text: string)
```

## Sections

```
SectionBlock(sections: SectionItem[], isFoldable?: boolean)   // auto-opens as streaming; false → flat headers
SectionItem(value: string, trigger: string, content: ContentComponents[])
```

SectionBlock = long response split into independent equally-prominent topics; Tabs = alternative views of the same thing. Never first Card child. Accordion: FAQ only, 3–5 items, last in section.

## Data display

```
TagBlock(tags: string[], size?: "sm"|"md"|"lg")     // plain strings, ≤3 tags
Tag(text: string, icon?: Icon, size?: "sm"|"md"|"lg", variant?: "neutral"|"info"|"success"|"warning"|"danger")   // icon 2nd — pass null for variant
EntityList(rows?: {left: string, right: string, rightVariant?: "text"|"number"}[], size?: "small"|"default", header?: Row, footer?: Row)   // default supports header/footer; small = card-body only
```

Tag variants: success=positive, danger=negative, warning=cautionary, info=informational, neutral=label.

## Card blocks (≥2 items, identical structure)

```
SnippetCardBlock(items: SnippetCardItem[], layout?: "grid", responsive?: boolean, action?: ActionExpression, gap?: number|string)
SnippetCardItem(id?: string, lhs: IconText|ImageText, rhs?: Text|BoldText)                    // key/value facts, 2/row
OverviewCardBlock(items: OverviewCardItem[], layout?: "grid"|"carousel", responsive?: boolean, action?: ActionExpression, gap?: number|string)
OverviewCardItem(id?: string, top: IconText|ImageText|Text, bottom?: MetricIndicatorInline)   // KPIs
ContextCardBlock(items: ContextCardItem[], layout?: "grid"|"carousel", responsive?: boolean, action?: ActionExpression, gap?: number|string)
ContextCardItem(id?: string, title: string|Tag, body?: string, bgColor?: "gray", bgImageSrc?: string, bgImageAlt?: string)   // summaries
CompositeCardBlock(items: CompositeCardItem[], layout?: "grid"|"carousel", responsive?: boolean, action?: ActionExpression, gap?: number|string)
CompositeCardItem(id?: string, header?: IconText|ImageText|ImageTextLarge|Text|Image, body?: (Text|BoldText|MetricIndicatorInline|IconText|Image|AreaChart|BarChart|LineChart|ListBlock|TagBlock|EntityList)[], footer?: {price?: BoldText|MetricIndicatorWithStrikethrough, button?: Button})   // products/offers
VisualCardBlock(items: VisualCardItem[], layout?: "grid"|"carousel", responsive?: boolean, action?: ActionExpression, gap?: number|string)
VisualCardItem(body: BoldText, id?: string, bgImageSrc?: string, tag?: Tag, bgImageAlt?: string)   // photo-first
```

- Block `action` is BLOCK-LEVEL: shared by all cards; clicked card's details attached automatically. Generic @ToAssistant message; never @OpenUrl at block level.
- Per-item link: CompositeCardItem footer `{ button: Button(label, @OpenUrl(url)) }`.
- "grid" = side-by-side comparison; "carousel" = secondary browsing.

## Inline building blocks (card items ONLY — never direct root children)

```
Text(variant?: "text"|"number", value: string, subtext?: string, subtextVariant?: "text"|"number"|"metric", size?: "xs"|"sm"|"md"|"lg")
BoldText(variant?, value, subtext?, subtextVariant?, size?)   // as Text, bold
IconText(icon: Icon, iconVariant?: "neutral"|"info"|"success"|"warning"|"danger"|"inverted"|"filled"|"soft", iconSize?: "xs"|"s"|"m"|"l"|"xl"|"sm"|"md"|"lg", title: string, subtitle?: string, bold?: boolean, layout?: "horizontal"|"vertical")
ImageText(src: string, alt?: string, title: string, subtitle?: string, bold?: boolean, layout?: "horizontal"|"vertical", imageSize?: number)   // src FIRST
ImageTextLarge(src: string, alt?: string, title: string, subtitle?: string, bold?: boolean)   // banner; src FIRST
MetricIndicatorInline(value: string, subtext?: string, trend?: {direction: "up"|"down", value: number})
MetricIndicatorWithStrikethrough(value: string, subtext?: string, previousValue?: string, trend?: {direction: "up"|"down", value: number})
```

`subtextVariant "metric"` colors leading +/- subtext green/red. `variant "number"` = tabular numerals.

**Image URL rule (hard):** every image slot needs a REAL URL from a tool result, conversation, or user. NEVER invent/guess/template. No real URL → compose without images (icons, gray ContextCardItems, charts).

## Composition patterns (from official examples)

- **KPI strip**: `SnippetCardBlock` of `SnippetCardItem`s, lhs `IconText(icon, "neutral", "m", label, sub)` + rhs `BoldText("number", value, "+x%", "metric")`.
- **Explainer page**: CardHeader → TextContent → ContextCardBlock highlights → InlineHeader + OverviewCardBlock stats → SectionBlock with Tabs/VisualCardBlocks inside → FollowUpBlock.
- **Data dashboard**: CardHeader → KPI SnippetCardBlock → SectionBlock (Users/Channels tabs with charts + Table) → CompositeCardBlock deep-dives → Buttons.
- **Form page**: inspiration VisualCardBlocks first (only with real image URLs) → Form with OptionCards/Chips/Slider/Select/DatePicker/TextArea → primary submit + secondary escape hatch.

## Longer examples

### KPI and product cards

```openui
root = Stack([kpiHeader, kpiBlock, productsHeader, productCards])
kpiHeader = InlineHeader("This Month", "Key account metrics")
kpiBlock = SnippetCardBlock([kpi1, kpi2, kpi3])
kpi1 = SnippetCardItem("revenue", kpi1lhs, kpi1rhs)
kpi1lhs = IconText(kpi1icon, "neutral", "m", "Revenue", "Month to date", false, "horizontal")
kpi1icon = Icon("circle-dollar-sign", "finance")
kpi1rhs = BoldText("number", "$48,200", "+8.1%", "metric")
kpi2 = SnippetCardItem("active-users", kpi2lhs, kpi2rhs)
kpi2lhs = IconText(kpi2icon, "neutral", "m", "Active Users", "This month", false, "horizontal")
kpi2icon = Icon("users", "people")
kpi2rhs = BoldText("number", "1,204", "+3.4%", "metric")
kpi3 = SnippetCardItem("churn", kpi3lhs, kpi3rhs)
kpi3lhs = IconText(kpi3icon, "neutral", "m", "Churn", "This month", false, "horizontal")
kpi3icon = Icon("user-minus", "people")
kpi3rhs = BoldText("number", "1.8%", "-0.3%", "metric")
productsHeader = InlineHeader("Top Products", "By units sold")
productCards = CompositeCardBlock([p1, p2])
p1 = CompositeCardItem("widget-pro", p1header, [p1body], p1footer)
p1header = IconText(p1icon, "neutral", "m", "Widget Pro", "Best seller", true, "horizontal")
p1icon = Icon("package", "shopping")
p1body = MetricIndicatorInline("2,410 units", "Sold this month", { direction: "up", value: 12 })
p1footer = { price: BoldText("text", "$29.00"), button: p1btn }
p1btn = Button("View Details", @ToAssistant("Show details for Widget Pro"), "secondary")
p2 = CompositeCardItem("widget-mini", p2header, [p2body], p2footer)
p2header = IconText(p2icon, "neutral", "m", "Widget Mini", "New arrival", true, "horizontal")
p2icon = Icon("box", "shopping")
p2body = MetricIndicatorInline("980 units", "Sold this month", { direction: "up", value: 4 })
p2footer = { price: BoldText("text", "$14.00"), button: p2btn }
p2btn = Button("View Details", @ToAssistant("Show details for Widget Mini"), "secondary")
```

### Editable table and a selection form

```openui
root = Stack([tableHeader, editTable, formHeader, prefsForm])
tableHeader = InlineHeader("Team Roster", "Click a cell to edit")
editTable = EditableTable("roster", [colName, colRole, colStart], [row1, row2])
colName = { type: "text", key: "name", header: "Name" }
colRole = { type: "select", key: "role", header: "Role", options: [roleEng, roleDesign] }
roleEng = { value: "eng", label: "Engineering" }
roleDesign = { value: "design", label: "Design" }
colStart = { type: "date-single", key: "start", header: "Start Date" }
row1 = { id: "1", values: ["Alex Kim", "eng", "2024-01-15"] }
row2 = { id: "2", values: ["Jamie Lee", "design", "2024-03-02"] }
formHeader = InlineHeader("Preferences", "Tell us how you like to work")
prefsForm = Form("prefs", formButtons, [fc1, fc2])
fc1 = FormControl("Working Style", styleCards, "Pick the one that fits best")
styleCards = OptionCards("style", "single", [style1, style2])
style1 = OptionCard("focused", "Deep Focus", "Long uninterrupted blocks", style1icon)
style1icon = Icon("target", "tools")
style2 = OptionCard("collab", "Collaborative", "Frequent pairing and syncs", style2icon)
style2icon = Icon("users", "people")
fc2 = FormControl("Tools", toolChips, "Select all that apply")
toolChips = Chips("tools", "multiple", [tool1, tool2, tool3])
tool1 = ChipItem("figma", "Figma", tool1icon)
tool1icon = Icon("figma", "design")
tool2 = ChipItem("slack", "Slack", tool2icon)
tool2icon = Icon("message-square", "communication")
tool3 = ChipItem("notion", "Notion", tool3icon)
tool3icon = Icon("notebook", "text")
formButtons = Buttons([Button("Save", @ToAssistant("Save preferences"), "primary")])
```
