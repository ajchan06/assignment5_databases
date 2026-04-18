# MongoDB Tweet Analytics Engine (Node.js)

## Overview
This project implements a MongoDB-based data analytics engine using Node.js to analyze and transform the IEEE VIS 2020 tweets dataset.

It demonstrates how large-scale semi-structured data can be queried, aggregated, and normalized using MongoDB’s aggregation framework, while simulating real-world data engineering workflows.

---

## Key Features
- Aggregation pipelines for large-scale tweet analysis
- Complex filtering (retweets, replies, mentions)
- Ranking and top-k queries
- Data transformation and normalization
- Separation of embedded documents into relational-style collections
- Integration-ready for downstream systems (e.g., Redis)

---

## Dataset
- Source: IEEE VIS 2020 Tweets Dataset  
- Database: ieeevisTweets  
- Collection: tweet  

---

## Setup

### 1. Download and Load Dataset

Run the following commands:

curl -O https://johnguerra.co/viz/influentials/ieeevis2020/ieeevis2020Tweets.dump.bz2  
bzip2 -d ieeevis2020Tweets.dump.bz2  

mongoimport -h localhost:27017 -d ieeevisTweets -c tweet --file ieeevis2020Tweets.dump  

---

### 2. Install Dependencies

npm install  

---

## Running the Queries

node Query1.js  
node Query2.js  
node Query3.js  
node Query4.js  
node Query5.js  

Or using npm scripts:

npm run query1  
npm run query2  
npm run query3  
npm run query4  
npm run query5  

---

## Query Breakdown

### Query 1 — Original Tweets Only
Counts tweets that are:
- Not retweets (retweeted_status does not exist)
- Not replies (in_reply_to_status_id = null)

---

### Query 2 — Top 10 Users by Followers
- Groups by user.screen_name  
- Uses max follower count per user  
- Sorts and returns top 10  

---

### Query 3 — Most Mentioned User
- Unwinds entities.user_mentions  
- Groups and counts mentions  
- Returns most mentioned user  

---

### Query 4 — Top 10 by Average Retweets
- Filters original tweets only  
- Groups by user  
- Computes average retweets  
- Filters users with more than 3 tweets  
- Returns top 10  

---

### Query 5 — Data Normalization

Creates two new collections:

users  
- Stores unique user documents  
- _id = user.id  

tweets_only  
- Stores tweets without embedded user object  
- Uses user_id as reference  

Key transformations:
- Removes nested user object  
- Deduplicates users  
- Introduces reference-based structure  

---

## Project Structure

mongodb-tweet-analytics-engine/
├── Query1.js  
├── Query2.js  
├── Query3.js  
├── Query4.js  
├── Query5.js  
├── package.json  
└── README.md  

---

## Key Concepts Demonstrated
- MongoDB aggregation pipelines  
- Filtering and projection  
- Array processing (unwind)  
- Grouping and ranking  
- Data normalization (NoSQL to relational-style design)  
- Data engineering workflows  

---

## What I Learned
- Processing large-scale JSON datasets with MongoDB  
- Designing efficient aggregation pipelines  
- Transforming nested data into structured formats  
- Building scalable data workflows  
- Preparing data for systems like Redis  

---

## Future Improvements
- Stream data into Redis for real-time analytics  
- Add backend API (Node.js / Express)  
- Add indexing for performance  
- Build visualization dashboard  

---

## Tech Stack
- Node.js  
- MongoDB  
- JavaScript  

---

## Author
Anthony Chan  
Computer Science, Northeastern University  
