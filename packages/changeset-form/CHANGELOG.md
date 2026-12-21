# @ember-eui/changeset-form

## 16.6.1

### Patch Changes

- 1e96e7a: Released with `@ember-eui/core` 16.6.1 to keep all packages on the same version; no changes in this package.

## 16.6.0

### Minor Changes

- 42145e1: Released with `@ember-eui/core` 16.6.0 to keep all packages on the same version; no changes in this package.

## 16.5.0

### Minor Changes

- c852384: Released with `@ember-eui/core` 16.5.0 to keep all packages on the same version; no changes in this package.

## 16.4.0

### Minor Changes

- c43f088: Released with `@ember-eui/core` and `@ember-eui/sheet` 16.4.0 to keep all packages on the same version; no changes in this package.

## 16.3.0

### Minor Changes

- ee12323: Released with `@ember-eui/core` and `@ember-eui/sheet` 16.3.0 to keep all packages on the same version; no changes in this package.

## 16.1.4

### Patch Changes

- 3211981: The fields `EuiChangesetForm` yields no longer require the args they pass to their control themselves, so `<form.FieldSwitch @fieldName="x" @label="…" />` type-checks. `FieldSwitch` dropped `@checked`, `FieldRadioGroup` `@idSelected`, `FieldCheckboxGroup` `@idToSelectedMap` and `FieldDualRangeSlider` `@value` from their args, and their `@onChange` is the field's own optional callback instead of also being the control's required one. Glint rejected these fields with "Property 'checked' is missing" and the like, though they worked at runtime. `FieldText`, `FieldTextArea`, `FieldPassword`, `FieldNumber` and `FieldSelect` no longer take `@value`: they read the value from the changeset and ignored it.

## 16.1.3

### Patch Changes

- 998f458: The fields `EuiChangesetForm` yields (`FieldText`, `FieldTextArea`, `FieldCheckbox`, `FieldComboBox`, …) keep their own types: their args, named blocks and element. They were typed `ComponentLike<any>`, so Glint rejected element attributes such as `<form.FieldText @fieldName="x" type="color" class="pl-24" />` and named blocks such as `<:prepend as |classes|>`. Each is now its field component with the args the form passes it (`changeset`, `formId`, `fullWidth`, `hasSubmitted`, `disabled`) made optional (type `EuiChangesetFormFields`). `EuiChangesetFormDefaultTheme` has the precise component types; a `@theme` field is expected to take the same args as the default one it replaces.
- fixes in types

## 16.1.2

### Patch Changes

- types release

## 16.1.1

### Patch Changes

- Fix types in breadcrumbs

## 16.1.0

### Minor Changes

- add jumping to field on first clcik when error

## 16.0.5

### Patch Changes

- 33b4a66: The heavy fields load their control on demand: `FieldComboBox`, `FieldRangeSlider` and `FieldDualRangeSlider` import `EuiComboBox`, `EuiRange` or `EuiDualRange` the first time one renders, and render once it has loaded. Importing `EuiChangesetForm` no longer brings the combo box (ember-power-select, vertical-collection) and the ranges into your bundle: a login form with three text fields loads 619KB of ember-eui in a production Vite/Embroider build instead of 939KB (181KB gzip instead of 258KB). The fields also import each EUI component directly instead of through the `@ember-eui/core/components` index, so a dev server without tree-shaking loads only those. The imports register test waiters, so `settled()` and the test helpers wait for them. `@ember/test-waiters` is now a dependency.
- 3a3c853: The packages declare `"sideEffects": ["*.css", "./tests/**"]` (as `@ember-eui/core` already did), so bundlers may leave out the modules your app imports but does not use. Their modules do nothing when imported beyond registering their templates; a new check over the built packages keeps it that way.
- Performance improvements

## 16.0.4

### Patch Changes

- fixes

## 16.0.3

### Patch Changes

- fixes

## 16.0.2

### Patch Changes

- fix validated form

## 16.0.1

### Patch Changes

