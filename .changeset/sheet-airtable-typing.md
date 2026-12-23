---
'@ember-eui/sheet': minor
---

Typing, pasting and filling closer to Airtable:

- The editor of a `percent` or a `currency` opens with every decimal of the value. It opened with the rounded text of the cell, and an edit saved it.
- `number` fields take `precision` (also in the field editor), and neither a cell nor a summary shows binary noise such as `0.30000000000000004`.
- After typing over a cell, the arrow keys save and move. F2 or a click in the text gives them back to the text.
- Cells copied in the app paste with their values: files into any `attachment` field, linked records and users into the same field without `@onResolve`. Field types have `pasteValue` for a paste into another field.
- Dates are read with a two-digit year and with a month's name, in English or Spanish.
- **Changed:** the fill handle repeats a single date or date and time. It counted on by a day; select two dates to continue a series.
- Field types can give the text their editor opens with (`editText`).
