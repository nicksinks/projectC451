const express = require('express'); // Import the express library
const router = express.Router(); // Create a Router object
const path = require('path'); // Import the path module
const db = require('../db/connection'); // Import the connection object

// Define the routes
router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

router.get('/appMain', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/appMain.html'));
});

router.get('/employees', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/employees.html'));
});

router.get('/doors', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/doors.html'));
});

router.get('/spotSaver', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/spotSaver.html'));
});
//get all employees by running a SQL select query
router.get('/persons/list', (req, res) => {
    const query = 'SELECT * FROM persons';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Database query error:', err);
            return res.status(500).json({ error: 'Failed to query database' });
        }
        res.json(results);  // Send the results as JSON
    });
});
//add an employee by running a SQL insert query
router.post('/persons/add', (req, res) => {
    const { name, email, department, departmentID, secGroup } = req.body;
    const query = 'INSERT INTO persons (name, email, department, departmentID, secGroup) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [name, email, department, departmentID, secGroup], (err, results) => {
        if (err) {
            console.error('Error adding employee:', err);
            return res.status(500).json({ error: 'Failed to add employee' });
        }
        res.status(201).json({ message: 'Employee added successfully' });
    });
});


//update an employee by running a SQL update query by ID
router.put('/persons/update/:id', (req, res) => {
    const { id } = req.params;
    const { name, email, department, departmentID, secGroup } = req.body;
    const query = 'UPDATE persons SET name = ?, email = ?, department = ?, departmentID = ?, secGroup = ? WHERE id = ?';
    db.query(query, [name, email, department, departmentID, secGroup, id], (err, results) => {
        if (err) {
            console.error('Error updating employee:', err);
            return res.status(500).json({ error: 'Failed to update employee' });
        }
        res.json({ message: 'Employee updated successfully' });
    });
});


//get employee by ID for edit modal (or other application)
router.get('/persons/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM persons WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error querying database:', err);
            return res.status(500).json({ error: 'Failed to query database' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Employee not found' });
        }
        res.json(results[0]);
    });
});

//use the delete statement from the edit modal
router.get('/persons/delete/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM persons WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error deleting employee:', err);
            return res.status(500).json({ error: 'Failed to delete employee' });
        }
        res.json({ message: 'Employee deleted successfully' });
    });
});
// Export the router object


// Update the doors options in the select element
router.get('/doors/list', (req, res) => {
    const query = 'SELECT * FROM doors';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Database query error:', err);
            return res.status(500).json({ error: 'Failed to query database' });
        }
        res.json(results);  // Send the results as JSON
    });
});

router.get('/doors/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM doors WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error querying database:', err);
            return res.status(500).json({ error: 'Failed to query database' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Door not found' });
        }
        res.json(results[0]);
    });
});

router.post('/doors/add', (req, res) => {
    const { doorID, building, secGroup } = req.body;
    const query = 'INSERT INTO doors (doorID, building, secGroup) VALUES (?, ?, ?)';
    db.query(query, [doorID, building, secGroup], (err, results) => {
        if (err) {
            console.error('Error adding door:', err);
            return res.status(500).json({ error: 'Failed to add door' });
        }
        res.status(201).json({ message: 'Door added successfully' });
    });
});

router.post('/doors/update/:id', (req, res) => {
    const { id } = req.params;
    const { doorID, building, secGroup } = req.body;
    const query = 'UPDATE doors SET doorID = ?, building = ?, secGroup = ? WHERE id = ?';
    db.query(query, [doorID, building, secGroup, id], (err, results) => {
        if (err) {
            console.error('Error updating door:', err);
            return res.status(500).json({ error: 'Failed to update door' });
        }
        res.json({ message: 'Door updated successfully' });
    });
});

router.get('/doors/delete/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM doors WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error deleting door:', err);
            return res.status(500).json({ error: 'Failed to delete door' });
        }
        res.json({ message: 'Door deleted successfully' });
    });
});

router.get('/assist', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/chatAssistant.html'));
});

// ===== SpotSaver Routes =====
const emailService = require('../services/emailService');

// GET /spotsaver/status - Get all spots and queue
router.get('/spotsaver/status', (req, res) => {
    const spotsQuery = 'SELECT id, name, is_occupied, occupied_by, occupied_at FROM spots';
    const queueQuery = "SELECT id, name, (email IS NOT NULL AND email != '') AS has_email, joined_at FROM queue ORDER BY joined_at ASC";

    db.query(spotsQuery, (err, spots) => {
        if (err) {
            console.error('Error fetching spots:', err);
            return res.status(500).json({ error: 'Failed to fetch spots' });
        }

        db.query(queueQuery, (err, queue) => {
            if (err) {
                console.error('Error fetching queue:', err);
                return res.status(500).json({ error: 'Failed to fetch queue' });
            }

            res.json({ spots, queue });
        });
    });
});

