---
'@ember-eui/core': minor
---

`EuiDatePicker`: `@onCalendarOpen` and `@onCalendarClose`, as upstream's props of the same names. Each is called once when the calendar's popover opens or closes, however it closes (a pick, Enter, Escape, a press outside, focus leaving). With `@showTimeSelect`, picking a day keeps it open for the time, so `@onCalendarClose` comes after the time. Not called with `@inline` or the OS picker (`@native`), which have no popover. The migration guide maps flatpickr's and pikaday's `@onOpen` and `@onClose` to them.
