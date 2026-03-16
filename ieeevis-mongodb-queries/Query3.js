/**
 * Query3: Who is the person that got the most tweets?
 *
 * "Got the most tweets" means they were mentioned the most across the dataset.
 * Each tweet has an `entities.user_mentions` array where each element has
 * a `screen_name` field.
 *
 * We unwind the mentions array and group by screen_name to find
 * who appears most often as a mention target.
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

    const results = await collection
      .aggregate([
        // Only consider tweets that have at least one mention
        { $match: { "entities.user_mentions": { $exists: true, $not: { $size: 0 } } } },

        // Unwind the user_mentions array so each mention becomes its own document
        { $unwind: "$entities.user_mentions" },

        // Group by mentioned user's screen_name and count occurrences
        {
          $group: {
            _id: "$entities.user_mentions.screen_name",
            mention_count: { $sum: 1 },
          },
        },

        { $sort: { mention_count: -1 } },
        { $limit: 1 },

        {
          $project: {
            _id: 0,
            screen_name: "$_id",
            mention_count: 1,
          },
        },
      ])
      .toArray();

    if (results.length === 0) {
      console.log("No mentions found.");
    } else {
      const top = results[0];
      console.log(
        `The person who got the most tweets (mentions): @${top.screen_name} with ${top.mention_count.toLocaleString()} mentions`
      );
    }
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.close();
  }
}

main();
