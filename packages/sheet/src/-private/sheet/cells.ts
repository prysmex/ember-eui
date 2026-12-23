/** What the cell renderer calls: a cell's view, its link, rejection and commit (V03C-DESIGN.md 3.2). */
import { tracked } from '@glimmer/tracking';

import {
  cellKey,
  commitValue,
  isReadOnly,
  mergeErrors,
  safeLink,
  validateCell,
  valueOf
} from '../../core/index.ts';

import { findRecords } from '../../core/record-lookup.ts';
import { UNSEEN } from '../rejections.ts';
import { colorProps } from './row-colors.ts';

import type EuiSheet from '../../components/eui-sheet.gts';
import type { EuiSheetField, Pos, RecordId } from '../../core/index.ts';
import type { EuiSheetFieldType } from '../../types.ts';
import type { Rejection } from '../rejections.ts';
import type { CellView } from './types.ts';

export default class SheetCells<T extends object> {
  sheet: EuiSheet<T>;

  constructor(sheet: EuiSheet<T>) {
    this.sheet = sheet;
  }

  /** Texts a type could not read, by cellKey (PACKAGE-DESIGN.md 6, 7.5). */
  @tracked rejections: ReadonlyMap<string, Rejection> = new Map();

  /** The rejection of a cell, unless the owner changed the value since. */
  liveRejection(
    record: T,
    recordId: RecordId,
    fieldId: string
  ): Rejection | undefined {
    const rejection = this.rejections.get(cellKey(recordId, fieldId));
    if (!rejection) return undefined;
    // an inserted record's, until `bindInserted` sees the record
    if (rejection.seenValue === UNSEEN) return rejection;
    return this.sheet.fields.valueEquals(
      fieldId,
      rejection.seenValue,
      valueOf(record, fieldId)
    )
      ? rejection
      : undefined;
  }

  /**
   * After a render with a new `@records`: each rejection on a record the
   * sheet inserted and had not seen takes the value the record arrived
   * with (READINESS.md item 5), so an owner's default (`qty: null`) does
   * not hide it; a later change by the owner still does. A plain write: the
   * rejection was already shown on this render.
   */
  bindInserted(): void {
    let ids: Set<string> | null = null;
    for (const rejection of this.rejections.values()) {
      if (rejection.seenValue === UNSEEN) (ids ??= new Set()).add(rejection.id);
    }
    if (!ids) return;
    const found = findRecords(
      this.sheet.args.records,
      this.sheet.args.getRecordId,
      ids
    );
    for (const rejection of this.rejections.values()) {
      if (rejection.seenValue !== UNSEEN) continue;
      const entry = found.get(rejection.id);
      if (entry) rejection.seenValue = valueOf(entry.record, rejection.fieldId);
    }
  }

  /** `@validate`'s errors of a cell, unless its record changed since the run started. */
  validatedErrors(
    record: T,
    recordId: RecordId,
    fieldId: string
  ): string | string[] | undefined {
    const validation = this.sheet.validate.validation;
    if (!validation) return undefined;
    const id = String(recordId);
    if (validation.records.get(id) !== record) return undefined;
    return validation.errors[id]?.[fieldId];
  }

  cellView(row: number, col: number, fieldId: string): CellView | null {
    const record = this.sheet.rows.recordAt(row);
    const field = this.sheet.fields.visibleFields.find((f) => f.id === fieldId);
    if (record === undefined || !field) return null;
    const view = this.cellViewFor(
      record,
      field,
      this.sheet.selection.isSelected(row, col)
    );
    const drop = this.sheet.uploads.dropPos;
    if (drop && drop.row === row && drop.col === col) view.dropTarget = true;
    // `@currentMatch` (V03 11.1)
    const match = this.sheet.scroll.matchPos;
    if (match && match.row === row && match.col === col) view.match = true;
    // `@cellColor` (v0.4 08): here only, behind the cell's cached view, so
    // it runs once per rendered cell and render (the measured path)
    const mark = this.markOf(record, field);
    if (mark) view.mark = mark;
    return view;
  }

