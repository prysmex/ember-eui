/** Number display, editor texts, typed dates and pasted values (closer to Airtable). */
import { module, test } from 'qunit';

import {
  builtInFieldTypes,
  createMessages,
  pasteMatrix,
  planPaste,
  summarize,
  summarizeCells
} from '#src/core/index.ts';

import type {
  CopiedCell,
  EuiSheetField,
  SheetContext
} from '#src/core/index.ts';

interface Row {
  id: string;
  [key: string]: unknown;
}

const messages = createMessages();
const context = { record: undefined, messages };

const ctx = (fields: EuiSheetField<Row>[], records: Row[]) =>
  ({
    fields,
    records,
    types: builtInFieldTypes,
    messages,
    getRecordId: (record: Row) => record.id
  }) as SheetContext<Row>;

const parse = (type: string, text: string, field: object = {}) => {
  const result = builtInFieldTypes[type]!.parse(
    text,
    { id: 'f', type, ...field } as never,
    { ...context, source: 'paste' }
  );
  return 'value' in result ? result.value : 'error';
};

module('Unit | airtable typing', function () {
  test('AT1 number: no binary noise, real digits kept, precision only shows', function (assert) {
    const type = builtInFieldTypes['number']!;
    const plain = { id: 'n', type: 'number' } as never;
    const two = {
      id: 'n',
      type: 'number',
      precision: 2,
      decimalSeparator: ','
    } as never;
    assert.strictEqual(type.format(0.1 + 0.2, plain, context), '0.3');
    assert.strictEqual(type.format(1.1 * 3, plain, context), '3.3');
    assert.strictEqual(type.format(-0.7 - 0.1, plain, context), '-0.8');
    for (const n of [1234567890123456, 0.1234567890123456, 1.25, 0, 1e21]) {
      assert.strictEqual(type.format(n, plain, context), String(n));
    }
    assert.strictEqual(type.format(3, two, context), '3,00');
    assert.strictEqual(type.format(3.14159, two, context), '3,14');
    assert.strictEqual(type.editText!(3.14159, two, context), '3,14159');
    assert.strictEqual(type.copyText!(3.14159, two, context), '3,14159');
  });

  test('AT2 the text an editor opens with loses nothing', function (assert) {
    for (const [type, value, field] of [
      ['percent', 0.256, {}],
      ['percent', 0.12345, { precision: 1 }],
      ['currency', 12.345, { currency: 'USD', locale: 'en-US' }],
      ['currency', 1234.5, { currency: 'EUR', locale: 'de-DE' }],
      ['number', 2.5678, { precision: 1 }]
    ] as const) {
      const text = builtInFieldTypes[type]!.editText!(
        value,
        { id: 'f', type, ...field } as never,
        context
      );
      assert.strictEqual(parse(type, text, field), value, `${type}: ${text}`);
    }
  });

  test('AT2b a currency editor opens without binary noise', function (assert) {
    assert.strictEqual(
      builtInFieldTypes['currency']!.editText!(
        0.1 + 0.2,
        { id: 'f', type: 'currency', currency: 'USD' } as never,
        context
      ),
      '0.3'
    );
  });

  test('AT3 a sum has no noise, a number average is rounded', function (assert) {
    const field = { id: 'n', type: 'number' } as EuiSheetField<Row>;
    const records = (...ns: number[]) => ns.map((n, i) => ({ id: `r${i}`, n }));
    const c = ctx([field], []);
    const average = (ns: number[], f = field) =>
      summarize(c, records(...ns), f, 'average');
    assert.strictEqual(summarize(c, records(0.1, 0.2), field, 'sum'), '0.3');
    assert.strictEqual(average([1, 1, 2]), '1.3333');
    assert.strictEqual(average([0.001, 0.002, 0.002]), '0.0017');
    assert.strictEqual(
      average([1, 1, 2], { ...field, precision: 1 } as never),
      '1.3'
    );
    assert.strictEqual(
      summarizeCells(
        c,
        { records: records(1, 1, 2), fields: [field] },
        'average'
      ),
      '1.3333'
    );
  });

  test('AT4 dates: two-digit years and month names', function (assert) {
    for (const text of [
      '21/12/26',
      '21-12-2026',
      '21 Dec 2026',
      '21-dic-26',
      '21 dic. 2026',
      'Dec 21, 2026',
      'December 21 2026',
      '21 de diciembre de 2026',
      '21 de Diciembre del 2026'
    ]) {
      assert.strictEqual(parse('date', text), '2026-12-21', text);
    }
    assert.strictEqual(
      parse('date', '12/21/26', { dateOrder: 'mdy' }),
      '2026-12-21'
    );
    assert.strictEqual(parse('date', '01/02/68'), '2068-02-01');
    assert.strictEqual(parse('date', '01/02/69'), '1969-02-01');
    for (const text of [
      '31 feb 2026',
      '21 foo 2026',
      'Dec 2026',
      '21/12',
      '21/12/026',
      'hello'
    ]) {
      assert.strictEqual(parse('date', text), 'error', text);
    }
  });

  test('AT5 dateTime: the same dates, with or without a time', function (assert) {
    const utc = { timeZone: 'utc' };
    for (const [text, time] of [
      ['21/12/26', '00:00'],
      ['21 dic 26', '00:00'],
      ['21/12/26 15:30', '15:30'],
      ['Dec 21, 2026 3:30 pm', '15:30'],
      ['Dec 21, 2026, 3 pm', '15:00'],
      ['21 de diciembre de 2026 15:30', '15:30'],
      ['21.12.2026 15.30', '15:30']
    ] as const) {
      assert.strictEqual(
        parse('dateTime', text, utc),
        `2026-12-21T${time}:00.000Z`,
        text
      );
    }
    assert.strictEqual(parse('dateTime', '21/12/2026 15', utc), 'error');
    assert.strictEqual(parse('dateTime', '21/12/2026 25:00', utc), 'error');
  });

  test('AT6 copied values: files anywhere, links in their field, else the text', function (assert) {
    const files = [{ id: 'f1', name: 'x.pdf', url: 'https://e.com/x.pdf' }];
    const ana = [{ id: 'p2', label: 'Ana' }];
    const search = () => Promise.resolve([]);
    const fields = [
      { id: 'a', type: 'attachment' },
      { id: 'l', type: 'linkedRecord', search },
      { id: 'n', type: 'number' }
    ] as EuiSheetField<Row>[];
    const c = ctx(fields, [{ id: 'r1', a: [], l: [], n: null }]);
    const paste = (col: number, text: string, copied: CopiedCell) =>
      pasteMatrix(c, { row: 0, col }, [[text]], { copied: [[copied]] })!;

    const file = { value: files, type: 'attachment' };
    assert.strictEqual(paste(0, 'x', file).patches[0]!.to, files);
    assert.strictEqual(
      paste(2, 'x', file).rejected.length,
      1,
      'another type reads the text'
    );

    const two = [...files, { ...files[0]!, id: 'f2' }];
    const limited = ctx(
      [{ id: 'a', type: 'attachment', maxFiles: 1 } as EuiSheetField<Row>],
      [{ id: 'r1', a: [] }]
    );
    assert.deepEqual(
      pasteMatrix(limited, { row: 0, col: 0 }, [['x']], {
        copied: [[{ value: two, type: 'attachment' }]]
      })!.patches[0]!.to,
      files,
      'up to maxFiles'
    );

    const link = { value: ana, type: 'linkedRecord' };
    assert.strictEqual(
      paste(1, 'Ana', { ...link, fieldId: 'l' }).patches[0]!.to,
      ana
    );
    assert.strictEqual(
      paste(1, 'Ana', link).rejected.length,
      1,
      'another field or sheet: its ids may mean other records'
    );

    const plan = planPaste(c, { row: 0, col: 1 }, [['Ana']], {
      copied: [[{ ...link, fieldId: 'l' }]]
    });
    assert.strictEqual(plan.pending.length, 0, 'nothing to resolve');
    assert.strictEqual(plan.changeSet!.patches[0]!.to, ana);

    const inserted = pasteMatrix(c, { row: 1, col: 0 }, [['x']], {
      copied: [[file]]
    })!;
    assert.strictEqual(inserted.inserts[0]!.values['a'], files, 'a new record');
  });

  test('AT7 a copied option the target record does not have is left to its text', function (assert) {
    const field = {
      id: 's',
      type: 'singleSelect',
      options: (record: Row) =>
        record['kind'] === 'x' ? [{ value: '1', label: 'One' }] : []
    } as EuiSheetField<Row>;
    const c = ctx(
      [field],
      [
        { id: 'r1', kind: 'x', s: null },
        { id: 'r2', kind: 'y', s: null }
      ]
    );
    const copied = [[{ value: '1', type: 'singleSelect', fieldId: 's' }]];
    const at = (row: number) =>
      pasteMatrix(c, { row, col: 0 }, [['One']], { copied })!;
    assert.strictEqual(at(0).patches[0]!.to, '1');
    assert.strictEqual(at(1).rejected.length, 1);
  });
});
