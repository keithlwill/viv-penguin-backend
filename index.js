const express = require('express');
const mongoose = require('mongoose');
const cors = require("cors");

// establish mongoDB connection lolz
require("./database/mongoose-setup");

const countRouter = require("./routes/count");
const thoughtsRouter = require("./routes/thoughts");
const peopleRouter = require("./routes/people");

const app = express();
const port = process.env.PORT || 8080;

// Cloud Run sits behind one Google proxy; this makes req.ip the visitor's IP.
app.set("trust proxy", 1);

// Only these websites may call the API from a browser, e.g.
// ALLOWED_ORIGINS=https://vivpenguin.com,https://www.vivpenguin.com
// Unset = any site (handy locally; set it in production).
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);
if (!allowedOrigins.length) {
    console.warn("ALLOWED_ORIGINS is not set: any website can call this API");
}

app.use(express.json());
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true }));

mongoose.connection.once('open', () => {
    console.log("MongoDB database connection established successfully");
});

app.get("/healthz", (req, res) => res.send("ok"));
app.use("/count", countRouter);
app.use("/thoughts", thoughtsRouter);
app.use("/people", peopleRouter);

// Express 5 forwards async errors here.
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send({ error: "something went wrong" });
});

app.listen(port, () => {
    console.log("Server is up on port " + port);
});
