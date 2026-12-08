
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const jwt = require("jsonwebtoken");

const db = require("./db");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// JWT AUTHENTICATION MIDDLEWARE
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. Please login."
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }
};


// HOME ROUTE
app.get("/", (req, res) => {
  res.send("SkillSwap Backend is running!");
});

// TEST ROUTE
app.get("/test", (req, res) => {
  res.send("TEST ROUTE WORKING!");
});

// STUDENT TEST ROUTE
console.log("STUDENT TEST ROUTE REGISTERED");

app.get("/student-test", (req, res) => {
  console.log("STUDENT TEST API HIT");
  res.send("STUDENT TEST WORKING!");
});

// REGISTER API
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all fields"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (name, email, password)
      VALUES (?, ?, ?)
    `;

    db.query(sql, [name, email, hashedPassword], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            message: "Email already registered"
          });
        }

        console.error(err);
        return res.status(500).json({
          message: "Registration failed"
        });
      }

      res.status(201).json({
        message: "Registration successful!"
      });
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});


 // LOGIN API
app.post("/api/login", (req, res) => {
  console.log("LOGIN API HIT");

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Please enter your email and password."
    });
  }

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Server error"
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    try {
      const user = results[0];

      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          message: "Invalid email or password."
        });
      }

      const token = jwt.sign(
        {
          user_id: user.user_id,
          email: user.email
        },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
      );

      res.status(200).json({
        message: "Login successful!",
        token,
        user: {
          user_id: user.user_id,
          name: user.name,
          email: user.email
        }
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Login failed."
      });
    }
  });
});


// CREATE SKILL REQUEST API
app.post("/api/requests", verifyToken, (req, res) => {
  const { skill_id, request_message } = req.body;
  const requester_id = req.user.user_id;

  if (!requester_id || !skill_id) {
    return res.status(400).json({
      message: "Requester ID and Skill ID are required."
    });
  }

  const sql = `
    INSERT INTO skill_requests
    (requester_id, skill_id, request_message, request_status)
    VALUES (?, ?, ?, 'Pending')
  `;

  db.query(
    sql,
    [requester_id, skill_id, request_message || ""],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          message: "Could not create request."
        });
      }

      res.status(201).json({
        message: "Skill request created successfully!",
        request_id: result.insertId
      });
    }
  );
});

// GET REQUESTS RECEIVED BY TEACHER
app.get("/api/teacher/:userId/requests", verifyToken, (req, res) => {
  const teacherId = req.user.user_id;

  const sql = `
    SELECT
      sr.request_id,
      sr.request_message,
      sr.request_status,
      sr.created_at,
      s.skill_name,
      u.name AS student_name,
      u.email AS student_email
    FROM skill_requests sr
    JOIN skills s ON sr.skill_id = s.skill_id
    JOIN users u ON sr.requester_id = u.user_id
    WHERE s.user_id = ?

    UNION ALL

    SELECT
      sr.request_id,
      sr.request_message,
      sr.request_status,
      sr.created_at,
      ps.skill_name,
      u.name AS student_name,
      u.email AS student_email
    FROM skill_requests sr
    JOIN profile_skills ps
      ON sr.profile_skill_id = ps.id
    JOIN users u ON sr.requester_id = u.user_id
    WHERE ps.user_id = ?

    ORDER BY created_at DESC
  `;

  db.query(sql, [teacherId, teacherId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Could not fetch teacher requests."
      });
    }

    res.status(200).json(results);
  });
});

// GET REQUESTS MADE BY STUDENT
console.log("STUDENT ROUTE REGISTERED");

app.get("/api/student/:userId/requests", verifyToken, (req, res) => {
  const studentId = req.user.user_id;

  const sql = `
    SELECT
      sr.request_id,
      sr.request_message,
      sr.request_status,
      sr.created_at,
      s.skill_name,
      teacher.name AS teacher_name,
      teacher.email AS teacher_email
    FROM skill_requests sr
    JOIN skills s ON sr.skill_id = s.skill_id
    JOIN users teacher ON s.user_id = teacher.user_id
    WHERE sr.requester_id = ?

    UNION ALL

    SELECT
      sr.request_id,
      sr.request_message,
      sr.request_status,
      sr.created_at,
      ps.skill_name,
      teacher.name AS teacher_name,
      teacher.email AS teacher_email
    FROM skill_requests sr
    JOIN profile_skills ps
      ON sr.profile_skill_id = ps.id
    JOIN users teacher ON ps.user_id = teacher.user_id
    WHERE sr.requester_id = ?

    ORDER BY created_at DESC
  `;

  db.query(sql, [studentId, studentId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Could not fetch student requests."
      });
    }

    res.status(200).json(results);
  });
});

// ACCEPT OR REJECT REQUEST + CREATE NOTIFICATION
app.put("/api/requests/:requestId/status", verifyToken, (req, res) => {
  const requestId = req.params.requestId;
  const { status } = req.body;
  const teacher_id = req.user.user_id;

  if (!["Accepted", "Rejected"].includes(status)) {
    return res.status(400).json({
      message: "Status must be Accepted or Rejected."
    });
  }

  if (!teacher_id) {
    return res.status(400).json({
      message: "Teacher ID is required."
    });
  }

  const sql = `
    UPDATE skill_requests sr
    LEFT JOIN skills s
      ON sr.skill_id = s.skill_id
    LEFT JOIN profile_skills ps
      ON sr.profile_skill_id = ps.id
    SET sr.request_status = ?
    WHERE sr.request_id = ?
      AND (
        s.user_id = ?
        OR ps.user_id = ?
      )
      AND sr.request_status != ?
  `;

  db.query(
    sql,
    [status, requestId, teacher_id, teacher_id, status],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          message: "Could not update request."
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Request not found, already updated, or you are not its teacher."
        });
      }

      // GET STUDENT ID AND SKILL NAME
      const detailsSql = `
        SELECT
          sr.requester_id,
          COALESCE(s.skill_name, ps.skill_name) AS skill_name
        FROM skill_requests sr
        LEFT JOIN skills s
          ON sr.skill_id = s.skill_id
        LEFT JOIN profile_skills ps
          ON sr.profile_skill_id = ps.id
        WHERE sr.request_id = ?
      `;

      db.query(detailsSql, [requestId], (detailsError, details) => {
        if (detailsError || details.length === 0) {
          console.error(detailsError);
          return res.status(200).json({
            message: `Request ${status.toLowerCase()} successfully! Notification could not be created.`
          });
        }

        const studentId = details[0].requester_id;
        const skillName = details[0].skill_name;

        const notificationMessage =
          `Your request for ${skillName} was ${status}.`;

        // SAVE NOTIFICATION
        const notificationSql = `
          INSERT INTO notifications
          (user_id, request_id, message)
          VALUES (?, ?, ?)
        `;

        db.query(
          notificationSql,
          [studentId, requestId, notificationMessage],
          (notificationError) => {
            if (notificationError) {
              console.error(notificationError);
              return res.status(200).json({
                message: `Request ${status.toLowerCase()} successfully! Notification could not be saved.`
              });
            }

            res.status(200).json({
              message: `Request ${status.toLowerCase()} successfully! Notification sent.`
            });
          }
        );
      });
    }
  );
});

// =====================================
// NOTIFICATIONS API
// =====================================

// GET NOTIFICATIONS FOR A STUDENT
app.get("/api/notifications/:userId", verifyToken, (req, res) => {
  const userId = req.user.user_id;

  const sql = `
    SELECT
      notification_id,
      request_id,
      message,
      is_read,
      created_at
    FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Could not fetch notifications."
      });
    }

    res.status(200).json(results);
  });
});

