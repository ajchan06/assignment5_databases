/**
 * Query5: Separate Users into a different collection.
 *
 * Steps:
 *  1. Create a `users` collection with all unique users extracted from tweets.
 *     Each document is the full `user` sub-object, with `_id` set to the user's
 *     numeric `id` field (already a unique identifier in Twitter's data model).
 *
 *  2. Create a `tweets_only` collection that mirrors the `tweet` collection but:
 *     - Replaces the embedded `user` object with a `user_id` reference field.
 *     - Drops the nested `user` sub-document to avoid duplication.
 *
 * Note: This script is idempotent — running it again will drop and recreate
 *       both target collections so you always get a clean result.
 */

const { MongoClient } = require("mongodb");

const URI = "mongodb://localhost:27017";
const DB_NAME = "ieeevisTweets";

async function main() {
  const client = new MongoClient(URI);

  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db(DB_NAME);
    const tweetsCol = db.collection("tweet");

    // ------------------------------------------------------------------
    // STEP 1 — Build the `users` collection
    // ------------------------------------------------------------------
    console.log("\n--- Step 1: Creating `users` collection ---");

    // Drop existing collection if re-running
    await db.collection("users").drop().catch(() => {});

    // Use aggregation to get one document per unique user id
    await tweetsCol.aggregate([
      {
        $group: {
          _id: "$user.id",          // deduplicate on Twitter user id
          userData: { $first: "$user" }, // keep first occurrence of the user object
        },
      },
      {
        $replaceRoot: {
          // Promote the user object to top level, ensuring _id = user.id
          newRoot: { $mergeObjects: [{ _id: "$_id" }, "$userData"] },
        },
      },
      { $out: "users" },            // write results into the `users` collection
    ]).toArray();

    const userCount = await db.collection("users").countDocuments();
    console.log(`✓ Created 'users' collection with ${userCount.toLocaleString()} unique users.`);

    // ------------------------------------------------------------------
    // STEP 2 — Build the `tweets_only` collection
    // ------------------------------------------------------------------
    console.log("\n--- Step 2: Creating `tweets_only` collection ---");

    await db.collection("tweets_only").drop().catch(() => {});

    // Project out the embedded user object and replace with user_id reference
    await tweetsCol.aggregate([
      {
        $addFields: {
          user_id: "$user.id",   // add a reference field
        },
      },
      {
        $project: {
          user: 0,               // remove the embedded user sub-document
        },
      },
      { $out: "tweets_only" },   // write to the new collection
    ]).toArray();

    const tweetCount = await db.collection("tweets_only").countDocuments();
    console.log(`✓ Created 'tweets_only' collection with ${tweetCount.toLocaleString()} tweets.`);

    // ------------------------------------------------------------------
    // STEP 3 — Verify a sample document from each new collection
    // ------------------------------------------------------------------
    console.log("\n--- Step 3: Sample documents ---");

    const sampleUser = await db.collection("users").findOne({});
    console.log("\nSample user document (fields only):");
    console.log("  Fields:", Object.keys(sampleUser).join(", "));

    const sampleTweet = await db.collection("tweets_only").findOne({});
    console.log("\nSample tweets_only document (fields only):");
    console.log("  Fields:", Object.keys(sampleTweet).join(", "));

    const hasUserField = "user" in sampleTweet;
    const hasUserIdField = "user_id" in sampleTweet;
    console.log(`\n  ✓ 'user' embedded object removed: ${!hasUserField}`);
    console.log(`  ✓ 'user_id' reference present:    ${hasUserIdField}`);

    console.log("\nDone! Collections created:");
    console.log("  • users        — unique user documents, _id = Twitter user id");
    console.log("  • tweets_only  — tweet documents referencing users via user_id");
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.close();
  }
}

main();
