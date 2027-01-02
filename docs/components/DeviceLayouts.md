[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# DeviceLayouts
The same design on a phone, an iPad and a desktop. Nothing is redrawn per device: each piece measures the space it's given and rearranges itself.

| | Phone (under 640px) | iPad (640 to 1599px) | Desktop (1600px and up) |
| --- | --- | --- | --- |
| **[Header](Header.md)** | Ask field on its own line under Home and All | One line | One line |
| **[All](AllMenu.md)** | Bubble under the All button | Bubble upright; folded sidebar on its side | Sidebar: app icon, search, pins; folds to icons with names |
| **[Board](Board.md)** | One column | Two or three | Three to six, and the tiles grow |
| **[Bar charts](BarChart.md)** | Values printed | Printed in narrow tiles or on touch | Printed in narrow tiles; the axis and tooltip elsewhere |
| **[Lines](LineChart.md)** | Latest value ends each line | As bars | As bars |
| **[Heatmap](Heatmap.md)** | Latest weeks, bigger cells, a summary line | As bars | Every week |
| **[Pickers](Combobox.md)** | Bottom sheet, voice first | Dropdown | Dropdown, typing |
| **Touch** | 44px areas | 44px areas | Compact controls |

- **Design the phone first.** If the answer isn't readable at 390px without a tap, the chart isn't done.
- **Don't hide content by device.** Reorder it, or show less of it and say so ("Last 12 weeks").
- The [mockups](https://ayansasmal.github.io/calmness/demo/mockups.html) show a full screen on each device, and [Wide screen](https://ayansasmal.github.io/calmness/demo/wide.html) shows an ultrawide monitor.
