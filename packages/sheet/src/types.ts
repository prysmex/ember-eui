/** Ember-layer types: field types with components, and the signatures (PACKAGE-DESIGN.md 9.1). */
import type {
  CellErrors,
  ChangeSet,
  EuiSheetField,
  FieldType,
  RecordId,
  RecordInsert,
  ResolveRequest,
  ResolveResult,
  SheetFieldDraft,
  SheetGroup,
  SheetGroupBy,
  SheetImportFieldDraft,
  SheetImportMapping,
  SheetImportTransform,
  SheetMessages,
  ValidateContext
} from './core/index.ts';
import type { ComponentLike } from '@glint/template';

export interface EuiSheetFieldType<
  V = unknown,
  F extends EuiSheetField = EuiSheetField
> extends FieldType<V, F> {
  /** Display component. Default: the formatted text. */
  cell?: ComponentLike<SheetCellSignature<V, F>>;
  /** Editor component. Without one the type has no edit mode (navKey and the cell's @onCommit still work). */
  editor?: ComponentLike<SheetEditorSignature<V, F>>;
  /**
   * 'cell': the editor covers the cell. 'panel': a panel under (or above)
   * the cell. 'expand': starts at the cell's box and grows (long text).
   * Default 'cell'.
   */
  editorLayout?: 'cell' | 'panel' | 'expand';
  /** Whether a printable key opens the editor. Default: yes. Space never does. */
  opensOnKey?: (key: string) => boolean;
  /** Keys the editor handles itself while it is open. Default: none. */
  handlesKey?: (event: KeyboardEvent) => boolean;
  /**
   * An EUI icon type (e.g. `'arrowDown'`, `'calendar'`) shown at the end of
   * the hovered or selected cell; a click on it opens the editor at once.
   * A function of the field: per field, `undefined` for none (the barcode's
   * camera, only where it can scan). Default: none (a second click on the
   * selected cell opens it).
   */
  opener?: string | ((field: F) => string | undefined);
  /**
   * A click anywhere in the cell saves the value it returns (the checkbox
   * toggles), instead of selecting then editing. `{ press: true }`: the
   * cell is a button (V03 10.3.1): a click on its
   * `[data-eui-sheet-button]` element, or Enter or Space on the selected
   * cell, calls `@onButtonPress`; a click elsewhere in the cell selects
   * it. `undefined`: nothing.
   */
  onCellClick?: (
    value: V | null | undefined,
    field: F,
    record: unknown
  ) => { value: V | null } | { press: true } | undefined;
  /**
   * The grid schema of the column (`'numeric'`, `'datetime'`, `'boolean'`,
   * `'currency'`): the header menu's sort labels ("Sort Low-High") and the
   * header's alignment. Default: none.
   */
  schema?: string;
  /** The type's name in the field editor's type select (V03 6.4). Default: `messages.fieldType_<name>`, else the name. */
  label?: string;
  /**
   * The type's own part of the field editor: its options (a select's
   * options, a currency's code). It gets the draft and patches it.
   */
  fieldOptions?: ComponentLike<SheetFieldOptionsSignature>;
}

/** What a type's `fieldOptions` component gets (V03 6.4). */
export interface SheetFieldOptionsSignature {
  Args: {
    draft: SheetFieldDraft;
    /** The field being edited; absent on create. A part that is a function there (`options(record)`) is not editable: hide it. */
    field?: EuiSheetField;
    /** Merges these keys into the draft. */
    onChange: (patch: Record<string, unknown>) => void;
    messages: SheetMessages;
  };
}

/** One type the field editor offers. */
export interface SheetFieldEditorType {
  name: string;
  label: string;
  /** The type's `fieldOptions`, for an app editor that wants to show it. */
  fieldOptions?: ComponentLike<SheetFieldOptionsSignature>;
}

/**
 * What `@fieldEditor` gets (V03 6.4): it replaces the field editor's
 * content; the sheet keeps the frame, its position, focus return and the
 * saving state.
 */
export interface SheetFieldEditorSignature<T = any> {
  Args: {
    mode: 'create' | 'edit';
    /** The field being edited; absent on create. */
    field?: EuiSheetField<T>;
    /** The starting values. */
    draft: SheetFieldDraft;
    /** The types it may offer, in order (`@creatableFieldTypes`; on edit also the field's own). */
    types: SheetFieldEditorType[];
    /** The handler's promise is pending. */
    isSaving: boolean;
    /** The message of the handler's rejected promise. */
    error?: string;
    onSave: (draft: SheetFieldDraft) => void;
    onCancel: () => void;
    messages: SheetMessages;
    themeClass?: string;
  };
}

