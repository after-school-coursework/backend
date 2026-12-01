// load the values from the .env file
require("dotenv").config();

var path = require("path");
var express = require("express");
var cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

var app = express();

// let the frontend talk to this server
app.use(cors());

// lets us read JSON data sent in the request body, needed for orders
app.use(express.json());

// logger middleware: prints every request that hits the server
// it runs first, writes one line, then passes the request on with next()
app.use(function(request, response, next) {
  var time = new Date().toISOString();
  console.log(time + " - " + request.method + " " + request.url);
  next();
});

// set up the database client
const client = new MongoClient(process.env.MONGODB_URI);
var db;

// home route, just to check the server is alive
app.get("/", function(request, response) {
  response.send("After school API is running");
});

// GET /lessons - send back every lesson as JSON
app.get("/lessons", async function(request, response) {
  try {
    var lessons = await db.collection("lessons").find({}).toArray();
    response.json(lessons);
  } catch (err) {
    console.log("Error getting lessons: " + err.message);
    response.status(500).json({ error: "Could not get lessons" });
  }
});

// Render gives us a port in process.env.PORT, locally we use 3000
var PORT = process.env.PORT || 3000;

// connect to the database first, then start listening for requests
async function start() {
  try {
    await client.connect();
    db = client.db("afterschool");
    console.log("Connected to MongoDB");

    app.listen(PORT, function() {
      console.log("Server running on port " + PORT);
    });
  } catch (err) {
    console.log("Could not start the server: " + err.message);
  }
}

start();
