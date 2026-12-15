// "Keith", "keith", " Kei th " all count as the same person.
const nameKey = (name) => String(name).toLowerCase().replace(/\s+/g, "");

// Same thing, as a MongoDB aggregation expression on the `name` field.
// Removes the usual whitespace characters; $replaceAll needs MongoDB 4.4+.
const nameKeyExpr = [" ", "\t", "\n", "\r"].reduce(
    (input, ch) => ({ $replaceAll: { input, find: ch, replacement: "" } }),
    { $toLower: "$name" }
);

module.exports = { nameKey, nameKeyExpr };
