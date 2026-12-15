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

app.use(express.json());
app.use(cors());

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
