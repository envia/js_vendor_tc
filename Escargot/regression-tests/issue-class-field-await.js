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

// A class field initializer takes no await or yield expression, even in
// an async function or a generator; computed keys still do.

assertThrows("async function f() { class C { x = await 1; } }", SyntaxError);
assertThrows("async function f() { class C { static x = await 1; } }", SyntaxError);
assertThrows("async () => { class C { x = await 1; } }", SyntaxError);
assertThrows("function* g() { class C { x = yield 1; } }", SyntaxError);
assertThrows("function* g() { class C { static x = yield; } }", SyntaxError);

var await = 3;
let seenAwait;
async function awaitAsIdentifier() {
    class C { x = await; }
    seenAwait = new C().x;
}
awaitAsIdentifier();
assert(seenAwait === 3);

function* yieldInComputedKey() {
    class C { [yield "k"] = 2; }
    return new C().k;
}
const iterator = yieldInComputedKey();
assert(iterator.next().value === "k");
assert(iterator.next("k").value === 2);

class D { x = async () => await 4; }
assert(new D().x() instanceof Promise);