// MARK NOTIFICATION AS READ
app.put("/api/notifications/:notificationId/read", verifyToken, (req, res) => {
  const notificationId = req.params.notificationId;
  const user_id = req.user.user_id;

  if (!user_id) {
    return res.status(400).json({
      message: "User ID is required."
    });
  }

  const sql = `
    UPDATE notifications
    SET is_read = TRUE
    WHERE notification_id = ?
      AND user_id = ?
  `;

  db.query(sql, [notificationId, user_id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Could not update notification."
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Notification not found."
      });
    }

    res.status(200).json({
      message: "Notification marked as read."
    });
  });
});

// =====================================
// PROFILE SKILLS APIs
// =====================================

// GET PROFILE SKILLS
app.get("/api/profile-skills/:userId", verifyToken, (req, res) => {
  const userId = req.user.user_id;

  const sql = `
    SELECT id, skill_name, skill_type
    FROM profile_skills
    WHERE user_id = ?
    ORDER BY id DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Could not fetch profile skills."
      });
    }

    res.status(200).json(results);
  });
});

// ADD PROFILE SKILL
app.post("/api/profile-skills", verifyToken, (req, res) => {
  const { skill_name, skill_type } = req.body;
const user_id = req.user.user_id;

  if (!user_id || !skill_name || !skill_type) {
    return res.status(400).json({
      message: "Please provide all skill details."
    });
  }

  if (!["teach", "learn"].includes(skill_type)) {
    return res.status(400).json({
      message: "Skill type must be teach or learn."
    });
  }

  const cleanSkillName = skill_name.trim();

  if (!cleanSkillName) {
    return res.status(400).json({
      message: "Skill name cannot be empty."
    });
  }

  const checkSql = `
    SELECT id
    FROM profile_skills
    WHERE user_id = ?
    AND skill_name = ?
    AND skill_type = ?
  `;

  db.query(
    checkSql,
    [user_id, cleanSkillName, skill_type],
    (checkError, existing) => {
      if (checkError) {
        console.error(checkError);
        return res.status(500).json({
          message: "Could not check existing skills."
        });
      }

      if (existing.length > 0) {
        return res.status(409).json({
          message: "This skill is already added."
        });
      }

      const insertSql = `
        INSERT INTO profile_skills
        (user_id, skill_name, skill_type)
        VALUES (?, ?, ?)
      `;

      db.query(
        insertSql,
        [user_id, cleanSkillName, skill_type],
        (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({
              message: "Could not save profile skill."
            });
          }

          res.status(201).json({
            message: "Profile skill added successfully!",
            id: result.insertId
          });
        }
      );
    }
  );
});

// DELETE PROFILE SKILL
app.delete("/api/profile-skills/:id", verifyToken, (req, res) => {
  const skillId = req.params.id;
const user_id = req.user.user_id;

  if (!user_id) {
    return res.status(400).json({
      message: "User ID is required."
    });
  }

  const sql = `
    DELETE FROM profile_skills
    WHERE id = ? AND user_id = ?
  `;

  db.query(sql, [skillId, user_id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Could not delete profile skill."
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Profile skill not found."
      });
    }

    res.status(200).json({
      message: "Profile skill deleted successfully!"
    });
  });
});

// =====================================
// EXPLORE SKILLS API
// =====================================

app.get("/api/skills", (req, res) => {
  const sql = `
    SELECT
      ps.id,
      ps.user_id,
      ps.skill_name,
      u.name AS teacher_name
    FROM profile_skills ps
    JOIN users u ON ps.user_id = u.user_id
    WHERE ps.skill_type = 'teach'
    ORDER BY ps.id DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        message: "Could not fetch available skills."
      });
    }

    res.status(200).json(results);
  });
});