export interface SheetCellSignature<
  V = unknown,
  F extends EuiSheetField = EuiSheetField,
  T = any
> {
  Args: {
    value: V | null | undefined;
    /** type.format(value). */
    text: string;
    field: F;
    record: T;
    errors: string[];
    readOnly: boolean;
    /** Saves a value from the cell itself (a checkbox, a rating star). */
    onCommit: (value: V) => void;
    /** The sheet's `@highlight`: a cell that shows text may mark it (`EuiHighlight`). */
    highlight?: string;
    /** `type.link(value)` when its scheme is one the sheet opens: draw the text as a link (`[data-eui-sheet-link]`). */
    link?: string;
    /** The cell waits for something (a bulk resolve, an upload, a button's promise). */
    pending?: boolean;
    /** A button cell (`onCellClick` → `{ press: true }`) with no press for this record. */
    disabled?: boolean;
    /** The sheet's messages (labels for screen readers, e.g. a checkbox's state). */
    messages?: SheetMessages;
  };
}

/** What `@onButtonPress` gets: the pressed button's record and field (V03 10.3.1). */
export interface SheetButtonPress<T = any> {
  recordId: RecordId;
  fieldId: string;
  record: T;
}

export type SheetEditorResult<V> = { value: V } | { text: string };

export interface SheetEditorSignature<
  V = unknown,
  F extends EuiSheetField = EuiSheetField,
  T = any
> {
  Args: {
    value: V | null | undefined;
    field: F;
    record: T;
    /** Initial text: the typed character, else the cell's rejected text, else type.editText(value) (default type.format). */
    draft: string;
    /** The printable key that opened the editor, or null (Enter, F2, double-click). */
    initialKey: string | null;
    /** Opened by a click on the type's opener icon (the barcode editor then starts scanning, V03 10.3.2). */
    openedByOpener?: boolean;
    /** Reports the text to parse if the editor is closed by blur, scroll, or a key the sheet handles. */
    onDraftChange: (text: string) => void;
    /**
     * Reports a value to save as is if the editor is closed that way (a
     * multi-select's toggled options): the last of `onDraftChange` and
     * `onDraftValue` called wins. Optional for wrappers; the sheet always
     * passes it.
     */
    onDraftValue?: (value: V) => void;
    /** Saves a value and keeps the editor open (a removed file). The sheet always passes it. */
    onSave?: (value: V) => void;
    /**
     * Attachment fields: uploads files through `field.upload` and appends
     * them to the value read when the upload ends; the promise rejects
     * when the upload fails. The sheet passes it when the field has `upload`.
     */
    onUpload?: (files: File[]) => Promise<void>;
    /** The cell's upload progress, 0 to 1, while an upload reports one (V03 11.4); undefined otherwise. */
    progress?: number;
    /** Closes the editor. `{ value }` is saved as is, `{ text }` goes through type.parse, nothing saves the reported draft. `move` is [rows, cols]; default [0, 0]. */
    onCommit: (
      result?: SheetEditorResult<V>,
      options?: { move?: [number, number] }
    ) => void;
    /** Closes the editor without a change and focuses the cell. */
    onCancel: () => void;
    messages: SheetMessages;
    /**
     * The class that defines the sheet's theme colours (`--euiSheet-*`). An
     * editor that renders a surface outside the sheet (a wormholed list or
     * calendar) adds it to that surface, which otherwise gets the light
     * fallbacks. Optional, so a wrapper that renders a built-in editor
     * itself (`SheetInputEditor`) keeps working; the sheet always passes it.
     */
    themeClass?: string;
  };
}

/**
 * What `@registerApi` gives the owner: one stable object, passed once,
 * after the first render.
 */
