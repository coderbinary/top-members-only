const pool = require("../db/pool");
const ExpressSession = require("express-session");
const PgStore = require("connect-pg-simple")(ExpressSession);

const sessionStore = new PgStore({
  pool: pool,
  tableName: "sessions",
  createTableIfMissing: true
})

module.exports = ExpressSession({
  store: sessionStore,
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 30
  }
})