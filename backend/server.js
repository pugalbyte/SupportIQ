
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { execFile } = require("child_process");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// REQUEST LOGGER
app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});

const Ticket = require("./models/Ticket");
const Article = require("./models/Article");

const ticketRoutes = require("./routes/ticketRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

// TICKET UPDATE
app.put("/api/tickets/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    res.status(200).json({
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// TICKET ROUTES
app.use("/api/tickets", ticketRoutes);

// REVIEW ROUTES
app.use("/api/reviews", reviewRoutes);

// AGENT PERFORMANCE API
app.get("/api/agents/performance", async (req, res) => {
  try {
    const tickets = await Ticket.find();

    const agentNames = [
      ...new Set(
        tickets
          .map((ticket) => ticket.assignedAgent)
          .filter((name) => name && name !== "Unassigned")
      ),
    ];

    const agents = agentNames.map((name) => {
      const assigned = tickets.filter(
        (ticket) => ticket.assignedAgent === name
      );

      const resolved = assigned.filter(
        (ticket) =>
          ticket.status === "Resolved" ||
          ticket.status === "Closed"
      );

      return {
        name,
        tickets: assigned.length,
        resolved: resolved.length,
        open: assigned.length - resolved.length,
        resolutionRate: assigned.length
          ? Math.round(
              (resolved.length / assigned.length) * 100
            )
          : 0,
      };
    });

    res.status(200).json(agents);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// PYTHON ML CLASSIFICATION API
app.post("/api/ai/classify", (req, res) => {
  const { subject = "", description = "" } = req.body;

  if (
    typeof subject !== "string" ||
    typeof description !== "string"
  ) {
    return res.status(400).json({
      message: "Subject and description must be text",
    });
  }

  if (!subject.trim() && !description.trim()) {
    return res.status(400).json({
      message: "Subject or description is required",
    });
  }

  const pythonFile = path.join(
    __dirname,
    "..",
    "ml",
    "classifier.py"
  );

  const ticketText = `${subject} ${description}`;

  execFile(
    "python",
    [pythonFile, ticketText],
    {
      cwd: path.join(__dirname, "..", "ml"),
      timeout: 15000,
      maxBuffer: 1024 * 1024,
    },
    (error, stdout, stderr) => {
      if (error) {
        console.error(
          "Python ML Error:",
          stderr || error.message
        );

        return res.status(500).json({
          message: "Python ML classification failed",
          error: stderr || error.message,
        });
      }

      try {
        const result = JSON.parse(stdout.trim());

        if (result.error) {
          return res.status(500).json(result);
        }

        return res.status(200).json({
          success: true,
          category: result.category,
          confidence: result.confidence,
          method: "Python ML",
        });
      } catch (parseError) {
        return res.status(500).json({
          message: "Invalid response from Python ML",
          error: parseError.message,
        });
      }
    }
  );
});

// ARTICLE - GET ALL
app.get("/api/articles", async (req, res) => {
  console.log("ARTICLE GET API CALLED");

  try {
    const articles = await Article.find().sort({
      createdAt: -1,
    });

    res.status(200).json(articles);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// ARTICLE - CREATE
app.post("/api/articles", async (req, res) => {
  try {
    const article = new Article(req.body);
    const savedArticle = await article.save();

    res.status(201).json(savedArticle);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// ARTICLE - UPDATE
app.put("/api/articles/:id", async (req, res) => {
  try {
    const article = await Article.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    res.status(200).json(article);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// ARTICLE - DELETE
app.delete("/api/articles/:id", async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(
      req.params.id
    );

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    res.status(200).json({
      message: "Article deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// HOME
app.get("/", (req, res) => {
  res.json({
    message: "SupportIQ Backend is Running Successfully!",
  });
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "SupportIQ API is working",
  });
});

// UNKNOWN API ROUTE
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found",
    requestedUrl: req.url,
  });
});

// SERVER START
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log("Python ML API: /api/ai/classify");
      console.log(
        "Agent Performance API: /api/agents/performance"
      );
      console.log(
        `SupportIQ Backend running on port ${PORT}`
      );
    });
  })
  .catch((error) => {
    console.log(
      "MongoDB Connection Error:",
      error.message
    );
  });
