const express = require("express");
const Thoughts = require("../models/thoughts.model");
const router = new express.Router();

// The total is simply how many thoughts are saved, so it can never drift
// from the list or be inflated on its own.
const total = async () => (await Thoughts.countDocuments()).toString();

router.get("/", async (req, res) => {
    res.send(await total());
});

// Kept so older copies of the frontend still work. Counting now happens when
// a thought is saved (POST /thoughts), so this no longer adds anything.
router.post("/", async (req, res) => {
    res.status(200).send(await total());
});

module.exports = router;
