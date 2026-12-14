const express = require('express');
const productRouter = require('./routes/product.js');
const userRouter = require('./routes/user.js');
const taskRouter = require('./routes/task.js');
const sequelize = require('./config/db.js');
const dotenv = require('dotenv');
dotenv.config();

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5000;

app.use('/api/product', productRouter);
app.use('/api/auth', userRouter);
app.use('/api/task', taskRouter);

app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    // await sequelize.sync();
    console.log('Database connection established successfully');
  } catch (err) {
    console.log(`There was an error connecting to the database -------- ${err.message}`);
  }
  console.log(`Server is running on port ${PORT}`);
});

// Cehaguy was here
