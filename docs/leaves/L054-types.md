# L054-types

`is_array`, `is_boolean`, `is_null`, `is_number`, `is_object`, `is_set`, `is_string` and `type_name`
(DESIGN.md "Leaves", wave 3, weight 2, parent L014-collections).

Each builtin takes one operand of any type. The `is_*` family answers whether the operand is the named
type — `false`, never an error, for a value of another type — and `type_name` answers OPA's name of the
operand's type: `null`, `boolean`, `number`, `string`, `array`, `object` or `set`. The catalogue declares
every operand `any`, so no operand type is refused, strict mode included; an undefined operand leaves the
call undefined before the builtin runs, as with every builtin.

The implementation is one reading of `src/core/value.js`: `typeName()` is OPA's `ast.ValueName`, and its
`isArray`/`isBoolean`/`isNumber`/`isObject`/`isSet`/`isString` predicates read the same value
representation, with `is_null` the `v === null` case. So a set is not an object, an empty object is not a
set, `false` is a boolean, and only `null` is null. No shared file is touched: registration is the stub's
own `defineBuiltin` calls in `src/builtins/types.js`, and there is no evaluator stopgap for these names to
retire.