  /** `@cellColor(record, field)` as the bottom bar's class and style; null for none. */
  markOf(
    record: T,
    field: EuiSheetField<T>
  ): { className: string; style: string } | null {
    const cellColor = this.sheet.args.cellColor;
    if (!cellColor) return null;
    const props = colorProps(cellColor(record, field));
    if (!props) return null;
    return {
      className: props.className,
      style: Object.entries(props.style)
        .map(([name, value]) => `${name}: ${value}`)
        .join('; ')
    };
  }

  /** A record's field as a cell shows it: the grid's cells and the expanded record's boxes. */
  cellViewFor(record: T, field: EuiSheetField<T>, selected = false): CellView {
    const ctx = this.sheet.context;
    const type = this.sheet.fields.typeOf(field);
    const value = valueOf(record, field.id);
    const recordId = ctx.getRecordId(record);
    const rejection = this.liveRejection(record, recordId, field.id);
    const pending = this.sheet.resolve.pendingCells.get(
      cellKey(recordId, field.id)
    );
    // a button cell (V03 10.3.1): its press's pending state and error
    const pressable = this.sheet.buttons.pressable(type, field, record);
    const pressing =
      pressable && this.sheet.buttons.isPending(recordId, field.id);
    const pressError = pressable
      ? this.sheet.buttons.errorOf(recordId, field.id)
      : undefined;
    const text =
      pending && pending.text !== null
        ? pending.text
        : rejection
          ? rejection.text
          : type.format(value, field, { record, messages: ctx.messages });
    // a rejected cell shows only its rejection and the owner's errors: the
    // other layers describe the old value (PACKAGE-DESIGN.md 6, 9.4)
    const errors = rejection
      ? mergeErrors(
          rejection.message,
          this.sheet.args.cellErrors?.[String(recordId)]?.[field.id]
        )
      : mergeErrors(
          validateCell(ctx, field, record),
          this.validatedErrors(record, recordId, field.id),
          this.sheet.args.cellErrors?.[String(recordId)]?.[field.id],
          pressError
        );
    return {
      record,
      field,
      type,
      value,
      text,
      // a pending text is shown as text, like a rejected one
      rejected: !!rejection || (!!pending && pending.text !== null),
      errors: pending ? [] : errors,
      selected,
      readOnly: isReadOnly(ctx, field, record),
      pending: !!pending || pressing,
      // an upload's progress (V03 11.4)
      progress: pending?.progress?.fraction,
      link: this.linkOf(type, field, value),
      dropTarget: false,
      pressable,
      disabled: pressable && this.sheet.buttons.isDisabled(field, record)
    };
  }

  /** The text an editor opens with when none was rejected: the type's `editText` (default `format`). */
  editTextOf(record: T, field: EuiSheetField<T>): string {
    const type = this.sheet.fields.typeOf(field);
    const context = { record, messages: this.sheet.context.messages };
    const value = valueOf(record, field.id);
    return type.editText
      ? type.editText(value, field, context)
      : type.format(value, field, context);
  }

  /** `type.link(value)`, when it is a link the sheet opens. */
  linkOf(
    type: EuiSheetFieldType,
    field: EuiSheetField,
    value: unknown
  ): string | undefined {
    return type.link ? safeLink(type.link(value as never, field)) : undefined;
  }

  /** Opens a link in a new tab; only http:, https:, mailto: and tel: (checked again here). */
  openLink(href: string | undefined): boolean {
    const safe = safeLink(href);
    if (!safe) return false;
    window.open(safe, '_blank', 'noopener');
    return true;
  }

  /** A cell component's `@onCommit(value)`, at a grid row. */
  commitCellValue(row: number, col: number, value: unknown): void {
    const pos = { row, col };
    const touched = this.sheet.selection.touchedAt(pos);
    // off a record: row -1, which the core answers with null, as before
    this.sheet.changes.emit(
      commitValue(this.sheet.context, this.sheet.rows.recordPos(pos), value),
      touched
    );
  }

  /** Whether the cell at `pos` opens an editor. */
  canEdit(pos: Pos): boolean {
    const record = this.sheet.rows.recordAt(pos.row);
    const field = this.sheet.fields.visibleFields[pos.col];
    if (record === undefined || !field) return false;
    return (
      !!this.sheet.fields.typeOf(field).editor &&
      !isReadOnly(this.sheet.context, field, record)
    );
  }
}
