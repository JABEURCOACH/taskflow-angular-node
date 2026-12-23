const router = require("express").Router();
const mongoose = require("mongoose");
const { Task, STATUSES, PRIORITIES } = require("../models/task.model");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);

const EDITABLE = ["title", "description", "status", "priority", "dueDate"];
const pick = (body) =>
  Object.fromEntries(EDITABLE.filter((k) => body && body[k] !== undefined).map((k) => [k, body[k]]));

// GET /api/tasks?status=todo&priority=high&search=report
router.get("/", async (req, res, next) => {
  try {
    const filter = { owner: req.userId };
    const { status, priority, search } = req.query;
    if (status && STATUSES.includes(status)) filter.status = status;
    if (priority && PRIORITIES.includes(priority)) filter.priority = priority;
    if (search) {
      const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: safe, $options: "i" };
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/stats -> { todo, in_progress, done, total }
router.get("/stats", async (req, res, next) => {
  try {
    const rows = await Task.aggregate([
      { $match: { owner: new mongoose.Types.ObjectId(req.userId) } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const stats = { todo: 0, in_progress: 0, done: 0, total: 0 };
    rows.forEach((r) => {
      stats[r._id] = r.count;
      stats.total += r.count;
    });
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const task = await Task.create({ ...pick(req.body), owner: req.userId });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
