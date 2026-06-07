#!/usr/bin/env node

const { Client } = require("pg");
const bcrypt = require("bcryptjs");

async function main() {

  const dbUrl = process.argv[2];

  if (!dbUrl) {
    console.error("Error: Please provide a database connection string as an argument.");
    console.error("Usage: node db/populatedb.js <database-connection-string>");
    process.exit(1); 
  }

  console.log("Seeding database...");

  // 1. Generate a real bcrypt hash for the dummy password
  // Using hashSync ensures it's ready to be cleanly injected into the SQL string
  const dummyHashedPassword = bcrypt.hashSync("password123", 10);

  // 2. Define the SQL structure using template literals to inject the hash
  const SQL = `
  CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(60) NOT NULL,
    is_member BOOLEAN DEFAULT false,
    is_admin BOOLEAN DEFAULT false
  );

  CREATE TABLE IF NOT EXISTS posts (
    post_id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    post_title TEXT NOT NULL,
    post_content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  -- Insert 5 dummy users using the generated hash
  INSERT INTO users (first_name, last_name, username, password,is_member,is_admin)
  VALUES 
    ('Alice', 'Smith', 'alice_s', '${dummyHashedPassword}',DEFAULT,DEFAULT),
    ('Bob', 'Jones', 'bob_j', '${dummyHashedPassword}',DEFAULT,DEFAULT),
    ('Charlie', 'Brown', 'charlie_b', '${dummyHashedPassword}',DEFAULT,DEFAULT),
    ('Diana', 'Prince', 'diana_p', '${dummyHashedPassword}',DEFAULT,DEFAULT),
    ('Evan', 'Wright', 'evan_w', '${dummyHashedPassword}',DEFAULT,DEFAULT)
  ON CONFLICT (username) DO NOTHING;

  -- Insert 5 dummy posts mapping to the created users (IDs 1 through 5)
  INSERT INTO posts (user_id, post_title, post_content)
  VALUES 
    (1, 'Getting Started with Node.js', 'Node.js is a powerful JavaScript runtime built on Chromes V8 motor.'),
    (2, 'Mastering Express', 'Express makes routing and middleware management in Node incredibly easy.'),
    (3, 'SQL vs NoSQL', 'Choosing between relational and non-relational databases depends entirely on your project scope.'),
    (4, 'Securing Passwords with Bcrypt', 'Never store plain text passwords. Always use salt rounds to hash them safely.'),
    (5, 'The Power of PostreSQL', 'Postgres offers robust features like relational integrity, indexing, and JSON support.')
  ON CONFLICT DO NOTHING;
  `;

  const client = new Client({
    connectionString: dbUrl
  });

  try {
    await client.connect();
    await client.query(SQL);
    console.log("5 users and 5 posts successfully created and seeded!");
  } catch (error) {
    console.error("Error during seeding:", error);
  } finally {
    await client.end();
    console.log("Connection closed.");
  }
}

main();