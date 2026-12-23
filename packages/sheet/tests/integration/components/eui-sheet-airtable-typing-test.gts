/** Typing over cells, editor texts and pasted values (closer to Airtable). */
import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { fillIn, render, settled, triggerEvent } from '@ember/test-helpers';

import EuiSheet from '#src/components/eui-sheet.gts';
import { localRecords } from '#src/local-records.ts';
import {
  cell,
  clipboard,
  COL_OFFSET,
  editor,
  focusCell,
  press,
  pressed,
  text,
  type
} from '../../helpers/sheet.ts';

import type { EuiSheetField } from '#src/core/index.ts';

interface Row {
  id: string;
  [key: string]: unknown;
}

const FILES = [{ id: 'f1', name: 'x.pdf', url: 'https://e.com/x.pdf' }];
const search = () => Promise.resolve([]);

const FIELDS = [
  { id: 'name' },
  { id: 'rate', type: 'percent' },
  { id: 'files', type: 'attachment' },
  { id: 'more', type: 'attachment' },
  { id: 'boss', type: 'linkedRecord', search }
] as EuiSheetField<Row>[];

const rows = (): Row[] => [
  {
    id: 'r0',
    name: 'a',
    rate: 0.256,
    files: FILES,
    more: [],
    boss: [{ id: 'p2', label: 'Ana' }]
  },
  { id: 'r1', name: 'b', rate: null, files: [], more: [], boss: [] },
  { id: 'r2', name: 'c', rate: null, files: [], more: [], boss: [] }
];

const getId = (record: { id: string }) => record.id;

function focusedAt(): string {
  const { gridcellVisibleRowIndex: row, gridcellColumnIndex: col } = (
    document.activeElement as HTMLElement
  ).dataset;
  return `${row}:${Number(col) - COL_OFFSET}`;
}

async function renderSheet() {
  const store = localRecords(rows(), { getRecordId: getId });
  await render(
    <template>
      <div style="width: 1100px">
        <EuiSheet
          @records={{store.records}}
          @fields={{FIELDS}}
          @getRecordId={{getId}}
          @onChange={{store.apply}}
          aria-label="Test"
        />
      </div>
    </template>
  );
  return store;
}

async function cut(): Promise<string> {
  const clipboardData = new DataTransfer();
  document.activeElement!.dispatchEvent(
    new ClipboardEvent('cut', {
      clipboardData,
      bubbles: true,
      cancelable: true
    })
  );
  await settled();
  return clipboardData.getData('text/plain');
}

module('Integration | eui-sheet airtable typing', function (hooks) {
  setupRenderingTest(hooks);

  test('AI1 after typing over a cell the arrows save and move', async function (assert) {
    const store = await renderSheet();
    await focusCell(1, 0);
    await type('x');
    await press('ArrowDown');
    assert.strictEqual(editor(), null);
    assert.strictEqual(store.records[1]!['name'], 'x');
    assert.strictEqual(focusedAt(), '2:0');
    await type('y');
    await press('ArrowRight');
    assert.strictEqual(store.records[2]!['name'], 'y');
    assert.strictEqual(focusedAt(), '2:1');
    await type('5');
    await press('ArrowLeft');
    assert.strictEqual(store.records[2]!['rate'], 0.05);
    assert.strictEqual(focusedAt(), '2:0');
  });

  test('AI2 the arrows stay in the text after Enter, F2, a click, or with Shift', async function (assert) {
    await renderSheet();
    await focusCell(1, 0);
    await press('Enter');
    assert.false(await pressed('ArrowLeft'), 'opened with Enter');
    assert.ok(editor());
    await press('Escape');

    await type('x');
    assert.false(await pressed('ArrowLeft', { shiftKey: true }), 'Shift');
    assert.true(await pressed('F2'));
    assert.false(await pressed('ArrowLeft'), 'after F2');
    assert.ok(editor());
    await press('F2');
    await press('ArrowDown');
    assert.strictEqual(editor(), null, 'a second F2 gives them back');

    await type('z');
    await triggerEvent(editor()!, 'mousedown');
    assert.false(await pressed('ArrowLeft'), 'after a click in the text');
    assert.ok(editor());
  });

  test('AI3 the editor opens with every decimal, and an edit keeps them', async function (assert) {
    const store = await renderSheet();
    assert.strictEqual(text(0, 1), '26%');
    await focusCell(0, 1);
    await press('Enter');
    assert.strictEqual(editor()!.value, '25.6%');
    await fillIn(editor()!, '25.7%');
    await press('Enter');
    assert.strictEqual(store.records[0]!['rate'], 0.257);
  });

  test('AI4 files and linked records copied from cells paste, repeat and undo', async function (assert) {
    const store = await renderSheet();
    await focusCell(0, 2);
    const files = await clipboard('copy');
    await focusCell(1, 2);
    await press('ArrowDown', { shiftKey: true });
    await clipboard('paste', files.text);
    assert.deepEqual(store.records[1]!['files'], FILES);
    assert.deepEqual(store.records[2]!['files'], FILES, 'repeated');
    await focusCell(1, 3);
    await clipboard('paste', `${files.text}\r\n`);
    assert.deepEqual(store.records[1]!['more'], FILES, 'another file field');
    await press('Z', { ctrlKey: true });
    assert.deepEqual(store.records[1]!['more'], []);

    await focusCell(0, 4);
    const boss = await clipboard('copy');
    assert.strictEqual(boss.text, 'Ana');
    await focusCell(2, 4);
    await clipboard('paste', boss.text);
    assert.deepEqual(store.records[2]!['boss'], [{ id: 'p2', label: 'Ana' }]);
  });

  test('AI5 a cut moves files; another text on the clipboard is read as text', async function (assert) {
    const store = await renderSheet();
    await focusCell(0, 2);
    const copied = await cut();
    assert.deepEqual(store.records[0]!['files'], []);
    await focusCell(1, 2);
    await clipboard('paste', copied);
    assert.deepEqual(store.records[1]!['files'], FILES);

    await focusCell(2, 2);
    await clipboard('paste', 'https://e.com/other.pdf');
    assert.deepEqual(store.records[2]!['files'], []);
    assert.dom(cell(2, 2)).hasClass('euiSheet__cell--invalid');
  });
});