export interface SheetApi {
  /** Ctrl/Cmd+Z: emits the undo of the last change made in the sheet. */
  undo(): void;
  /** Ctrl/Cmd+Shift+Z: emits the last undone change again. */
  redo(): void;
  /** Focuses a cell by record and field. No-op when the record is not in `@records` or the field is not shown. */
  focusCell(cell: { recordId: RecordId; fieldId: string }): void;
  /**
   * Scrolls a cell into view (below the header, clear of the frozen
   * fields) without focusing it or changing the selection (V03 11.1).
   * No-op when the record is not in `@records` or the field is not shown.
   */
  scrollToCell(cell: { recordId: RecordId; fieldId: string }): void;
  /** The selection now, or null (V03 11.2): the block's `selection`. */
  getSelection(): SheetSelection | null;
  /**
   * Tells the sheet the ids the owner gave to inserted (or restored)
   * records: `{ [tempId or old id]: newId }`. The undo history, the
   * rejected texts and a pending focus are rewritten, so undo still finds
   * them. Call it before (or with) the `@records` that carry the new ids.
   */
  remapIds(ids: Record<string, RecordId>): void;
  /** Drops the undo and redo stacks (call it when your data changed wholesale). */
  clearHistory(): void;
  /** Opens the expanded record of a record in `@records` (`null` closes it). */
  expandRecord(recordId: RecordId | null): void;
  /**
   * Emits the insert of one record: next to `anchor` when given (a record
   * in `@records`), else at the end. `values` default to `@newRecordValues`.
   */
  insertRecord(options?: {
    anchor?: RecordInsert['anchor'];
    values?: Record<string, unknown>;
  }): void;
  /** Emits the delete of these records (ids not in `@records` are ignored). */
  deleteRecords(ids: RecordId[]): void;
  /** Opens the shortcut list (as Ctrl/Cmd+/ on the grid). */
  showShortcuts(): void;
  /** Opens the field editor on a field (also a hidden one). Needs `@onFieldUpdate`. */
  editField(fieldId: string): void;
  /** Opens the field editor to create a field at `index` among the visible fields (default: the end). Needs `@onFieldCreate`. */
  addField(options?: { index?: number }): void;
  /**
   * Emits the move of these records next to `target` (a record in
   * `@records`), as a row drag would (V03 10.1): one change set, source
   * `'move'`. Needs `@canMove`; nothing with `@readOnly` or a `@sort`.
   */
  moveRecords(
    ids: RecordId[],
    target: { recordId: RecordId; position: 'before' | 'after' }
  ): void;
  /**
   * Fits a visible field's width to its header and its widest loaded cell
   * (v0.4 01, the header menu's "Fit to content"), clamped to 80-480 px.
   * The width goes out as a resize's does: `@onFieldWidthChange`, else the
   * sheet keeps it.
   */
  fitField(fieldId: string): void;
  /** Fits every visible field (`@onFieldWidthChange` once per field). */
  fitFields(): void;
  /** Full screen on or off (v0.4 02): `@onFullScreenChange`, else the sheet's own state. */
  setFullScreen(on: boolean): void;
  /**
   * Appends the rows as new records after the last one (v0.4 07), as a
   * paste on the add row: one change set (source `'paste'`, one insert
   * per row), `@onResolve` for linked records and users, texts that cannot
   * be read shown as rejections, one undo step. Column `j` goes to
   * `fieldIds[j]`, not to the visible columns by position; an id with no
   * field is dropped. `options.fields` are field definitions to read the
   * texts with, by id, over `@fields`: fields `@fields` does not have yet
   * (just created) and per-column copies (`{ ...field, dateOrder: 'mdy' }`);
   * they are never stored. Fields with no column get `@newRecordValues`.
   * Grouped, the rows go into the last record's group, whose values win.
   * It does not split large imports (call it in chunks) and does not move
   * the selection. `false` when nothing is appended (`@canInsert` false,
   * no rows, no known field).
   */
  appendRows(
    rows: readonly (readonly string[])[],
    fieldIds: readonly string[],
    options?: { fields?: readonly EuiSheetField[] }
  ): boolean;
}

/** An app item of the row menu (`@rowActions`). */
export interface SheetRowAction<T = any> {
  id: string;
  label: string;
  /** An EUI icon type. */
  icon?: string;
  color?: 'danger';
  /** Disables the item for these records. */
  isDisabled?: (records: T[]) => boolean;
  /** The records of the selection: the checked ones when any is checked, else the selected rows. */
  onSelect: (records: T[]) => void;
}

/**
 * An app item of the header (column) menu (`@fieldActions`, v0.4 03): the
 * same shape as `SheetRowAction`, with the field instead of records.
 */
