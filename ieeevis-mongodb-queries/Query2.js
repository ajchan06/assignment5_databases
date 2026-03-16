/**
 * Query2: Return the top 10 screen_names by their number of followers.
 *
 * Each tweet embeds a `user` object with:
 *   - user.screen_name
 *   - user.followers_count
 *
 * We group by screen_name, take the max followers_count seen,
 * and sort descending to get the top 10.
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
        {
          $group: {
            _id: "$user.screen_name",
            followers_count: { $max: "$user.followers_count" },
          },
        },
        { $sort: { followers_count: -1 } },
        { $limit: 10 },
        {
          $project: {
            _id: 0,
            screen_name: "$_id",
            followers_count: 1,
          },
        },
      ])
      .toArray();

    console.log("Top 10 screen names by number of followers:");
    results.forEach((r, i) => {
      console.log(`  ${i + 1}. @${r.screen_name} — ${r.followers_count.toLocaleString()} followers`);
    });
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.close();
  }
}

main();
