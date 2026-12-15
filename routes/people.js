const express = require("express");
const Thoughts = require("../models/thoughts.model");
const router = new express.Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Everyone who has ever thought about Viv, with totals.
//   GET /people          -> everyone, most thoughts first
//   GET /people?q=kei    -> names containing "kei" (case-insensitive)
router.get("/", async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
    const pipeline = [];
    if (q) {
        pipeline.push({ $match: { name: { $regex: escapeRegex(q), $options: "i" } } });
    }
    pipeline.push(
        {
            $group: {
                _id: "$name",
                count: { $sum: 1 },
                first: { $min: "$time" },
                last: { $max: "$time" },
            },
        },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 500 },
        { $project: { _id: 0, name: "$_id", count: 1, first: 1, last: 1 } }
    );
    res.send(await Thoughts.aggregate(pipeline));
});

module.exports = router;
