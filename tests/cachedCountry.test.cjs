const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const parser = require("@babel/parser");
const generate = require("@babel/generator").default;
const { countryName } = require("../utils/profileCountry");

// Execute the actual country-loading effects with controlled asynchronous storage.
const source = fs.readFileSync(require.resolve("../screens/MenuScreens/EditPersonal.js"), "utf8");
const ast = parser.parse(source, { sourceType: "module", plugins: ["jsx"] });
const component = ast.program.body.find(node =>
  node.type === "VariableDeclaration" && node.declarations[0].id.name === "EditPersonal"
).declarations[0].init;
const effects = component.body.body
  .filter(node => node.type === "ExpressionStatement" && node.expression.callee?.name === "useEffect")
  .map(node => node.expression.arguments[0])
  .filter(node => generate(node).code.includes("setCountry"))
  .slice(0, 2)
  .map(node => generate(node).code);

async function loadCountries(account, cached, cacheFirst) {
  let resolveStorage;
  let value = "";
  const storage = new Promise(resolve => { resolveStorage = resolve; });
  const context = {
    user: { attributes: { "custom:Country": account } },
    AsyncStorage: { getItem: () => storage },
    PERSONAL_INFO_KEY: "personal_info",
    countryName,
    setCountry: next => { value = next; },
    console: { log: () => {} },
  };
  for (const name of ["Dob", "Gender", "StreetAddress", "StreetAddress2", "City", "State", "ZipCode", "Language"]) {
    context["set" + name] = () => {};
  }
  vm.createContext(context);
  const accountEffect = () => vm.runInContext("(" + effects[0] + ")()", context);
  vm.runInContext("(" + effects[1] + ")()", context);
  if (!cacheFirst) accountEffect();
  resolveStorage(cached === null ? null : JSON.stringify({ country: cached }));
  await storage;
  await new Promise(resolve => setImmediate(resolve));
  if (cacheFirst) accountEffect();
  return value;
}

for (const cacheFirst of [true, false]) {
  for (const cached of ["India", "IN", " in "]) {
    test("cached country normalized with " + JSON.stringify(cached) + ", cacheFirst=" + cacheFirst, async () => {
      assert.equal(await loadCountries("IN", cached, cacheFirst), "India");
    });
  }
  test("missing cached country preserves account, cacheFirst=" + cacheFirst, async () => {
    assert.equal(await loadCountries("JP", null, cacheFirst), "Japan");
  });
  test("conflicting countries preserve existing last-completed behavior, cacheFirst=" + cacheFirst, async () => {
    assert.equal(await loadCountries("JP", "IN", cacheFirst), cacheFirst ? "Japan" : "India");
  });
}

test("unrecognized cached country is preserved", async () => {
  assert.equal(await loadCountries("IN", "Legacy region", false), "Legacy region");
});
