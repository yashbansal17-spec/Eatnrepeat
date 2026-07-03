const mongoose = require("mongoose");

const connectDatabase = () => {
  mongoose
    .connect(process.env.MONGO_URI)
    .then((con) => {
      console.log("✅ MongoDB Connected");
      console.log("HOST:", con.connection.host);
      console.log("DATABASE:", con.connection.name);
    })
    .catch((err) => {
      console.log("❌ MongoDB Connection Error:");
      console.log(err.message);
    });
};

module.exports = connectDatabase;