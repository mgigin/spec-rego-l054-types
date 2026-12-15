// L054-types: is_array, is_boolean, is_null, is_number, is_object, is_set, is_string, type_name
// (DESIGN.md "Leaves"). Expected outcomes are OPA v1.23.0's.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rego } from '../src/index.js';

const bound = (query, extra = {}) => JSON.parse(rego({ query, ...extra })).map((row) => row.bindings?.x);
const value = (expr, extra) => bound(`x := ${expr}`, extra);

// One value of each Rego type, with the type_name OPA gives it.
const SAMPLES = [
  ['null', 'null'],
  ['true', 'boolean'],
  ['false', 'boolean'],
  ['0', 'number'],
  ['-42.0', 'number'],
  ['1e100', 'number'],
  ['""', 'string'],
  ['"hello"', 'string'],
  ['[]', 'array'],
  ['[1, "a", null]', 'array'],
  ['{}', 'object'],
  ['{"a": 1, [1]: {2}}', 'object'],
  ['set()', 'set'],
  ['{1, 2}', 'set'],
];
const PREDICATES = ['is_array', 'is_boolean', 'is_null', 'is_number', 'is_object', 'is_set', 'is_string'];

test('type_name names every type', () => {
  for (const [expr, name] of SAMPLES) assert.deepEqual(value(`type_name(${expr})`), [name], expr);
});

test('each is_* holds for its own type and no other', () => {
  for (const [expr, name] of SAMPLES) {
    for (const pred of PREDICATES) {
      assert.deepEqual(value(`${pred}(${expr})`), [pred === `is_${name}`], `${pred}(${expr})`);
    }
  }
});

test('near misses: empty and nested collections keep their own type', () => {
  assert.deepEqual(value('is_object(set())'), [false]);
  assert.deepEqual(value('is_set({})'), [false]);
  assert.deepEqual(value('is_array({})'), [false]);
  assert.deepEqual(value('is_object([])'), [false]);
  assert.deepEqual(value('type_name([{"a": {1}}])'), ['array']);
  assert.deepEqual(value('type_name({"a": [1]})'), ['object']);
  assert.deepEqual(value('type_name({{1: 2}})'), ['set']);
  assert.deepEqual(value('is_string("null")'), [true]);
  assert.deepEqual(value('is_null("null")'), [false]);
  assert.deepEqual(value('is_boolean(0)'), [false]);
  assert.deepEqual(value('is_number("1")'), [false]);
});

test('the output-argument form binds the answer', () => {
  assert.deepEqual(bound('is_array([1], x)'), [true]);
  assert.deepEqual(bound('is_array({1}, x)'), [false]);
  assert.deepEqual(bound('type_name({"a": 1}, x)'), ['object']);
  assert.deepEqual(bound('type_name(null, x)'), ['null']);
});

test('a false answer does not hold as an expression, a true one does', () => {
  assert.deepEqual(bound('is_number("a"); x := 1'), []);
  assert.deepEqual(bound('is_number(1); x := 1'), [1]);
  assert.deepEqual(bound('is_null(false); x := 1'), []);
  assert.deepEqual(bound('type_name(1) == "number"; x := 1'), [1]);
});

test('documents of every type, and undefined operands stay undefined', () => {
  const input = '{"n":null,"b":false,"num":1.50,"s":"x","a":[],"o":{}}';
  assert.deepEqual(value('type_name(input.n)', { input }), ['null']);
  assert.deepEqual(value('is_boolean(input.b)', { input }), [true]);
  assert.deepEqual(value('is_number(input.num)', { input }), [true]);
  assert.deepEqual(value('is_string(input.s)', { input }), [true]);
  assert.deepEqual(value('is_array(input.a)', { input }), [true]);
  assert.deepEqual(value('is_object(input.o)', { input }), [true]);
  assert.deepEqual(value('is_set(input.o)', { input }), [false]);
  assert.deepEqual(value('type_name(input.missing)', { input }), []);
  assert.deepEqual(value('is_null(input.missing)', { input }), []);
  assert.deepEqual(value('is_array(data.missing)'), []);
});

test('no operand type errors, strict or not', () => {
  for (const [expr] of SAMPLES) {
    for (const pred of PREDICATES) assert.equal(value(`${pred}(${expr})`, { strict: true }).length, 1);
    assert.equal(value(`type_name(${expr})`, { strict: true }).length, 1);
  }
});

test('in rules, guarding and filtering', () => {
  const p = (module, extra = {}) => JSON.parse(rego({ modules: [module], query: 'data.test.p = x', ...extra }))
    .map((row) => row.bindings?.x);
  assert.deepEqual(p('package test\np contains x if { x := [1, "a", null, true][_]; is_string(x) }\n'), [['a']]);
  assert.deepEqual(p('package test\np := type_name(input) if { is_object(input) }\n', { input: '{"a":1}' }), ['object']);
  assert.deepEqual(p('package test\np := type_name(input) if { is_object(input) }\n', { input: '[1]' }), []);
});
