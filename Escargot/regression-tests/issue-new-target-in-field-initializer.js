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


// Samsung/escargot#XXXX
// The classes are at the top level of the script on purpose: new.target in a
// field initializer was already accepted inside a function.
class TopLevel {
    static s = new.target;
    static t = typeof new.target;
    static #p = new.target;
    static p = this.#p;
    f = new.target;
    g = (() => new.target)();
    static { this.inBlock = new.target; }
}
assert(TopLevel.s === undefined);
assert(TopLevel.t === "undefined");
assert(TopLevel.p === undefined);
assert(TopLevel.hasOwnProperty("inBlock") && TopLevel.inBlock === undefined);
assert(new TopLevel().f === undefined);
assert(new TopLevel().g === undefined);

var Expression = class {
    static list = [new.target];
    method = function () { return new.target; };
};
assert(Expression.list.length === 1 && Expression.list[0] === undefined);
var method = new Expression().method;
assert(method() === undefined);
assert(new method() === method);

assert((0, eval)("class InEval { static s = typeof new.target; } InEval.s") === "undefined");

// new.target stays a syntax error where neither a function nor a field
// initializer encloses it.
function assertSyntaxError(source) {
    assertThrows(function () { (0, eval)(source); }, SyntaxError);
}
assertSyntaxError("new.target");
assertSyntaxError("class X { [new.target] = 1; }");
assertSyntaxError("class X { static [new.target] = 1; }");
assertSyntaxError("class X { [new.target]() {} }");
assertSyntaxError("class X extends (new.target, Object) {}");
assertSyntaxError("class X { f = 1; } new.target;");
assertSyntaxError("class X { static f = 1; } new.target;");
