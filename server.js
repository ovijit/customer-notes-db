const express = require("express");
const cors = require("cors");
const { run, all } = require("./database");

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Customer Notes Database API is running",
  });
});

// Add customer
app.post("/customers", async (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      error: "Name and email are required",
    });
  }

  try {
    const result = await run(
      "INSERT INTO customers (name, email) VALUES (?, ?)",
      [name, email]
    );

    res.status(201).json({
      message: "Customer added",
      id: result.id,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Get all customers
app.get("/customers", async (req, res) => {
  try {
    const customers = await all("SELECT * FROM customers ORDER BY id DESC");
    res.json(customers);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Add note for a customer
app.post("/customers/:id/notes", async (req, res) => {
  const customerId = req.params.id;
  const { note } = req.body;

  if (!note) {
    return res.status(400).json({
      error: "Note is required",
    });
  }

  try {
    const result = await run(
      "INSERT INTO notes (customer_id, note) VALUES (?, ?)",
      [customerId, note]
    );

    res.status(201).json({
      message: "Note added",
      id: result.id,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Get notes for one customer
app.get("/customers/:id/notes", async (req, res) => {
  const customerId = req.params.id;

  try {
    const notes = await all(
      "SELECT * FROM notes WHERE customer_id = ? ORDER BY id DESC",
      [customerId]
    );

    res.json(notes);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Get all notes with customer names
app.get("/notes", async (req, res) => {
  try {
    const notes = await all(`
      SELECT 
        notes.id,
        notes.note,
        notes.created_at,
        customers.name AS customer_name,
        customers.email AS customer_email
      FROM notes
      JOIN customers ON notes.customer_id = customers.id
      ORDER BY notes.id DESC
    `);

    res.json(notes);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// Delete customer
app.delete("/customers/:id", async (req, res) => {
  const customerId = req.params.id;

  try {
    await run("DELETE FROM customers WHERE id = ?", [customerId]);

    res.json({
      message: "Customer deleted",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});