export interface SheetFieldAction<T = any> {
  id: string;
  label: string;
  /** An EUI icon type. */
  icon?: string;
  color?: 'danger';
  /** Disables the item on this field. */
  isDisabled?: (field: EuiSheetField<T>) => boolean;
  /** Called after the menu has closed and focus is back on the header's menu button. */
  onSelect: (field: EuiSheetField<T>) => void;
}

/**
 * A row's colour (V03 10.2): a named colour of the theme
 * (`--euiSheet-row<Name>`, so dark mode follows), or any CSS colour, used
 * as given.
 */
export type SheetRowColor =
  | 'primary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | (string & {});

/**
 * The selection (V03 11.2): the range's records and visible fields. A
 * focused cell is a selection of one cell. Group headers and add rows
 * inside a range are not in it; checked rows are separate
 * (`checkedRecords`). Only loaded records: a summary of it is exact,
 * a summary of "all" is the owner's (`@summary`).
 */
export interface SheetSelection<T = any> {
  kind: 'cells' | 'rows' | 'columns';
  /** The selection's records, in the order shown. */
  records: T[];
  recordIds: RecordId[];
  /** Its visible fields, in display order. */
  fields: EuiSheetField<T>[];
  /** records.length × fields.length. */
  cellCount: number;
}

/**
 * The records on screen (v0.4 09), for `@onVisibleRangeChange`: positions
 * in `@records`, not grid rows (group headers and add rows are skipped).
 */
export interface SheetVisibleRange {
  /** The first record on screen. */
  first: number;
  /** The last record on screen. */
  last: number;
  /** `@records.length`, so "near the end" is one comparison: `last >= count - 20`. */
  count: number;
}

/** One sort key. The same shape as EmberSearchUi's `SortItem`. */
export interface SheetSort {
  field: string;
  direction: 'asc' | 'desc';
}

/** Row heights: one line, then 2, 4 and 6 lines. */
export type SheetRowHeight = 'short' | 'medium' | 'tall' | 'extraTall';

/** What the `<:toolbar>` and `<:footer>` blocks yield (V02-DESIGN.md 3.6). */
export interface SheetBlockApi<T = any> {
  api: SheetApi;
  /** The visible fields, in display order. */
  fields: EuiSheetField<T>[];
  /** The fields that are not shown. */
  hiddenFields: EuiSheetField<T>[];
  /** `@sort`, or `[]`. */
  sort: SheetSort[];
  rowHeight: SheetRowHeight;
  /** The checked records of `@records`, in their order. */
  checkedRecords: T[];
  /** The selection (the range's records and fields), or null; `summarizeCells` summarizes it. */
  selection: SheetSelection<T> | null;
  /** Each calls the matching handler, or changes the sheet's own state without one. */
  hideField(fieldId: string): void;
  showField(fieldId: string): void;
  setRowHeight(rowHeight: SheetRowHeight): void;
  /** Calls `@onSortChange`; nothing without it. */
  setSort(sort: SheetSort[]): void;
  /** Opens the shortcut list: for a toolbar button. */
  showShortcuts(): void;
  /** Opens the field editor to add a field at the end (with `@onFieldCreate`; nothing without it). */
  addField(): void;
  /** `@groupBy`, or `[]`. */
  groupBy: SheetGroupBy[];
  /** `@groups`, or `[]`. */
  groups: SheetGroup[];
  /** Calls `@onGroupByChange`; nothing without it (a toolbar's group-by control, a second level). */
  setGroupBy(groupBy: SheetGroupBy[]): void;
  /** Calls `@onGroupToggle(key, !collapsed)` for that group of `@groups`; nothing without the handler. */
  toggleGroup(key: string): void;
  /** Whether the sheet fills the window (v0.4 02): for a toolbar button's icon and label. */
  isFullScreen: boolean;
  /** Calls `@onFullScreenChange`, or changes the sheet's own state without it. */
  setFullScreen(on: boolean): void;
}

/** The cell's box relative to the sheet's wrapper, in CSS px. */
export interface SheetEditorRect {
  top: number;
  left: number;
  width: number;
  height: number;
  /** The wrapper's height, for a panel placed above the cell. */
  wrapperHeight: number;
}