- Memory leak fixes from an audit of every component, and ember-source 7.3.1.

  - The `resizeObserver` modifier keeps one observer per element and disconnects it on teardown. It used to add a new observer on every update without disconnecting the old one; EuiToolTip, EuiInputPopover, EuiCodeBlock, the markdown editor and others use it.
  - `EuiPopover` releases its panel (`panelRef(null)`) and its window resize listener when it closes, and stops its reposition loop when destroyed. `EuiOverlayMask` sends `@maskRef(null)` on teardown. `outsideClickDetector` sets up once.
  - Per-instance values no longer become permanent style classes: `EuiAvatar` image URLs and colors, custom colors on `EuiTextColor` / `EuiText` / `EuiMarkdownFormat` / `EuiToken`, and `EuiAspectRatio` ratios are inline styles, as upstream. Keep `@css` values static and put values that change in `style`.
  - Closing the last flyout with Back resets the flyout manager's z-index counter.
  - Teardown cleanup: drag listeners in the color picker saturation, color stops and data grid body; toast list timers; the shared document `copy` listener of data grids and tables; deferred callbacks in EuiToolTip, EuiRange, EuiDualRange, EuiColorPicker, EuiFocusTrap, the search bar filter and the markdown drop zone; changeset-form validation timers.
  - `EuiComboBox` no longer throws an autotracking assertion when removed while its list is open, and the markdown editor no longer throws `reading 'start'` after formatting.
  - The test suite and docs use ember-source 7.3.1, which releases `renderComponent` renderers with their owner.

## 16.0.0

### Major Changes

- Elastic EUI bump

### Minor Changes

