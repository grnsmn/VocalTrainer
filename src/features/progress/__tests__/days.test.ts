/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { dayOf, streak, withDay } from '../days';

const NOW = new Date(2027, 0, 1, 21);

describe('dayOf', () => {
	it('uses the local date, also around midnight', () => {
		assert.equal(dayOf(new Date(2026, 11, 5, 0, 1)), '2026-12-05');
		assert.equal(dayOf(new Date(2026, 11, 5, 23, 59)), '2026-12-05');
	});
});

describe('withDay', () => {
	it('adds a day once', () => {
		const days = withDay([], '2026-12-25');
		assert.deepEqual(days, ['2026-12-25']);
		assert.equal(withDay(days, '2026-12-25'), days);
	});
});

describe('streak', () => {
	it('counts back from today, across months and years', () => {
		assert.equal(streak(['2026-12-30', '2026-12-31', '2027-01-01'], NOW), 3);
	});
	it('holds until the end of a day without training', () => {
		assert.equal(streak(['2026-12-30', '2026-12-31'], NOW), 2);
	});
	it('ends after a missed day', () => {
		assert.equal(streak(['2026-12-29', '2026-12-30'], NOW), 0);
		assert.equal(streak(['2026-12-30', '2027-01-01'], NOW), 1);
		assert.equal(streak([], NOW), 0);
	});
});
