const test = require("node:test");
const assert = require("node:assert/strict");
const countries = require("../utils/country-codes-en.json");
const { countryOptions, countryValue, countryName } = require("../utils/profileCountry");

test("all country names and saved codes round-trip through picker options", () => {
  assert.equal(countryOptions.length, Object.keys(countries).length);
  for (const { label, value } of countryOptions) {
    assert.equal(countries[value], label);
    assert.equal(countryValue(label), value);
    assert.equal(countryValue(value), value);
    assert.equal(countryName(value), label);
  }
});

test("legacy names and mixed-case codes resolve despite whitespace", () => {
  assert.equal(countryValue(" united states "), "US");
  assert.equal(countryValue("in"), "IN");
  assert.equal(countryName("India"), "India");
});

test("missing and unfamiliar data never select an unrelated country", () => {
  assert.equal(countryValue(null), "");
  assert.equal(countryValue(undefined), "");
  assert.equal(countryValue("Unknown region"), "Unknown region");
  assert.equal(countryName("Unknown region"), "Unknown region");
});
