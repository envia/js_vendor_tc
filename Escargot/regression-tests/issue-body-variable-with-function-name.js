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


// If a parameter has a default value, the body of the function has a scope of
// its own. The parameters do not see a variable of the body, not even one with
// the name of the function.

const width = 10;
const box = {
    width(w = width) {
        var width = w * 2;
        return width;
    }
};
assert(box.width() === 20);
assert(box.width(3) === 6);

// In the parameters, the name of a function expression is the function itself.
// The variable starts as undefined.
assert((function f(a = f) { var f; return typeof a === "function" && f === undefined; })());
assert((function f(a = () => f) { var f = 1; return typeof a() === "function" && f === 1; })());
assert((function f(a = typeof f) { function f() {} return a === "function"; })());
assert((function f(a = () => f) { function f() {} return typeof a() === "function" && a() !== f; })());
assert((function f(a = () => f) { for (var f of [1, 2]); return typeof a() === "function" && f === 2; })());
assert((function f(a = () => f) { var { f } = { f: 3 }; return typeof a() === "function" && f === 3; })());
assert((function f(a = () => f) { { var f = 4; } return typeof a() === "function" && f === 4; })());

// a function in a block, which adds a variable to the body
assert((function f(a = () => f) {
    const before = f;
    { function f() { return 5; } }
    return before === undefined && f() === 5 && a() !== f;
})());

// The two bindings do not affect each other.
assert((function f(a = () => { f = 1; return f; }) { var f = 2; return typeof a() === "function" && f === 2; })());
assert((function f(a = () => f) { var f = 1; (() => { f++; })(); return typeof a() === "function" && f === 2; })());
assert((function f(n, a = () => f) { var f = n ? a()(n - 1) + n : 0; return f; })(3) === 6);
assertThrows(() => {
    "use strict";
    (function f(a = () => { f = 1; }) { var f = 2; a(); })();
}, TypeError);

// generators and async functions
let result;
assert((function* f(a = () => f) { var f = 1; yield typeof a() === "function" && f === 1; })().next().value);
(async function f(a = () => f) { var f = 1; result = typeof a() === "function" && f === 1; })();
assert(result);
{
    function* f(a = () => f) { var f = 1; yield typeof a() === "function" && f === 1; }
    assert(f().next().value);
}

// functions that do not bind their name see an outer variable
(function () {
    const outer = 1;
    const o = {
        outer(a = () => outer) { var outer = 2; return a() === 1 && outer === 2; },
        get inner() { return this.outer(); }
    };
    assert(o.outer() && o.inner);
    assert((class { static outer(a = outer) { var outer = 2; return a === 1 && outer === 2; } }).outer());

    function f(a = () => f) { var f = 1; return typeof a() === "function" && f === 1; }
    assert(f());
    const g = function (a = () => g) { var g = 1; return typeof a() === "function" && g === 1; };
    assert(g());
    class C { constructor(a = () => C) { var C = 1; this.ok = typeof a() === "function" && C === 1; } }
    assert(new C().ok);
})();

// a parameter with the name of the function
assert((function f(f, a = () => f) { var f; return f === 1 && a() === 1; })(1));
assert((function f(f, a = () => f) { var f = 2; return f === 2 && a() === 1; })(1));
assert((function f(f) { { function f() {} } return f; })(1) === 1);
assert((function f(f, a = 1) { { function f() {} } return f; })(1) === 1);

// eval in the parameters or in the body
assert((function f(a = () => eval("f")) { var f = 1; return typeof a() === "function" && f === 1; })());
assert((function f(a = () => f) { var f = 1; eval("f = 2"); return typeof a() === "function" && f === 2; })());
assert((function f(a = () => f) { var f = 1; eval("var f = 2"); return typeof a() === "function" && f === 2; })());
assert((function f(a = eval("var f = 5; () => f")) { var f = 6; return a() === 5 && f === 6; })());