// =====================================
// PROFILE SKILL REQUEST API
// =====================================

app.post("/api/profile-skill-requests", verifyToken, (req, res) => {
 const { profile_skill_id, request_message } = req.body;
const requester_id = req.user.user_id;

  if (!requester_id || !profile_skill_id) {
    return res.status(400).json({
      message: "Requester ID and skill ID are required."
    });
  }

  const sql = `
    INSERT INTO skill_requests
    (requester_id, skill_id, profile_skill_id, request_message, request_status)
    SELECT ?, NULL, ps.id, ?, 'Pending'
    FROM profile_skills ps
    WHERE ps.id = ?
      AND ps.skill_type = 'teach'
      AND ps.user_id != ?
      AND NOT EXISTS (
        SELECT 1
        FROM skill_requests sr
        WHERE sr.requester_id = ?
          AND sr.profile_skill_id = ps.id
      )
  `;

  db.query(
    sql,
    [
      requester_id,
      request_message || "I want to learn this skill.",
      profile_skill_id,
      requester_id,
      requester_id
    ],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          message: "Unable to send request."
        });
      }

      if (result.affectedRows === 0) {
        return res.status(400).json({
          message: "Invalid skill, duplicate request, or own skill."
        });
      }

      res.status(201).json({
        message: "Skill request sent successfully!"
      });
    }
  );
});

// START SERVER
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
