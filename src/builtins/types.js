// L054-types: is_array, is_boolean, is_null, is_number, is_object, is_set, is_string, type_name. Its row is in
// DESIGN.md "Leaves".
//
// OPA's type builtins (topdown/builtins.go: builtinIsArray and its siblings, builtinTypeName) each read the type
// of their one operand: the is_* family answers whether it is the named type, and type_name answers the type's
// name. The catalogue declares every operand `any` and the result boolean (string for type_name), so no operand
// type is refused and none of these ever throws: a value of another type is simply `false`, never an error, and
// an undefined operand never reaches here (the evaluator leaves the call undefined first). core/value.js's
// typeName() is OPA's ast.ValueName and its is* predicates read the same representation (DESIGN.md "Values"), so
// each builtin is one reading of them: a set is not an object, an array is not a set, `false` is a boolean, and
// only `null` is null.

import { defineBuiltin } from '../core/registry.js';
import { isArray, isBoolean, isNumber, isObject, isSet, isString, typeName } from '../core/value.js';

defineBuiltin('is_array', { fn: ([v]) => isArray(v) });
defineBuiltin('is_boolean', { fn: ([v]) => isBoolean(v) });
defineBuiltin('is_null', { fn: ([v]) => v === null });
defineBuiltin('is_number', { fn: ([v]) => isNumber(v) });
defineBuiltin('is_object', { fn: ([v]) => isObject(v) });
defineBuiltin('is_set', { fn: ([v]) => isSet(v) });
defineBuiltin('is_string', { fn: ([v]) => isString(v) });
defineBuiltin('type_name', { fn: ([v]) => typeName(v) });
