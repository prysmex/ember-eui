---
title: Paste rules and new records
order: 61
---

<EuiSpacer/>
<EuiPageHeader @pageTitle="Sheet: paste rules and new records"/>
<EuiSpacer @size="l" />

<EuiText>

Where a paste lands, how it repeats over a larger selection, what
happens to texts that match no option, and the records it adds past the
end.

## Paste

A paste starts at the top left cell of the selection. Columns past the
last field are dropped, read-only cells are skipped, and rows past the
end become inserts. When the selection is larger than the copied block
and its height and width are whole multiples of the block's, the block
is repeated over the whole selection, as in Excel: one copied cell
fills every selected cell. Otherwise the block is pasted once.

What was copied in a sheet of the same page keeps its values, not only
its text. Pasted into the same field, a linked record or a user is the
same one, with no `@onResolve` and no doubt between two of one name; files
paste into any `attachment` field, up to its `maxFiles` (the same `{ id, url }` objects: copy
the file on your server if two records must not share it). Anything else
is read from the text, and so is a value the target's rules refuse. A type
of your own whose values can go into another of its fields returns what
that field takes from `pasteValue(value, field)`.

## Related

- [Ranges, copy and paste](/docs/sheet/docs/sheet/selection)
- [Validation while pasting and importing](/docs/sheet/docs/sheet/validation/paste-and-import)
- [Add, delete, duplicate](/docs/sheet/docs/sheet/rows): `@newRecordValues`
- [API reference](/docs/sheet/docs/sheet/more/api-reference)

</EuiText>