- 3e2ae08: `EuiComboBox` now behaves like EUI 123.1.0's by default:

  - Matching ignores case but no longer accents (upstream's matcher); `@isCaseSensitive`, `@matcher` and the new `@optionMatcher` customize it.
  - In multiple selection the selected options are no longer listed, and the list stays open after a choice (`@closeOnSelect` defaults to `true` only for single selection). Single selection keeps its option listed with a check mark.
  - Leaving the combo box with typed text adds it (`@onCreateOption`, or the option it names exactly); text that is not added stays in the input and marks the combo box invalid. Enter adds the typed text too when no option is highlighted, even if it partially matches options.
  - Nothing is highlighted when the list opens (tooltips and `aria-activedescendant` follow the arrow keys); the arrows wrap, Escape keeps the text, Tab is held while an option is highlighted, hovering no longer highlights, and focusing the input opens the list.
  - `@sortMatchesBy="startsWith"` sorts the whole list like upstream, group titles included.
  - Upstream empty states ("{searchValue} doesn't match any options", "There aren't any options available", "You've selected all available options", "{label} has already been added"); `@isLoading` shows the spinner in the list too.
  - The search input is the `combobox` (with `aria-expanded`, `aria-controls`, `aria-haspopup`) and the wrapper is no longer a tab stop; the listbox is labelled "Choose from the following options"; screen reader instructions are read on focus. The enter badge on the highlighted option needs `@onFocusBadge`.
  - New `@async`, `@onSearchChange`, `@optionMatcher` and `@onFocusBadge`, and upstream's `{ label, options }` groups.

  The validated-form and changeset-form combo box fields forward every `EuiComboBox` argument (and the search text to their block), and the changeset field validates again after a custom option is added.

  See "Migrating to Borealis" for the full list.

### Patch Changes

- Updated dependencies [9379d61]
- Updated dependencies [3e2ae08]
- Updated dependencies
  - @ember-eui/core@16.0.0

## 15.0.0

### Major Changes

- a749bc4: Require Ember 7.1 and Node.js 20.19 or newer. Upgrade development and testing to Ember and Ember CLI 7.3, and replace ember-element-helper with Ember's native element keyword.

  Dynamic elements no longer receive the helper's automatic `ember-view` class or generated ID. Pass an explicit `id` if needed.

### Patch Changes

- fixes
- Updated dependencies [a749bc4]
- Updated dependencies
  - @ember-eui/core@15.0.0

## 14.1.4

### Patch Changes

- page template

## 14.1.3

### Patch Changes

- redeploy

## 14.1.2

### Patch Changes

- redeploy

## 14.1.1

### Patch Changes

- Publush last fixes

## 14.1.0

### Minor Changes

- fixes and docs

### Patch Changes

- 646cdcb: EuiChangesetForm's args type lists the args it uses.

## 14.0.0

### Major Changes

- VITE

## 8.0.69

### Patch Changes

- bug fix in valdiated form
- Updated dependencies
  - @ember-eui/core@8.0.69

## 8.0.68

### Patch Changes

- fixes
- Updated dependencies
  - @ember-eui/core@8.0.68

## 8.0.67

### Patch Changes

- fix service and combo box
- Updated dependencies
- Updated dependencies [30a1d7f]
  - @ember-eui/core@8.0.67

## 8.0.66

### Patch Changes

- Updated dependencies
  - @ember-eui/core@14.0.0

## 13.0.5

### Patch Changes

- re-release
- Updated dependencies
  - @ember-eui/core@13.0.5

## 13.0.4

### Patch Changes

- re-release v8-master
- Updated dependencies
  - @ember-eui/core@13.0.4

## 13.0.3

### Patch Changes

- fix
- Updated dependencies
  - @ember-eui/core@13.0.3

## 13.0.2

### Patch Changes

- pass in classes
- Updated dependencies
  - @ember-eui/core@13.0.2

## 13.0.1

### Patch Changes

- bump ember-power-select
- Updated dependencies
  - @ember-eui/core@13.0.1

## 13.0.0

### Major Changes

- Removes @glimmer/tracking from package json

### Patch Changes

- Updated dependencies
  - @ember-eui/core@13.0.0

## 12.0.13

### Patch Changes

- re-lease
- Updated dependencies
  - @ember-eui/core@12.0.13

## 12.0.12

### Patch Changes

- releave v8
- Updated dependencies
  - @ember-eui/core@12.0.12

## 12.0.11

### Patch Changes

- release
- Updated dependencies
  - @ember-eui/core@12.0.11

## 12.0.10

### Patch Changes

- relase
- Updated dependencies
  - @ember-eui/core@12.0.10

## 12.0.9

### Patch Changes

- release
- Updated dependencies
  - @ember-eui/core@12.0.9

## 12.0.8

### Patch Changes

- release
- Updated dependencies
  - @ember-eui/core@12.0.8

## 12.0.7

## 8.0.65

### Patch Changes

- pass down match trigger width
- Updated dependencies
  - @ember-eui/core@8.0.65

## 8.0.64

### Patch Changes

- general typings fixes and mutation observer
- Updated dependencies
  - @ember-eui/core@8.0.64

## 8.0.63

### Patch Changes

- try to fix mobile clcik
- Updated dependencies
  - @ember-eui/core@8.0.63

## 8.0.62

### Patch Changes

- EuiComboBox had some issues with html output and css, also we had the need to support always showing the creationOption UI for certain scnearios, so we added a new arg, alwaysShowCreateOption to always display it when createOption arg is also passed in
- Updated dependencies
  - @ember-eui/core@8.0.62

## 8.0.61

### Patch Changes

- Fixes
- Updated dependencies
  - @ember-eui/core@8.0.61

## 8.0.60

### Patch Changes

- pass in classnames
- Updated dependencies
  - @ember-eui/core@8.0.60

## 8.0.59

### Patch Changes

- re-release
- Updated dependencies
  - @ember-eui/core@8.0.59

## 8.0.58

### Patch Changes

- minor leaks
- Updated dependencies
  - @ember-eui/core@8.0.58

## 8.0.57

### Patch Changes

- leaks
- Updated dependencies
  - @ember-eui/core@8.0.57

## 8.0.56

### Patch Changes

- fix memory in accordion
- Updated dependencies
  - @ember-eui/core@8.0.56

## 8.0.55

### Patch Changes

- fix memory
- Updated dependencies
  - @ember-eui/core@8.0.55

## 8.0.54

### Patch Changes

- fix translations for markdown-editor
- Updated dependencies
  - @ember-eui/core@8.0.54

## 8.0.53

### Patch Changes

- fix add size argument to eui-markdown-format and eui-markdown-editor
- Updated dependencies
  - @ember-eui/core@8.0.53

## 8.0.52

### Patch Changes

- fix helpText and event delegation for validated-form
- Updated dependencies
  - @ember-eui/core@8.0.52

## 8.0.51

### Patch Changes

- fix
- Updated dependencies
  - @ember-eui/core@12.0.7

## 12.0.6

### Patch Changes

- release
- Updated dependencies
  - @ember-eui/core@12.0.6

## 12.0.5

### Patch Changes

- feat adds eui-wrapping-popover
- Updated dependencies
  - @ember-eui/core@12.0.5

## 12.0.4

### Patch Changes

- release v8-master
- Updated dependencies
  - @ember-eui/core@12.0.4

## 12.0.3

### Patch Changes

- releasing changes from v8
- Updated dependencies
  - @ember-eui/core@12.0.3

## 12.0.2

### Patch Changes

- Fix build for vite apps
- Updated dependencies
  - @ember-eui/core@12.0.2

## 12.0.1

### Patch Changes

- Fix eui-combo-box
- Updated dependencies
  - @ember-eui/core@12.0.1

## 12.0.0

### Major Changes

- Update blueprints and everything basically to make it work with ember source 6.2.0

### Patch Changes

- Updated dependencies
  - @ember-eui/core@12.0.0

## 11.0.3

### Patch Changes

- re-release v8
- Updated dependencies
  - @ember-eui/core@11.0.3

## 11.0.2

### Patch Changes

- Release v8
- Updated dependencies
  - @ember-eui/core@11.0.2

## 11.0.1

### Patch Changes

- release v8into master
- Updated dependencies
  - @ember-eui/core@11.0.1

## 11.0.0

### Major Changes

- release

### Patch Changes

- Updated dependencies
  - @ember-eui/core@11.0.0

## 10.0.9

### Patch Changes

- nump
- Updated dependencies
  - @ember-eui/core@10.0.9

## 10.0.8

### Patch Changes

- release
- Updated dependencies
  - @ember-eui/core@10.0.8

## 10.0.7

### Patch Changes

- release
- Updated dependencies
  - @ember-eui/core@10.0.7

## 10.0.6

### Patch Changes

- Fixes
- Updated dependencies
  - @ember-eui/core@10.0.6

## 10.0.5

### Patch Changes

- bump
- Updated dependencies
  - @ember-eui/core@10.0.5

## 10.0.4

### Patch Changes

- FIxbuild
- Updated dependencies
  - @ember-eui/core@10.0.4

## 10.0.3

### Patch Changes

- fix declarations
- Updated dependencies
  - @ember-eui/core@10.0.3

## 10.0.2

### Patch Changes

- try fixing build
- Updated dependencies
  - @ember-eui/core@10.0.2

## 10.0.1

### Patch Changes

- 82b1bf1: Fix build
- Updated dependencies [82b1bf1]
  - @ember-eui/core@10.0.1

## 10.0.0

### Major Changes

- 3540301: Modernized build

### Patch Changes

- Updated dependencies [3540301]
  - @ember-eui/core@10.0.0

## 9.0.1

### Patch Changes

- 3166c2e: releasing types
- Updated dependencies [3166c2e]
  - @ember-eui/core@9.0.1

## 9.0.0

### Major Changes

- 52128dc: BREAKING, changeset form is now built with other v2 addon bleupints, just like ValidatedForm

### Minor Changes

- 882f3aa: Allow passing compressed to ValidatedForm

### Patch Changes

- Updated dependencies [882f3aa]
- Updated dependencies [52128dc]
  - @ember-eui/core@9.0.0

## 8.0.15

### Patch Changes

- Fix searchMessage styling
- Updated dependencies
  - # @ember-eui/core@8.0.15

## 9.0.0

### Minor Changes

- 157b860: Fixes issues

### Patch Changes

- Updated dependencies [157b860]
  - @ember-eui/core@8.1.0
  - @ember-eui/core@8.0.51

## 8.0.50

### Patch Changes

- adds hooks
- Updated dependencies
  - @ember-eui/core@8.0.50

## 8.0.49

### Patch Changes

- fix
- Updated dependencies
  - @ember-eui/core@8.0.49

## 8.0.48

### Patch Changes

- Adds eui-wrapping-popover component
- Updated dependencies
  - @ember-eui/core@8.0.48

## 8.0.47

### Patch Changes

- feat: allow helpText customization through validated form eui-form-row comoposition
- Updated dependencies
  - @ember-eui/core@8.0.47

## 8.0.46

### Patch Changes

- fix types
- Updated dependencies
  - @ember-eui/core@8.0.46

## 8.0.45

### Patch Changes

- Allow uiPlugins for eui-markdown-editor
- Updated dependencies
  - @ember-eui/core@8.0.45

## 8.0.44

### Patch Changes

- fix
- Updated dependencies
  - @ember-eui/core@8.0.44

## 8.0.43

### Patch Changes

- fixes
- Updated dependencies
  - @ember-eui/core@8.0.43

## 8.0.42

### Patch Changes

- Fix EuiIcon not rendering icons as components via useComponent argument
- Updated dependencies
  - @ember-eui/core@8.0.42

## 8.0.41

### Patch Changes

- Adds euiComboBox.customOptionText token to euiI18n for creating options
- Updated dependencies
  - @ember-eui/core@8.0.41

## 8.0.40

### Patch Changes

- do not use polyfill
- Updated dependencies
  - @ember-eui/core@8.0.40

## 8.0.39

### Patch Changes

- add more EuiI18n tokens for EuiComboBox
- Updated dependencies
  - @ember-eui/core@8.0.39

## 8.0.38

### Patch Changes

- fix build for combobox
- Updated dependencies
  - @ember-eui/core@8.0.38

## 8.0.37

### Patch Changes

- add eui-i18n token for eui-combo-box loadingMessage
- Updated dependencies
  - @ember-eui/core@8.0.37

## 8.0.36

### Patch Changes

- Pass more options to the wrapped eui-combo-box
- Updated dependencies
  - @ember-eui/core@8.0.36

## 8.0.35

### Patch Changes

- Fixes
- Updated dependencies
  - @ember-eui/core@8.0.35

## 8.0.34

### Patch Changes

- Fix passign down all tab attrs through euipageheader down to eui tabs
- Updated dependencies
  - @ember-eui/core@8.0.34

## 8.0.33

### Patch Changes

- Release style fix
- Updated dependencies
  - @ember-eui/core@8.0.33

## 8.0.32

### Patch Changes

- rm uneeded type
- Updated dependencies
  - @ember-eui/core@8.0.32

## 8.0.31

### Patch Changes

- docs
- Updated dependencies
  - @ember-eui/core@8.0.31

## 8.0.30

### Patch Changes

- fix build
- Updated dependencies
  - @ember-eui/core@8.0.29

## 8.0.29

### Patch Changes

- TS

## 8.0.28

### Patch Changes

- typings for accordion
- Updated dependencies
  - @ember-eui/core@8.0.28

## 8.0.27

### Patch Changes

- fix typings for eui-superdate-picker
- Updated dependencies
  - @ember-eui/core@8.0.27

## 8.0.26

### Patch Changes

- ts fixes
- Updated dependencies
  - @ember-eui/core@8.0.26

## 8.0.25

### Patch Changes

- ts
- Updated dependencies
  - @ember-eui/core@8.0.25

## 8.0.24

### Patch Changes

- Fix combobox and popover
- Updated dependencies
  - @ember-eui/core@8.0.24

## 8.0.23

### Patch Changes

- Docs and memory safe
- Updated dependencies
  - @ember-eui/core@8.0.23

## 8.0.22

### Patch Changes

- Try to fix nested popovers
- Updated dependencies
  - @ember-eui/core@8.0.22

## 8.0.21

### Patch Changes

- optional
- Updated dependencies
  - @ember-eui/core@8.0.21

## 8.0.20

### Patch Changes

- Try republisjhing
- Updated dependencies
  - @ember-eui/core@8.0.20

## 8.0.19

### Patch Changes

- Set some sensible defaults for eui-date-popover-button
- Updated dependencies
  - @ember-eui/core@8.0.19

## 8.0.18

### Patch Changes

- Protects from undefined
- Updated dependencies
  - @ember-eui/core@8.0.18

## 8.0.17

### Patch Changes

- default timeOptions for super-date-picker
- Updated dependencies
  - @ember-eui/core@8.0.17

## 8.0.16

### Patch Changes

- 23ea57c: Adds the ability to customize how superdatepicker button triggets looks like
- Updated dependencies [23ea57c]
  - @ember-eui/core@8.0.16

## 8.0.14

### Patch Changes

- Removes duplicate EuiFormControlLayout
- Updated dependencies
  - @ember-eui/core@8.0.14

## 8.0.13

### Patch Changes

- Release again
- Updated dependencies
  - @ember-eui/core@8.0.13

## 8.0.12

### Patch Changes

- Pass isInvalid to trigger input component
- Updated dependencies
  - @ember-eui/core@8.0.12

## 8.0.11

### Patch Changes

- Export types and typescript bugs, fix using className in eui-toolip
- Updated dependencies
  - @ember-eui/core@8.0.11

## 8.0.10

### Patch Changes

- 72bac0d: Fixes EuiI18n
- Updated dependencies [72bac0d]
  - @ember-eui/core@8.0.10

## 8.0.9

### Patch Changes

- TS
- Updated dependencies
  - @ember-eui/core@8.0.9

## 8.0.8

### Patch Changes

- Pass in pageTitleProps
- Updated dependencies
  - @ember-eui/core@8.0.8

## 8.0.7

### Patch Changes

- 7c5f2d3: typescript typings
- Updated dependencies [7c5f2d3]
  - @ember-eui/core@8.0.7

## 8.0.6

### Patch Changes

- Bump ember-power-select
- Updated dependencies
  - @ember-eui/core@8.0.6

## 8.0.5

### Patch Changes

- 3647895: Replaces usage of ember-unique-id-helper-polyfill for a private helper for it to work in 4.4 onwards
- Updated dependencies [3647895]
  - @ember-eui/core@8.0.5

## 8.0.4

### Patch Changes

- 63dc3c8: Docs and bump ember-auto-improt
- Updated dependencies [63dc3c8]
  - @ember-eui/core@8.0.4

## 8.0.3

### Patch Changes

- d68a28d: Allow consumers to import from @ember-eui/core/components, helpers, and modifiers
- Updated dependencies [d68a28d]
  - @ember-eui/core@8.0.3

## 8.0.2

### Patch Changes

- a9a4fdc: Fix typings in EuiFlyout
- Updated dependencies [a9a4fdc]
  - @ember-eui/core@8.0.2

## 8.0.1

### Patch Changes

- bea54d8: updated build tooling with turbo
- Updated dependencies [bea54d8]
  - @ember-eui/core@8.0.1

## 8.0.1-beta.0

### Patch Changes

- bea54d8: updated build tooling with turbo
- Updated dependencies [bea54d8]
  - @ember-eui/core@8.0.1-beta.0

## 8.0.0

### Patch Changes

- e2a3437: lots of configuration for managing the repo
- Updated dependencies [e2a3437]
  - @ember-eui/core@8.0.0
