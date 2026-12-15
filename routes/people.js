const express = require("express");
const Thoughts = require("../models/thoughts.model");
const { nameKey, nameKeyExpr } = require("../names");
const router = new express.Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Everyone who has ever thought about Viv, with totals.
// Names are matched ignoring capitals and spaces ("Keith" = "keith" = "kei th");
// each person is shown under the spelling they've used most.
//   GET /people          -> everyone, most thoughts first
//   GET /people?q=kei    -> names containing "kei"
router.get("/", async (req, res) => {
    const q = typeof req.query.q === "string" ? nameKey(req.query.q.slice(0, 100)) : "";
    const pipeline = [{ $addFields: { key: nameKeyExpr } }];
    if (q) {
        pipeline.push({ $match: { key: { $regex: escapeRegex(q) } } });
    }
    pipeline.push(
        // per spelling
        {
            $group: {
                _id: { key: "$key", name: "$name" },
                count: { $sum: 1 },
                first: { $min: "$time" },
                last: { $max: "$time" },
            },
        },
        { $sort: { count: -1, "_id.name": 1 } },
        // per person; the first spelling seen is the most used one
        {
            $group: {
                _id: "$_id.key",
                name: { $first: "$_id.name" },
                count: { $sum: "$count" },
                first: { $min: "$first" },
                last: { $max: "$last" },
            },
        },
        { $sort: { count: -1, name: 1 } },
        { $limit: 500 },
        { $project: { _id: 0, name: 1, count: 1, first: 1, last: 1 } }
    );
    res.send(await Thoughts.aggregate(pipeline));
});

module.exports = router;
