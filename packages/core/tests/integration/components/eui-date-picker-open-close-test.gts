import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { click, focus, render, triggerKeyEvent } from '@ember/test-helpers';
import { tracked } from '@glimmer/tracking';

import EuiDatePicker from '#src/components/eui-date-picker.gts';

const input = () =>
  document.querySelector<HTMLInputElement>('input.euiDatePicker')!;
const day = (date: string) =>
  document.querySelector<HTMLButtonElement>(
    `[data-popover-panel] td[data-date="${date}"] > button`
  )!;
const time = (value: string) =>
  document.querySelector<HTMLLIElement>(
    `[data-popover-panel] .react-datepicker__time-list li[data-time="${value}"]`
  )!;
const panel = () => document.querySelector('[data-popover-panel]');

/** What the picker reported, in order. */
function recorder() {
  const calls: string[] = [];

  return {
    calls,
    onOpen: () => calls.push('open'),
    onClose: () => calls.push('close')
  };
}

module(
  'Integration | Component | eui-date-picker onCalendarOpen and onCalendarClose',
  function (hooks) {
    setupRenderingTest(hooks);

    test('a click opens, a pick closes: each called once', async function (assert) {
      const { calls, onOpen, onClose } = recorder();

      await render(
        <template>
          <EuiDatePicker
            @value="2026-11-24"
            @native={{false}}
            @onCalendarOpen={{onOpen}}
            @onCalendarClose={{onClose}}
          />
        </template>
      );

      assert.deepEqual(calls, [], 'nothing on render');

      await click(input());

      assert.ok(panel(), 'the calendar is open');
      assert.deepEqual(calls, ['open']);

      // a second click on the open input changes nothing
      await click(input());

      assert.deepEqual(calls, ['open']);

      await click(day('2026-11-26'));

      assert.notOk(panel(), 'the pick closed it');
      assert.deepEqual(calls, ['open', 'close']);
    });

    test('Escape, Enter and focus leaving each close it, once', async function (assert) {
      const { calls, onOpen, onClose } = recorder();

      await render(
        <template>
          <EuiDatePicker
            @value="2026-11-24"
            @native={{false}}
            @onCalendarOpen={{onOpen}}
            @onCalendarClose={{onClose}}
          />
          <button type="button" data-outside>outside</button>
        </template>
      );

      await click(input());
      await triggerKeyEvent(input(), 'keydown', 'Escape');

      assert.notOk(panel(), 'Escape closed it');

      await triggerKeyEvent(input(), 'keydown', 'ArrowDown');

      assert.ok(panel(), 'ArrowDown opened it again');

      await triggerKeyEvent(input(), 'keydown', 'Enter');

      assert.notOk(panel(), 'Enter closed it');

      await click(input());
      await focus('[data-outside]');

      assert.notOk(panel(), 'focus leaving closed it');
      assert.deepEqual(calls, [
        'open',
        'close',
        'open',
        'close',
        'open',
        'close'
      ]);
    });

    test('with a time list, a day keeps it open; the time closes it', async function (assert) {
      const { calls, onOpen, onClose } = recorder();
      const values: (string | null)[] = [];

      // the app keeps the value, as a form does
      class State {
        @tracked value: string | null = '2026-11-24T15:30:00.000Z';
      }

      const state = new State();
      const onChange = (value: string | null) => {
        values.push(value);
        state.value = value;
      };

      await render(
        <template>
          <EuiDatePicker
            @value={{state.value}}
            @timeZone="utc"
            @showTimeSelect={{true}}
            @native={{false}}
            @onChange={{onChange}}
            @onCalendarOpen={{onOpen}}
            @onCalendarClose={{onClose}}
          />
        </template>
      );

      await click(input());
      await click(day('2026-11-26'));

      assert.ok(panel(), 'still open for the time');
      assert.deepEqual(calls, ['open']);

      await click(time('10:00'));

      assert.notOk(panel());
      assert.deepEqual(calls, ['open', 'close']);
      assert.deepEqual(values, [
        '2026-11-26T15:30:00.000Z',
        '2026-11-26T10:00:00.000Z'
      ]);
    });

    test('inline and the OS picker have no popover: never called', async function (assert) {
      const { calls, onOpen, onClose } = recorder();

      await render(
        <template>
          <div data-inline>
            <EuiDatePicker
              @inline={{true}}
              @value="2026-11-24"
              @onCalendarOpen={{onOpen}}
              @onCalendarClose={{onClose}}
            />
          </div>
          <div data-native>
            <EuiDatePicker
              @native={{true}}
              @value="2026-11-24"
              @onCalendarOpen={{onOpen}}
              @onCalendarClose={{onClose}}
            />
          </div>
        </template>
      );

      await click('[data-inline] td[data-date="2026-11-26"] > button');
      await click('[data-native] input');

      assert.deepEqual(calls, []);
    });
  }
);
