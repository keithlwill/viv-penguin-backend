const mongoose = require("mongoose");

const thoughtSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
    },
    time: {
        type: Date,
        default: Date.now,
    },
});

// Powers the people search / per-person totals.
thoughtSchema.index({ name: 1, time: -1 });

const Thought = mongoose.model("Thoughts", thoughtSchema);
module.exports = Thought;
