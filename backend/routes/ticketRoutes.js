
const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");

console.log("SupportIQ Ticket Routes Loaded");

// REQUEST LOGGER
router.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.originalUrl);
  next();
});

// GET ALL TICKETS
router.get("/", async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 });
    res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE TICKET
router.post("/", async (req, res) => {
  try {
    const ticket = new Ticket(req.body);
    const savedTicket = await ticket.save();
    res.status(201).json(savedTicket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET SINGLE TICKET
router.get("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    res.status(200).json(ticket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE TICKET
router.put("/:id", async (req, res) => {
  try {
    console.log("UPDATE ROUTE REACHED:", req.params.id);
    console.log("UPDATE DATA:", req.body);

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    res.status(200).json({
      message: "Ticket updated successfully",
      ticket
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE TICKET
router.delete("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    res.status(200).json({
      message: "Ticket deleted successfully"
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
