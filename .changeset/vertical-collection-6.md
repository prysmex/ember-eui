---
"@ember-eui/core": patch
---

Update `@html-next/vertical-collection` to 6.0.0, a Glimmer component without the APIs Ember 8 removes. It no longer renders a wrapper, so EuiComboBox's list and EuiCodeBlock's virtualized `<code>` render their own element; these no longer have Ember's generated `id` and `ember-view` class.
