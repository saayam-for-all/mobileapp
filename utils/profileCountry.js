const countries = require("./country-codes-en.json");

const countryOptions = Object.entries(countries).map(([value, label]) => ({
  label,
  value,
}));

const codes = new Map();
for (const { label, value } of countryOptions) {
  codes.set(value.toLowerCase(), value);
  codes.set(label.toLowerCase(), value);
}

function countryValue(saved) {
  if (!saved || !saved.trim()) return "";
  return codes.get(saved.trim().toLowerCase()) ?? saved;
}

function countryName(saved) {
  const code = countryValue(saved);
  return Object.prototype.hasOwnProperty.call(countries, code) ? countries[code] : code;
}

module.exports = { countryOptions, countryValue, countryName };
