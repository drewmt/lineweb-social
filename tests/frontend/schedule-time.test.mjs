import assert from 'node:assert/strict';
import process from 'node:process';
import test from 'node:test';
import {
    localTime,
    localInstants,
} from '../../resources/js/components/social/schedule-time.ts';

function instants(value) {
    return localInstants(value).map((date) => date.toISOString());
}

test('the repeated Athens hour preserves either scheduled instant', () => {
    process.env.TZ = 'Europe/Athens';
    const later = new Date('2027-10-31T01:30:00Z');
    assert.equal(localTime(later), '2027-10-31T03:30');
    assert.deepEqual(instants(localTime(later)), [
        '2027-10-31T00:30:00.000Z',
        '2027-10-31T01:30:00.000Z',
    ]);
    assert.deepEqual(instants('2027-10-31T04:30'), [
        '2027-10-31T02:30:00.000Z',
    ]);
});

test('missing spring minutes and unusable input never roll forward', () => {
    process.env.TZ = 'Europe/Athens';
    assert.deepEqual(instants('2027-03-28T03:15'), []);
    assert.deepEqual(instants('2027-03-28T04:15'), [
        '2027-03-28T01:15:00.000Z',
    ]);
    assert.deepEqual(instants(''), []);
    assert.deepEqual(instants('invalid'), []);
});

test('clock changes do not have to be one hour', () => {
    process.env.TZ = 'Australia/Lord_Howe';
    assert.deepEqual(instants('2027-04-04T01:45'), [
        '2027-04-03T14:45:00.000Z',
        '2027-04-03T15:15:00.000Z',
    ]);
});