// POST /spotsaver/claim - Claim a spot
router.post('/spotsaver/claim', (req, res) => {
    const { spotId, name, email } = req.body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const trimmedEmail = typeof email === 'string' ? email.trim() : '';

    if (!spotId || !trimmedName) {
        return res.status(400).json({ error: 'Spot ID and name are required' });
    }
    if (trimmedEmail && !emailService.isValidEmail(trimmedEmail)) {
        return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    // Check if spot is available
    const checkQuery = 'SELECT * FROM spots WHERE id = ? AND is_occupied = FALSE';
    db.query(checkQuery, [spotId], (err, results) => {
        if (err) {
            console.error('Error checking spot availability:', err);
            return res.status(500).json({ error: 'Server error' });
        }

        if (results.length === 0) {
            return res.status(400).json({ error: 'Spot is not available' });
        }

        const spot = results[0];

        // Claim the spot
        const updateQuery = 'UPDATE spots SET is_occupied = TRUE, occupied_by = ?, occupied_at = NOW(), email = ? WHERE id = ?';
        db.query(updateQuery, [trimmedName, trimmedEmail || null, spotId], (err) => {
            if (err) {
                console.error('Error claiming spot:', err);
                return res.status(500).json({ error: 'Server error' });
            }

            if (trimmedEmail) {
                emailService.sendSpotClaimedEmail(trimmedEmail, spot.name)
                    .catch(mailErr => console.error('Email send error:', mailErr));
            }

            res.json({ success: true });
        });
    });
});

// POST /spotsaver/release - Release a spot
router.post('/spotsaver/release', (req, res) => {
    const { spotId } = req.body;
    if (!spotId) {
        return res.status(400).json({ error: 'Spot ID is required' });
    }

    const getSpotQuery = 'SELECT id, name FROM spots WHERE id = ?';
    db.query(getSpotQuery, [spotId], (err, spotResults) => {
        if (err) {
            console.error('Error fetching spot:', err);
            return res.status(500).json({ error: 'Server error' });
        }
        if (spotResults.length === 0) {
            return res.status(404).json({ error: 'Spot not found' });
        }

        const spot = spotResults[0];

        // Release the spot
        const releaseQuery = 'UPDATE spots SET is_occupied = FALSE, occupied_by = NULL, occupied_at = NULL, email = NULL WHERE id = ?';
        db.query(releaseQuery, [spotId], (err) => {
            if (err) {
                console.error('Error releasing spot:', err);
                return res.status(500).json({ error: 'Server error' });
            }

            // Notify the first person in the queue if they provided an email
            const queueQuery = 'SELECT email FROM queue ORDER BY joined_at ASC LIMIT 1';
            db.query(queueQuery, (queueErr, queueResults) => {
                if (queueErr) {
                    console.error('Error fetching queue:', queueErr);
                } else if (queueResults.length > 0 && queueResults[0].email) {
                    emailService.sendSpotAvailableEmail(queueResults[0].email, spot.name)
                        .catch(mailErr => console.error('Email send error:', mailErr));
                }
            });

            res.json({ success: true });
        });
    });
});

// POST /spotsaver/queue - Join queue
router.post('/spotsaver/queue', (req, res) => {
    const { name, email } = req.body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const trimmedEmail = typeof email === 'string' ? email.trim() : '';

    if (!trimmedName) {
        return res.status(400).json({ error: 'Name is required' });
    }
    if (trimmedEmail && !emailService.isValidEmail(trimmedEmail)) {
        return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    const query = 'INSERT INTO queue (name, email) VALUES (?, ?)';
    db.query(query, [trimmedName, trimmedEmail || null], (err, results) => {
        if (err) {
            console.error('Error joining queue:', err);
            return res.status(500).json({ error: 'Server error' });
        }
        res.json({ success: true, id: results.insertId });
    });
});

// DELETE /spotsaver/queue/:id - Leave queue
router.delete('/spotsaver/queue/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM queue WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error leaving queue:', err);
            return res.status(500).json({ error: 'Server error' });
        }
        res.json({ success: true });
    });
});

module.exports = router;


