/**
 * Query1: How many tweets are not retweets or replies?
 *
 * - A retweet has a `retweeted_status` field (an embedded object).
 * - A reply has a non-null `in_reply_to_status_id` field.
 * We exclude both.
 */

const { MongoClient } = require("mongodb");

const URI = "mongodb://localhost:27017";
const DB_NAME = "ieeevisTweets";
const COLLECTION = "tweet";

async function main() {
  const client = new MongoClient(URI);

  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION);

    const count = await collection.countDocuments({
      retweeted_status: { $exists: false }, // not a retweet
      in_reply_to_status_id: null,          // not a reply
    });

    console.log(`Number of tweets that are NOT retweets or replies: ${count}`);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.close();
  }
}

main();
