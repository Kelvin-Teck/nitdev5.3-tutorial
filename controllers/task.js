
const { Op } = require("sequelize");
const Task = require("../models/task");

const getAllTasks = async (req, res) => {
  try {
      const { status } = req.query;
      console.log(status)
    if (status) {
        const allTaskByStatus = await Task.findAll({
            where: { status },
            order:[ ['createdAt', 'ASC']]
        });

     return res
        .status(200)
        .json({ message: "All Tasks retrieved successfully", data: allTaskByStatus});
    }

    const alltask = await Task.findAll({});

    return res
      .status(200)
      .json({ message: "All Tasks retrieved successfully", data: alltask });
  } catch (error) {
    return res.status(500).json({ message: "Error" + error.message });
  }
};


const getATask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findByPk(id);

    return res
      .status(200)
      .json({ message: "All Tasks retrieved successfully", data: task });
  } catch (error) {
    return res.status(500).json({ message: "Error" + error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, dueDate, assigneeId } = req.body;

    await Task.create({ title, description, dueDate, userId, assigneeId });

    return res.status(200).json({ message: "New Task created successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Error" + error.message });
  }
};

module.exports = {
    getAllTasks,
    getATask,
    createTask
}