---
title: Numbers, currency, percent, duration
order: 32
---

<EuiSpacer/>
<EuiPageHeader @pageTitle="Sheet: numbers, currency, percent and duration"/>
<EuiSpacer @size="l" />

<EuiText>

Four types that store a number: `number`, `currency` (shown with its
code and locale), `percent` (a fraction, `0.25` is 25%) and `duration`
(seconds, shown as `1:30`). They are right-aligned, sum in a summary and
continue their series in a fill.

`precision` is the number of decimals a `number`, `currency` or `percent`
shows. It never rounds the stored value: the editor opens with every
decimal, and a copy has them all. A `number` without it shows all its
decimals.

## Related

- [All field types](/docs/sheet/docs/sheet/field-types)
- [Field rules](/docs/sheet/docs/sheet/validation/field-rules): `min` and `max`
- [Summary footer](/docs/sheet/docs/sheet/selection/summary)
- [API reference](/docs/sheet/docs/sheet/more/api-reference)

</EuiText>
