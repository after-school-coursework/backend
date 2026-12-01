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


// static middleware: sends the lesson pictures from the images folder
app.use("/images", express.static(path.join(__dirname, "images")));

// if the picture is not found above, the request lands here
app.use("/images", function(request, response) {
  response.status(404).json({ error: "image not found" });
});

// home route, just to check the server is alive
app.get("/", function(request, response) {
  response.send("After school API is running");
});

// GET /lessons - send back every lesson as JSON
app.get("/lessons", async function(request, response) {
  try {
    var lessons = await db.collection("lesson").find({}).toArray();
    response.json(lessons);
  } catch (err) {
    console.log("Error getting lessons: " + err.message);
    response.status(500).json({ error: "Could not get lessons" });
  }
});

// GET /search?q=... - search lessons by topic, location, price or space
app.get("/search", async function(request, response) {
  var searchText = String(request.query.q || "").toLowerCase();

  let collection = await db.collection("lesson");
  let lessons = await collection.find({}).toArray();

  // keep a lesson if any of the four fields contains the search text
  let results = lessons.filter(function(lesson) {
    return lesson.topic.toLowerCase().includes(searchText)
      || lesson.location.toLowerCase().includes(searchText)
      || String(lesson.price).includes(searchText)
      || String(lesson.space).includes(searchText);
  });

  response.send(results);
});

// POST /orders - save a new order
app.post("/orders", async function(request, response) {
  try {
    var order = request.body;

    // make sure the important things are there before saving
    if (!order || !order.name || !order.phone || !order.items || order.items.length === 0) {
      return response.status(400).json({ error: "name, phone and items are required" });
    }

    var result = await db.collection("order").insertOne({
      name: order.name,
      phone: order.phone,
      items: order.items,
      createdAt: new Date()
    });

    response.status(201).json({ message: "order saved", orderId: result.insertedId });
  } catch (err) {
    console.log("Error saving order: " + err.message);
    response.status(500).json({ error: "Could not save order" });
  }
});

// GET /enrolment/:lessonid - number of spaces already bought for one lesson
app.get("/enrolment/:lessonid", async function(request, response) {
  var lessonId = request.params.lessonid;

  var collection = await db.collection("order");
  var orders = await collection.find({}).toArray();

  var total = 0;

  // look at every order
  for (var i = 0; i < orders.length; i++) {
    var items = orders[i].items || [];

    // look at every lesson inside this order
    for (var j = 0; j < items.length; j++) {
      if (items[j].lessonId === lessonId) {
        total = total + items[j].spaces;
      }
    }
  }

  response.send({ lessonId: lessonId, enrolment: total });
});

// GET /teachers - send back every teacher
app.get("/teachers", async function(request, response) {
  var collection = await db.collection("teacher");
  var teachers = await collection.find({}).toArray();
  response.send(teachers);
});

// GET /teachers/:id/lessons - all lessons taught by one teacher
app.get("/teachers/:id/lessons", async function(request, response) {
  var teacherId = request.params.id;

  var teachers = await db.collection("teacher").find({}).toArray();
  var lessons = await db.collection("lesson").find({}).toArray();
  var results = [];

  // find the teacher with this id
  for (var i = 0; i < teachers.length; i++) {
    if (String(teachers[i]._id) === teacherId) {

      // keep the lessons that are in this teacher's list
      for (var j = 0; j < lessons.length; j++) {
        if (teachers[i].lessonIds.includes(String(lessons[j]._id))) {
          results.push(lessons[j]);
        }
      }
    }
  }

  response.send(results);
});

// PUT /lessons/:id - update any field of a lesson, for example { "space": 3 }
app.put("/lessons/:id", async function(request, response) {
  try {
    var id = request.params.id;
    var changes = request.body;

    // the id from the url must look like a real mongodb id
    if (!ObjectId.isValid(id)) {
      return response.status(400).json({ error: "invalid lesson id" });
    }

    // nothing to update if the body is empty
    if (!changes || Object.keys(changes).length === 0) {
      return response.status(400).json({ error: "nothing to update" });
    }

    var result = await db
      .collection("lesson")
      .updateOne({ _id: new ObjectId(id) }, { $set: changes });

    if (result.matchedCount === 0) {
      return response.status(404).json({ error: "lesson not found" });
    }

    response.json({ message: "lesson updated" });
  } catch (err) {
    console.log("Error updating lesson: " + err.message);
    response.status(500).json({ error: "Could not update lesson" });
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
