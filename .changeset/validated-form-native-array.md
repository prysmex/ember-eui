---
"@ember-eui/validated-form": patch
---

ValidatedForm keeps its children in a native array instead of `A()` from `@ember/array`, which Ember 8 removes.