export interface EuiSheetSignature<T> {
  Element: HTMLDivElement;
  Args: {
    fields: EuiSheetField<T>[];
    records: T[];
    getRecordId: (record: T) => RecordId;
    onChange: (changeSet: ChangeSet) => void;
    /** Owner errors: recordId (as a string) → fieldId → message(s). Shown last. */
    cellErrors?: CellErrors;
    height?: number | string;
    /** App field types, merged over the built-ins. Keep the object stable (not created in a template). */
    fieldTypes?: Record<string, EuiSheetFieldType<any, any>>;
    /** Every field read-only. */
    readOnly?: boolean;
    /** Overrides of the built-in messages; wins over `eui-i18n` translations. */
    messages?: Partial<SheetMessages>;
    /** The grid's aria-label. Default 'Sheet'. */
    ariaLabel?: string;
    /**
     * Record, cross-row and async rules (PACKAGE-DESIGN.md 9.4, layers 4–6).
     * Runs (debounced) on first render, when `@records` changes and after
     * each emitted change set. A newer run aborts `signal`; a stale result
     * is discarded, and an error is dropped for a record that changed since
     * its run started.
     */
    validate?: (
      context: ValidateContext<T>
    ) => CellErrors | Promise<CellErrors>;
    /** Receives the sheet's API (`undo`, `redo`, `focusCell`, `scrollToCell`, `getSelection`, `remapIds`, `clearHistory`, `expandRecord`, `insertRecord`, `deleteRecords`, `showShortcuts`, `editField`, `addField`, `moveRecords`, `fitField`, `fitFields`, `setFullScreen`) once, after the first render. */
    registerApi?: (api: SheetApi) => void;
    /**
     * Fields that exist but are not shown in the grid: listed in the
     * expanded record after `@fields`, copied by duplicate, restored by
     * undo, given to the blocks (`showField`).
     */
    hiddenFields?: EuiSheetField<T>[];
    /**
     * The ids of the hidden fields after a "Hide" (header menu, block
     * `hideField`) or a block's `showField`: the ids of `@hiddenFields`
     * plus or minus one. With it the sheet shows exactly `@fields`; update
     * `@fields` and `@hiddenFields`. Without it the sheet hides and shows
     * fields itself.
     */
    onHiddenFieldsChange?: (fieldIds: string[]) => void;
    /** The visible ids in their new order after a "Move left/right" or a header drag (the first field stays first). With it, update `@fields`; without it the sheet keeps its own order. */
    onFieldOrderChange?: (fieldIds: string[]) => void;
    /** Drag a header to reorder the fields (with the pointer, or Space and the arrows on a focused header); emits `@onFieldOrderChange`. Default true. */
    fieldDrag?: boolean;
    /** Lines a header label may wrap to. Default 1. */
    headerLines?: 1 | 2 | 3;
    /**
     * Add a field (V03 6.2): the "+" column, the header menu's "Insert
     * left/right" and "Duplicate field". `position.index` is among the
     * visible fields; `after` is the visible field before it; `copyOf` is
     * set by a duplicate. Build the field (`{ id, ...draft }`) and pass the
     * new `@fields`. A returned promise keeps the editor open, busy; a
     * rejection shows its message there.
     */
    onFieldCreate?: (
      draft: SheetFieldDraft,
      position: { index: number; after?: string; copyOf?: string }
    ) => void | Promise<void>;
    /** "Edit field" in the header menu: `{ ...previous, ...draft }`. The sheet changes no value on a type change (`convertField`). */
    onFieldUpdate?: (
      fieldId: string,
      draft: SheetFieldDraft,
      context: { previous: EuiSheetField<T> }
    ) => void | Promise<void>;
    /** "Delete field" in the header menu, after a confirmation. Not undoable from the sheet. */
    onFieldDelete?: (fieldId: string) => void | Promise<void>;
    /** Replaces the field editor's content (the sheet keeps its frame). */
    fieldEditor?: ComponentLike<SheetFieldEditorSignature<T>>;
    /** The types the field editor offers, in order. Default: text, longText, number, currency, percent, checkbox, singleSelect, multiSelect, date, duration, rating, url, email, phone. */
    creatableFieldTypes?: string[];
    /** Column widths in px by field id; wins over `field.width`. */
    fieldWidths?: Record<string, number>;
    /**
     * Called after a column is resized, or fitted to its content (the
     * header menu's "Fit to content", a double-click on the resize edge,
     * `api.fitField`). Without it the sheet keeps the width itself; that
     * kept width wins over `@fieldWidths` and `field.width`.
     */
    onFieldWidthChange?: (fieldId: string, width: number) => void;
    /** Row height. Default `'short'` (one line). */
    rowHeight?: SheetRowHeight;
    /** With it the sheet shows exactly `@rowHeight`; without it a block's `setRowHeight` changes it locally. */
    onRowHeightChange?: (rowHeight: SheetRowHeight) => void;
    /** The owner's sort, drawn as header arrows (only with `@onSortChange`). The sheet never sorts. */
    sort?: SheetSort[];
    /** The header menu's "Sort" items call it with the whole new sort. Without it there are no sort items and no arrows. */
    onSortChange?: (sort: SheetSort[]) => void;
    /** The header menu's "Filter by this field" (shown only with it). */
    onFilterByField?: (fieldId: string) => void;
    /** A term the owner searched for: matching text is highlighted in cells. */
    highlight?: string;
    /**
     * The owner's current search match (V03 11.1): when it changes to a
     * cell of `@records` in a visible field, the sheet scrolls it into view
     * and rings it (`--euiSheet-match`). Focus and the selection do not
     * move, so a search box keeps focus. A record that is not in `@records`
     * (another page, a collapsed group) or a hidden field draws nothing:
     * show it first. `findMatches` lists the matches of an owner that holds
     * every record.
     */
    currentMatch?: { recordId: RecordId; fieldId: string } | null;
    /**
     * The selection changed (V03 11.2): called after render, at most once
     * per run loop, when its record ids, field ids or kind changed (so a
     * drag reports each new rectangle once); `null` when there is none.
     * The sheet aggregates nothing: `summarizeCells(ctx, selection, kind)`.
     * It runs during a drag: keep it cheap, or debounce.
     */
    onSelectionChange?: (selection: SheetSelection<T> | null) => void;
    /**
     * The records on screen changed (v0.4 09): called after render, at
     * most once per run loop, when `first`, `last` or `count` changed (a
     * scroll, a resize, `@records` growing); not while only group headers
     * are on screen. For loading more as the user scrolls: the owner
     * checks `last` against `count` and appends to `@records`, with
     * `@isLoading` while it loads.
     */
    onVisibleRangeChange?: (range: SheetVisibleRange) => void;
    /**
     * The sheet fills the window (v0.4 02): its toolbar, grid and footer,
     * above the page (flyouts, modals and toasts stay above it). `@height`
     * is ignored meanwhile. The page behind does not scroll. Escape on a
     * cell, when nothing else uses it, ends it. With
     * `@onFullScreenChange` the sheet shows exactly this; without it, this
     * is the start and the block's `setFullScreen` changes it.
     */
    fullScreen?: boolean;
    /** Called with the new state (a block's `setFullScreen`, `api.setFullScreen`, Escape). */
    onFullScreenChange?: (on: boolean) => void;
    /** Shows a thin progress bar over the grid; the grid stays usable. */
    isLoading?: boolean;
    /** Text per field id for the summary bar (`''`: the row-number column). Passing it, even `{}`, shows the bar. */
    summary?: Record<string, string>;
    /** Leading fields kept in view on horizontal scroll (the row numbers with them). Default 0 (off); 1 freezes the first field. Costs rendering every column of the rows in view. */
    frozenFields?: number;
    /** The leading row-number column (position, checkbox, expand icon). Default true. */
    rowNumbers?: boolean;
    /** What the row-number cell shows. Default: the position, `rowNumberOffset + index + 1`. */
    rowLabel?: (record: T, position: number) => string;
    /** Position of the first record (paged data): row numbers start at offset + 1. Default 0. */
    rowNumberOffset?: number;
    /**
     * Group headers (V03 8.1, 8.2), depth-first in display order: each
     * takes its next `loaded` records of `@records`, in order. Absent or
     * empty: no groups.
     */
    groups?: SheetGroup[];
    /** The owner's group-by (V03 8.1): drawn in the header menu and given to the blocks. */
    groupBy?: SheetGroupBy[];
    /** Shows "Group by this field" / "Remove grouping" in the header menu. */
    onGroupByChange?: (groupBy: SheetGroupBy[]) => void;
    /** Shows the header's toggle; the owner drops or restores the group's records. */
    onGroupToggle?: (key: string, collapsed: boolean) => void;
    /** Inserting records (the add row, Shift+Enter, the menu). Default `!@readOnly`. */
    canInsert?: boolean;
    /** Deleting records (the menu). Default `!@readOnly`. */
    canDelete?: boolean;
    /**
     * Drag a row's grip (in the row-number cell), or Alt+Shift+ArrowUp/Down,
     * to reorder records (V03 10.1): `@onChange` gets a change set with
     * `moves` (source `'move'`; with patches of the group fields when a
     * drag crosses groups). The sheet moves nothing: apply the moves and
     * pass the records in their new order. Off with `@readOnly` and with a
     * non-empty `@sort`. Default false.
     */
    canMove?: boolean;
    /**
     * A colour per record, drawn as a 4 px bar at the row's left edge (on
     * the row-number cell, or the first field's without row numbers).
     * `undefined`: none. Called for each rendered row: keep it cheap.
     * `colorByOption(field)` colours by a select field's option.
     */
    rowColor?: (record: T) => SheetRowColor | undefined;
    /**
     * A colour per cell (v0.4 08), drawn as a 3 px bar along the cell's
     * bottom edge: the same colours as `@rowColor`. `undefined`: none.
     * Called for each rendered cell of a record, on each render: keep it
     * cheap, with no lookups across rows. The cell's `aria-label` does not
     * change: put a meaning that must be read out in a field or in
     * `@cellErrors`.
     */
    cellColor?: (
      record: T,
      field: EuiSheetField<T>
    ) => SheetRowColor | undefined;
    /**
     * A button field's press (V03 10.3.1, D17), one handler for every
     * button field: route by `fieldId`. A returned promise makes the cell
     * pending (a second press is ignored until it settles); a rejection's
     * message is the cell's error until the next press. `signal` is
     * aborted when the sheet is destroyed. Not a change set, not undoable.
     * Without it a field's `url` opens; with neither the button is
     * disabled.
     */
    onButtonPress?: (
      press: SheetButtonPress<T>,
      options: { signal: AbortSignal }
    ) => void | Promise<unknown>;
    /** Values of a new record, from its neighbours. Default `{}`. */
    newRecordValues?: (context: {
      above: T | undefined;
      below: T | undefined;
    }) => Record<string, unknown>;
    /** Checked rows. With `@onCheckedChange` the sheet shows exactly these; without it, it keeps its own. */
    checkedRecordIds?: RecordId[];
    onCheckedChange?: (ids: RecordId[]) => void;
    /** The expanded record. With `@onExpandedRecordChange` the sheet shows exactly this; without it, it keeps its own. */
    expandedRecordId?: RecordId | null;
    onExpandedRecordChange?: (id: RecordId | null) => void;
    /** How the expanded record is shown. Default 'flyout'. */
    expandedRecord?: 'flyout' | 'modal';
    /** Extra items of the row menu, before "Delete". */
    rowActions?: SheetRowAction<T>[];
    /**
     * Extra items of every visible field's header menu (v0.4 03), after
     * the sheet's own and before "Delete field", in this order. Keep the
     * array stable (not created in a template): the columns are built
     * from it, and `isDisabled` is called when they are.
     */
    fieldActions?: SheetFieldAction<T>[];
    /**
     * Adds "Copy with field names" to the row menu, next to "Copy" (v0.4
     * 05): the same rows after a line of the visible fields' labels (or
     * ids), to paste into a report. Default false.
     */
    copyWithFieldNames?: boolean;
    /**
     * Bulk resolve (V02-DESIGN.md 8.2): typed or pasted text a type answers
     * `{ unresolved }` for (linked records, users, an app's own types) is
     * shown as pending and sent here, once per paste or typed commit, one
     * request per field. The resolved cells arrive as a second change set
     * (source 'resolve'), one undo entry with the paste. Without it such
     * text is rejected. `signal` is aborted when none of the call's cells
     * is still pending (the user wrote over them) or the sheet is destroyed.
     */
    onResolve?: (
      requests: ResolveRequest<T>[],
      options: { signal: AbortSignal }
    ) => Promise<ResolveResult>;
    /**
     * Where a click on the selected cell, or Enter, edits (V02-DESIGN.md
     * 8.5): `'cell'`, the editor over the cell; `'record'`, the expanded
     * record with that field's editor open; `'auto'` (default), the record
     * on a coarse pointer (a phone) when the sheet is narrower than 600 px,
     * else the cell. Typing on a cell always edits in the cell.
     */
    editIn?: 'cell' | 'record' | 'auto';
  };
  Blocks: {
    /** Above the grid, inside the sheet: your own controls (field picker, search, sort). */
    toolbar: [SheetBlockApi<T>];
    /** Below the grid: paging, counts. */
    footer: [SheetBlockApi<T>];
    /** Replaces the "No records" message shown under the grid when `@records` is empty and not loading. */
    empty: [SheetBlockApi<T>];
    /**
     * Below the expanded record's fields, with a divider (v0.4 04), in the
     * flyout and in the modal: your comments, history or actions for the
     * record. Re-rendered with the next record by the arrows. The sheet
     * stores none of it.
     */
    recordFooter: [T, SheetBlockApi<T>];
  };
}

