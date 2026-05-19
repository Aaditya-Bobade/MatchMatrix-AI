require('dotenv').config({quiet: true});
const app = require('./src/app.js');
const connectDb = require('./src/config/db.js');

connectDb();


const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});