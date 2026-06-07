const express = require("express");
const path = require("node:path");
const session = require("./config/session");
const passport = require("passport");
const indexRouter = require("./routes");
const assetsPath = path.join(__dirname, "public");
const app = express();

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));

app.use(express.static(assetsPath));

app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use(session);
require("./config/passport");
app.use(passport.session());

app.use((req, res, next) => {
  // 1. Attach a custom .flash() method to the request object
  req.flash = (key, value) => {
    // If a value is passed, we are WRITING data to the session
    if (value) {
      if (!req.session.myFlash) req.session.myFlash = {};
      req.session.myFlash[key] = value;
    } 
    // If no value is passed, we are READING and WIPING data
    else {
      if (!req.session.myFlash || !req.session.myFlash[key]) return [];
      
      const data = req.session.myFlash[key];
      delete req.session.myFlash[key]; // The "Self-Destruct" mechanism!
      return [data]; // Return as an array to match connect-flash behavior
    }
  };
  next();
});

app.use(indexRouter);

app.all('/{*splat}', (req, res) => {
  res.status(404).send("Page not found!");
});

app.use((err, req, res, next) => {
  console.error("Global Error caught:", err.stack);
  res.status(500).send("Something broke on our end!");
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT,()=>console.log("Server started at PORT",PORT));
server.on("error",(err)=>console.error(err));