# CNAPP Dashboard

A dashboard page built from a JSON file, where widgets can be added, removed and searched.
Built for the AccuKnox Front-End Trainee assignment.

**Live site:** https://praveenkumarpranjal.github.io/accuknox-cnapp-dashboard/

![The dashboard, laid out like the reference image in the assignment](docs/dashboard.png)

![The Add Widget panel](docs/add-widget.png)

## Run it locally

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/praveenkumarpranjal/accuknox-cnapp-dashboard.git
cd accuknox-cnapp-dashboard
npm install
npm run dev
```

Then open http://localhost:5173.

Other commands:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the 18 tests once |
| `npm run build` | Type-checks and builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Runs the linter |

## How it meets the assignment

| Requirement | Where it is |
| --- | --- |
| 1. A JSON that builds the dashboard, with categories that each hold several widgets | [`src/data/dashboard.json`](src/data/dashboard.json). The page renders whatever is in this file. |
| 2. Add and remove widgets in a category | **+ Add Widget** in each category, and the cross on each widget |
| 3. Random text in a widget | Widgets without a chart show their text, for example **Open Tickets** |
| 4. **+ Add Widget** takes a widget name and text and adds it to that category | The form at the bottom of the Add Widget panel. The panel opens on the tab of the category you clicked. |
| 5. Remove with the cross icon, or by unchecking the widget in the category list | Both work. A removed widget stays in the panel, unchecked, so it can be added back. |
| 6. Search in a list of all the widgets | The search box in the top bar filters the dashboard. The search box in the panel searches every category's list. |
| A page similar to the reference image | Same top bar, header controls, categories, charts and Add Widget panel as the image |
| React or Angular | React 19 with TypeScript, built with Vite |
| A store to add and remove widgets locally | [Zustand](https://github.com/pmndrs/zustand), in [`src/store/dashboardStore.ts`](src/store/dashboardStore.ts). The layout is saved in the browser's `localStorage`, so it survives a reload. |

## Using it

- **Add a widget:** click **+ Add Widget** in a category, type a name and some text, and press **Confirm**.
- **Remove a widget:** click the cross on its card. Or open the panel, uncheck it and press **Confirm**.
- **Bring a widget back:** open the panel, check it and press **Confirm**.
- **Search:** type in the top bar to filter the dashboard, or in the panel to search all widgets.
- **Refresh:** the refresh button redraws the widgets and replays their charts.
- **Start again:** the three-dot menu has **Reset dashboard**, which restores the widgets from the JSON file.

Nothing in the panel changes the dashboard until you press **Confirm**. **Cancel**, the close button, the Escape key and a click outside the panel all discard the changes.

## The JSON format

```json
{
  "title": "CNAPP Dashboard",
  "categories": [
    {
      "id": "cspm",
      "name": "CSPM Executive Dashboard",
      "shortName": "CSPM",
      "widgets": [
        {
          "id": "cloud-accounts",
          "name": "Cloud Accounts",
          "text": "Cloud accounts linked to the platform, split by connection status.",
          "chart": {
            "type": "donut",
            "totalLabel": "Total",
            "segments": [
              { "label": "Connected", "value": 2, "color": "#5578ff" },
              { "label": "Not Connected", "value": 2, "color": "#e1ebff" }
            ]
          }
        }
      ]
    }
  ]
}
```

- `shortName` is the label of the category's tab in the Add Widget panel.
- `chart` is optional. Its `type` is `donut`, `bar` or `empty`. A widget without a chart shows its `text`.
- To add a category or a widget, add it to the file. No component needs to change.

## Project structure

```
src/
  data/dashboard.json        The dashboard definition
  types.ts                   Types for the JSON and the store
  store/dashboardStore.ts    Zustand store: add, remove, apply panel changes, reset
  lib/search.ts              Search and filter helpers
  lib/motion.ts              The easing curve and spring shared by every animation
  components/
    CategorySection.tsx      One category: its widgets and the Add Widget card
    WidgetCard.tsx           One widget card with its cross icon
    Charts.tsx               Donut chart, stacked bar and the empty state, drawn with SVG and CSS
    Icons.tsx                The icons used in the app
    AddWidgetDrawer.tsx      The Add Widget panel
  App.tsx                    Top bar, page header and the list of categories
  App.test.tsx               Tests that click through the page like a user
  store/dashboardStore.test.ts   Tests for the store and the search helpers
```

## Notes

- The numbers in the charts are sample data taken from the assignment's reference image.
- The time range selector is part of the reference layout. It does not change the data, because the data is static.
- The panel can be used with the keyboard: focus moves into it when it opens, Tab stays inside it, and Escape closes it.
- The layout goes from three columns to two and then one on smaller screens.
- Animation is done with [Motion](https://motion.dev): widgets slide when one is added or removed, charts draw in, and the panel slides. It is switched off for people who ask their system for reduced motion.
- Icons come from [Phosphor](https://phosphoricons.com).
- The bell and the user icon in the top bar are there to match the reference image. They are not buttons.
