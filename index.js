require('dotenv').config();
const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

// middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_User}:${process.env.DB_Pass}@cluster1.3bs3agx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const shareMealCollections = client.db('ShareMealDB').collection('ShareMealCollection');
    const requestsCollection = client.db('ShareMealDB').collection('requests');

    // Post data/food
    app.get("/posts", async (req, res) => {
      const result = await shareMealCollections.find().toArray();
      res.send(result)
    })

    app.get('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await shareMealCollections.findOne(query);
      res.send(result);
    })

    app.post("/posts", async (req, res) => {
      const newPost = req.body;
      const result = await shareMealCollections.insertOne(newPost);
      res.send(result);
    })

    // My request data
    app.get("/requests", async (req, res) => {
      const result = await requestsCollection.find().toArray();
      res.send(result);
    })

    app.post("/requests", async (req, res) => {
      const requestData = req.body;
      const result = await requestsCollection.insertOne(requestData);

      // Delete from prior available database
      const deleteResult = await shareMealCollections.deleteOne({ _id: new ObjectId(requestData.foodId) });

      res.send({
        success: result.insertedId,
        deleted: deleteResult.deletedCount,
      });
    })

    // Delete food from database
    app.delete("/posts/:id", async (req, res) => {
      const id = req.params.id;
      const result = await shareMealCollections.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Update food data
    app.put("/posts/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
      const filter = { _id: new ObjectId(id) };
      const updateDoc = { $set: updatedData };
      const result = await shareMealCollections.updateOne(filter, updateDoc);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get("/", (req, res) => {
  res.send("Server is running")
})

app.listen(port, () => {
  console.log(`Server is running at ${port}`)
})