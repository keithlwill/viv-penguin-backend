const express = require("express");
const Count = require("../models/count.model");
const router = new express.Router();

// Grab the total number of thoughts so far
router.get("/", async (req, res) => {
    const ret = await Count.findOne();
    res.send(ret ? ret.count.toString() : "0");
});

// Update total number of thoughts so far.
// Atomic $inc so two clicks at the same moment can't overwrite each other.
router.post("/", async (req, res) => {
    const ret = await Count.findOneAndUpdate(
        {},
        { $inc: { count: 1 } },
        { new: true, upsert: true, sort: { _id: 1 } }
    );
    res.status(200).send(ret.count.toString());
});

module.exports = router;
