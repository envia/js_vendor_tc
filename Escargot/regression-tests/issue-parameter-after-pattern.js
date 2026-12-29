/* Copyright 2026-present Samsung Electronics Co., Ltd. and other contributors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// A function does not initialize parameters that it never uses. An unused
// name in a pattern must not count for the parameter after the pattern.

const functions = [
    ([], i) => i,
    ({}, i) => i,
    ([a, b], i) => i,
    ({ a, b }, i) => i,
    ([a, ...b], i) => i,
    ({ a, ...b }, i) => i,
    ([a, { b }], i) => i,
    ([a, b = 1], i) => i,
    ([a, b] = [], i) => i,
    ([a, b], ...i) => i[0],
    ([a, b], i) => { return i; },
    ([a, b], i) => (() => i)(),
    ([a, b], i, c = i) => c,
    function ([a, b], i) { return i; },
    { method([a, b], i) { return i; } }.method,
    class { static method([a, b], i) { return i; } }.method,
    (...args) => new (class { constructor([a, b], i) { this.i = i; } })(...args).i,
    (...args) => (function* ([a, b], i) { yield i; })(...args).next().value,
    (...args) => { let r; (async ([a, b], i) => { r = i; })(...args); return r; },
    new Function("[a, b]", "i", "return i"),
];

for (const f of functions) {
    assert(f([1, 2], 7) === 7);
}

// callbacks that leave a name unused
assert(Object.entries({ x: 1, y: 2 }).map(([key, value], i) => key + i).join() === "x0,y1");
assert([[1, 2], [3, 4]].reduce((sum, [a, b], i) => sum + a + i, 0) === 5);

// The check covers functions with up to 16 names.
assert((([a, b, c, d, e, f, g, h, i, j, k, l, m, n, o], p) => p)([], 7) === 7);
assert((([a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p], q) => q)([], 7) === 7);
for (const count of [15, 16, 17, 40]) {
    const f = eval("(" + "[], ".repeat(count) + "i) => i");
    assert(f(...Array(count).fill([]), 7) === 7);
}

// A var with the name of a parameter starts with a copy of its value.
function* copyAfterPattern([a, b] = [], i) {
    var i;
    yield b;
}
assert(copyAfterPattern([1, 2], 7).next().value === 2);

function* copyAfterDefault(a = 1, i) {
    var i;
    yield a;
}
assert(copyAfterDefault(undefined, 7).next().value === 1);
