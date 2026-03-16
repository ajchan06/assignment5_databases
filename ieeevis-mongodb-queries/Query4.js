/**
 * Query4: Who are the top 10 people that got more retweets on average,
 *         after tweeting more than 3 times?
 *
 * Steps:
 *  1. Exclude retweets themselves (we only want original tweets so we measure
 *     how many times each original tweet was retweeted via `retweet_count`).
 *  2. Group by the author's screen_name.
 *  3. Keep only authors with more than 3 tweets.
 *  4. Compute average retweet_count per author.
 *  5. Sort descending and take the top 10.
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
        // Consider only original tweets (not retweets)
        { $match: { retweeted_status: { $exists: false } } },

        // Group by the tweeting user
        {
          $group: {
            _id: "$user.screen_name",
            tweet_count: { $sum: 1 },
            avg_retweets: { $avg: "$retweet_count" },
          },
        },

        // Only users who tweeted more than 3 times
        { $match: { tweet_count: { $gt: 3 } } },

        { $sort: { avg_retweets: -1 } },
        { $limit: 10 },

        {
          $project: {
            _id: 0,
            screen_name: "$_id",
            tweet_count: 1,
            avg_retweets: { $round: ["$avg_retweets", 2] },
          },
        },
      ])
      .toArray();

    console.log("Top 10 users by average retweets (with more than 3 tweets):");
    results.forEach((r, i) => {
      console.log(
        `  ${i + 1}. @${r.screen_name} — avg retweets: ${r.avg_retweets} (${r.tweet_count} tweets)`
      );
    });
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.close();
  }
}

main();
