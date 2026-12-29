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

// A function in the parameters of another function can use the name of that
// function.

const countdown = function walk(n, next = () => walk(n - 1)) {
    return n ? next() : "done";
};
assert(countdown(3) === "done");

// functions and classes in default values
assert((function f(a = () => f) { return a() === f; })());
assert((function f(a = function () { return f; }) { return a() === f; })());
assert((function f(a = () => () => f) { return a()() === f; })());
assert((function f(a = (b = () => f) => b) { return a()() === f; })());
assert((function f(a = function* () { yield f; }) { return a().next().value === f; })());
assert((function f(a = { get x() { return f; } }) { return a.x === f; })());
assert((function f(a = class { static m() { return f; } }) { return a.m() === f; })());
assert((function f(a = class { static x = f; }) { return a.x === f; })());
assert((function f(a = class { x = f; }) { return new a().x === f; })());
assert((function f(a = class { static { this.x = f; } }) { return a.x === f; })());
assert((function f({ a = () => f }) { return a() === f; })({}));
assert((function f([a = () => f]) { return a() === f; })([]));
assert((function f(a, b = () => typeof f, ...c) { return b() === "function"; })());

// generators and async functions
let result;
assert((function* f(a = () => f) { yield a() === f; })().next().value);
(async function f(a = () => f) { result = a() === f; })();
assert(result);
(async function* f(a = () => f) { result = a() === f ? "ok" : "wrong"; })().next();
assert(result === "ok");

// declarations in blocks
{
    function* f(a = () => f) { yield a() === f; }
    assert(f().next().value);

    async function g(a = () => g) { result = a() === g; }
    g();
    assert(result === true);
}
(function () {
    "use strict";
    if (true) {
        function f(a = () => f) { return a() === f; }
        assert(f());
    }
})();

// The name of a function expression is read-only, also from its parameters.
assert((function f(a = () => { f = 1; return f; }) { return a() === f; })());
assertThrows(() => {
    "use strict";
    (function f(a = () => { f = 1; }) { a(); })();
}, TypeError);

// Lexical declarations of the body do not hide the name from the parameters.
assert((function f(a = () => f) { let f = 1; return typeof a() === "function"; })());
assert((function f(a = () => f) { class f {} return typeof a() === "function" && a() !== f; })());

// also when an eval in an outer function keeps variables out of registers
(function () {
    eval("");
    assert((function f(a = () => f) { return a() === f; })());
})();
