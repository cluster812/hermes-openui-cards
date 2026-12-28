---
name: openui-cards
description: Show charts, forms, tables and cards in desktop chat.
version: 0.3.0
author: Ashish
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [openui, openui-lang, generative-ui, cards, charts, forms, tables, dashboard, desktop, ui]
    category: creative
    related_skills: []
---

# OpenUI Cards Skill

Draw interactive UI inside a Hermes desktop reply by writing OpenUI Lang in a
fenced code block whose language is `openui`.

## When to Use

- Comparing options, showing metrics or trends, listing choices, laying out steps.
- Collecting several answers at once: a form beats a list of questions.
- Not for a one-line answer, and not outside the desktop app: other clients show
  the raw code, so use ordinary Markdown there.

## Prerequisites

- A Hermes desktop conversation. The plugin that ships this skill draws the cards.

## How to Run

Put the fence directly in the reply. Normal prose can go before and after it.

```openui
root = Stack([title, chart, next])
title = TextContent("Q4 revenue", "large-heavy")
chart = BarChart(["Oct", "Nov", "Dec"], [s1, s2], "grouped")
s1 = Series("Product A", [120, 150, 180])
s2 = Series("Product B", [90, 110, 140])
next = FollowUpBlock([f1, f2])
f1 = FollowUpItem("Why did Product A grow faster?")
f2 = FollowUpItem("Show this as a table")
```

## Quick Reference

Read `references/components.md` with
`skill_view(name="openui-cards:openui-cards", file_path="references/components.md")` before
using a component whose arguments are not shown on this page. Do not guess them.

- One statement per line: `name = Expression`. The first line is `root = Stack([...])`.
- Arguments are positional. `Stack([a], "row", "l")` works; `gap: "l"` does not.
  Pass `null` to skip an optional argument in the middle.
- Every name must be defined, and reachable from `root`, or it does not appear.
  A name may be used before the line that defines it.
- Expressions: `a.b`, `a[0]`, `cond ? x : y`, `== != > < >= <= + - * / % && || !`.
- `rows.name` on a list gives the list of names, ready for a `Col` or chart.
- List helpers: `@Count @First @Last @Sum @Avg @Min @Max @Filter @Sort @Round @Abs
  @Floor @Ceil @Each`.

| Need | Components |
|---|---|
| Text | `TextContent`, `MarkDownRenderer`, `InlineHeader`, `Callout`, `CodeBlock` |
| Data | `Table`, `EntityList`, `SnippetCardBlock` (metrics), `Tag` |
| Charts | `BarChart`, `LineChart`, `AreaChart`, `PieChart`, `RadarChart`, `ScatterChart` |
| Choices | `ListBlock`, `CompositeCardBlock`, `VisualCardBlock`, `FollowUpBlock` |
| Structure | `Stack`, `Card`, `Tabs`, `Accordion`, `SectionBlock`, `Carousel`, `Modal`, `Steps` |
| Input | `Form` with `FormControl` around `Input`, `Select`, `DatePicker`, `Slider`, `RadioGroup`, `CheckBoxGroup`, `Chips`, `OptionCards` |

What a click does:

- `Button("Label")` sends its label as the user's message.
- `Button("Label", @ToAssistant("Message", {id: 42}))` sends the message, followed
  by the extra data. The user sees both in the chat.
- `Button("Label", @OpenUrl("https://..."))` opens the page. Only
  `http`, `https` and `mailto` addresses open.
- A button in a form sends its message followed by one `- field: value` line per
  filled field.
- Saving an `EditableTable` sends the whole table the same way.
- In a form, a primary button checks the fields first; a secondary one does not.
- A `ListItem` is clickable only with an action, its fifth argument.
- Several steps run in order: `Action([@Set($open, false), @ToAssistant("Saved")])`.

Cards can also react without sending anything. A `$name` holds a value that inputs,
`Modal` and `@Set` / `@Reset` change, and everything using it updates:

```openui
root = Stack([search, table, details, more])
$q = ""
$open = false
search = Input("q", "Search people", "text", null, $q)
people = [{name: "Ada", role: "Design"}, {name: "Bob", role: "Sales"}]
found = @Filter(people, "name", "contains", $q)
table = Table([Col("Name", found.name), Col("Role", found.role)])
details = Button("About this list", @Set($open, true), "secondary")
more = Modal("About", $open, [TextContent("Everyone on the team.")])
```

`$name` values are not sent with a click. To include one, pass it as extra data:
`@ToAssistant("Search again", {query: $q})`.

## Procedure

1. Get the real data first. Never invent figures, prices or image URLs.
2. Pick the few components that fit, and check their arguments in the reference.
3. Write `root` first, then the components, then the data, so it draws top-down.
4. For a form, give `Form` its buttons as the second argument and one
   `FormControl` per field:

```openui
root = Stack([title, form])
title = TextContent("Plan the trip", "large-heavy")
form = Form("trip", btns, [f1, f2, f3])
f1 = FormControl("Where to?", Input("destination", "City", "text", { required: true }))
f2 = FormControl("When?", DatePicker("dates", "range"))
f3 = FormControl("Pace", RadioGroup("pace", [r1, r2], "easy"))
r1 = RadioItem("Easy", "A few stops a day", "easy")
r2 = RadioItem("Packed", "See everything", "packed")
btns = Buttons([Button("Plan it", @ToAssistant("Plan my trip"), "primary")])
```

5. When a click comes back as a message, act on it as a normal request.

## Pitfalls

- `Query`, `Mutation` and `@Run` do not work here: fetch data with tools, then
  write the values into the card.
- Never ask for passwords, card numbers or API keys in a form: the values are
  sent as an ordinary chat message.
- Image arguments differ: `Image(alt, src)`, but `ImageBlock(src, alt)`,
  `ImageText(src, alt, ...)` and `ImageTextLarge(src, alt, ...)`.
- `Tag(text, icon, size, variant)`: pass `null` for the icon to reach the variant.
- Charts take plain numbers, not objects. Scale large values and put the unit in the
  axis label.
- Never put a `Form` inside a `Form`. Give each form one primary button.
- `Card` has no source list here: put source links in the text.
- Card blocks need at least two items, all with the same structure. A block's action is
  shared by its cards, and the clicked card's details are added; for a link per card use
  the button in a `CompositeCardItem` footer.
- `BoldText`, `IconText`, `ImageText` and the metric indicators only go inside
  card items, not directly in a `Stack`.
- Give `Icon` a category as its second argument, for a fallback icon.
- Use `EditableTable` only when the user asked to edit; otherwise use `Table`.
- Do not start a button message with `/`: it waits in the message box unsent.

## Verification

- `root = Stack(...)` is the first line, every name is defined and used, and all
  quotes and brackets close.
- If the user sees code instead of a card, the program did not parse: fix the
  syntax and send the whole fence again.
