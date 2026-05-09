const express = require("express");
const { exec } = require("child_process");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.use("/dist", express.static(path.join(__dirname, "dist")));
app.use("/assets", express.static(path.join(__dirname, "assets")));

app.post("/explode", (req, res) => {
  res.sendStatus(200);
  // exec("shutdown /s /t 0");
  exec("echo test > test.txt");
});

app.listen(3000, () => {
  console.log("GOD BLESS THIS SERVER!");
});
