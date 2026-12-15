const express = require("express");
const mongoose = require("mongoose");
const Thoughts = require("../models/thoughts.model");
const rateLimit = require("../rateLimit");
const router = new express.Router();

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

// Newest-first thoughts, one page at a time.
//   GET /thoughts                 -> newest page
//   GET /thoughts?before=<_id>    -> the page after that thought
//   GET /thoughts?limit=<n>       -> page size (max 200)
// Still returns a plain array, so the old frontend keeps working.
// Paging by _id (not skip/offset) keeps every page equally fast, however deep you go.
router.get("/", async (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
    const filter = {};
    if (req.query.before) {
        if (!mongoose.isValidObjectId(req.query.before)) {
            return res.status(400).send({ error: "invalid 'before' cursor" });
        }
        filter._id = { $lt: req.query.before };
    }
    const ret = await Thoughts.find(filter).sort({ _id: -1 }).limit(limit).lean();
    res.send(ret);
});

// When someone thinks about Viv, push that to db (one per second per visitor).
// This is also what the total counts.
router.post("/", rateLimit({ windowMs: 1000 }), async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!name) {
        return res.status(400).send({ error: "name is required" });
    }
    const ret = new Thoughts({ name, time: Date.now() });
    await ret.save();
    res.status(200).send(ret.time);
});

module.exports = router;
