# ieeevis2020 Tweets — MongoDB Assignment

Node.js scripts that query and transform the **ieeevis2020** tweets dataset stored in MongoDB.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| MongoDB | ≥ 6 (local instance on port 27017) |
| mongoimport | included with MongoDB Database Tools |

---

## 1 — Load the Data

```bash
# Download the dataset
curl -O https://johnguerra.co/viz/influentials/ieeevis2020/ieeevis2020Tweets.dump.bz2

# Decompress (macOS/Linux — requires bzip2)
bzip2 -d ieeevis2020Tweets.dump.bz2

# On macOS you can also use: brew install bzip2
# On Windows use 7-Zip or Keka

# Import into MongoDB
mongoimport -h localhost:27017 \
  -d ieeevisTweets \
  -c tweet \
  --file ieeevis2020Tweets.dump
```

---

## 2 — Install Dependencies

```bash
npm install
```

---

## 3 — Run the Queries

Each query is a standalone Node script. Run them individually:

```bash
node Query1.js   # Count of non-retweet, non-reply tweets
node Query2.js   # Top 10 screen names by follower count
node Query3.js   # Person mentioned the most
node Query4.js   # Top 10 by avg retweets (> 3 tweets posted)
node Query5.js   # Migrate users to separate collection
```

Or use the npm shortcuts:

```bash
npm run query1
npm run query2
npm run query3
npm run query4
npm run query5
```

---

## Query Descriptions

### Query1 — Original Tweets Only
Counts tweets where `retweeted_status` does **not** exist (not a retweet) **and** `in_reply_to_status_id` is `null` (not a reply).

### Query2 — Top 10 by Followers
Groups tweets by `user.screen_name`, takes the maximum `user.followers_count` seen per user, sorts descending, and returns the top 10.

### Query3 — Most Mentioned Person
Unwinds the `entities.user_mentions` array across all tweets, groups by `screen_name`, counts occurrences, and returns the most-mentioned user.

### Query4 — Top 10 Average Retweets (> 3 tweets)
Filters out retweets, groups original tweets by author, keeps only authors with more than 3 tweets, computes the average `retweet_count`, and returns the top 10.

### Query5 — Normalize into Two Collections
Creates two new collections:

| Collection | Description |
|------------|-------------|
| `users` | One document per unique user; `_id` = Twitter user id |
| `tweets_only` | All tweets without embedded `user` object; `user_id` field references the `users` collection |

This mirrors a relational database normalization pattern.

---

## Project Structure

```
ieeevis-mongodb-queries/
├── Query1.js        # Count original tweets
├── Query2.js        # Top 10 by followers
├── Query3.js        # Most mentioned person
├── Query4.js        # Top 10 avg retweets
├── Query5.js        # Normalize collections
├── package.json
└── README.md
```

---

## Database Info

| Property | Value |
|----------|-------|
| Host | localhost:27017 |
| Database | `ieeevisTweets` |
| Source collection | `tweet` |
| Created by Query5 | `users`, `tweets_only` |