/**
 * What `<EuiSheetImport>`'s `@onImport` gets (v0.4 10): the lines to
 * append, as texts, and how to read them. For a sheet:
 * `api.appendRows(result.rows, result.fieldIds, { fields: result.fields })`.
 */
export interface SheetImportResult<T = any> {
  /** One entry per line kept, one text per entry of `fieldIds`: each column's text after trim, its transform and its value map. A cell whose transform threw is `''`. */
  rows: string[][];
  /** The field each column goes to (the fields created on the way included, by their ids). */
  fieldIds: string[];
  /**
   * The field each column is read with, one per entry of `fieldIds`: the
   * target, a per-column copy (`{ ...field, dateOrder: 'mdy' }`), or a
   * created field. Pass them as `appendRows`' `fields`; never store them.
   */
  fields: EuiSheetField<T>[];
  /** The fields `@onCreateFields` created, as it returned them. */
  createdFields: EuiSheetField<T>[];
  /** The lines left out with "Skip lines with errors" (indexes in the file's lines, the header line is 0). */
  skippedLines: number[];
  /** Each row's line (index in the file's lines). */
  lines: number[];
  /** What each field's type reads from `rows` (`undefined` for a cell that cannot be read or needs `@onResolve`), for a target that is not a sheet. */
  values: unknown[][];
  /** To save and pass back as `@savedMapping` for a file with the same header line; `null` without a header line. */
  mapping: SheetImportMapping | null;
}

/** `<EuiSheetImport>` (v0.4 10): the import screen. It renders inline; place it in your own modal, flyout or page. */
export interface EuiSheetImportSignature<T = any> {
  Element: HTMLDivElement;
  Args: {
    /** The target fields, hidden ones included. */
    fields: EuiSheetField<T>[];
    /** App field types, merged over the built-ins (as the sheet's `@fieldTypes`). */
    fieldTypes?: Record<string, EuiSheetFieldType<any, any>>;
    /** The source: a file, read as bytes (UTF-8, else windows-1252), then `parseCsv`. */
    file?: File | null;
    /** The source as text (`parseCsv`), when there is no `@file`. */
    text?: string | null;
    /** The source already parsed (an Excel sheet read by your library), when there is no `@file` or `@text`. */
    matrix?: string[][] | null;
    /** The named transforms a column can use. */
    transforms?: SheetImportTransform[];
    /**
     * With it, a column can go to a new field ("New field…"): called once,
     * on Import, with every new field's draft, in column order. Create the
     * fields (you give the ids) and resolve with them in the drafts'
     * order. A rejection shows its message and nothing is imported.
     */
    onCreateFields?: (
      drafts: SheetImportFieldDraft[]
    ) => Promise<EuiSheetField<T>[]> | EuiSheetField<T>[];
    /** The types a new field may have, in order. Default: the field editor's list. */
    creatableFieldTypes?: string[];
    /** A mapping from an earlier import (`result.mapping`); used when its header line is this file's, over matching by name. */
    savedMapping?: SheetImportMapping | null;
    /** Called once with the lines to append. A returned promise keeps the screen busy; a rejection shows its message. */
    onImport: (result: SheetImportResult<T>) => void | Promise<unknown>;
    /** Shows a Cancel button that calls it. */
    onCancel?: () => void;
    /** Lines in the preview. Default 20. */
    sampleSize?: number;
    /** Overrides of the built-in messages; wins over `eui-i18n` translations. */
    messages?: Partial<SheetMessages>;
  };
}
