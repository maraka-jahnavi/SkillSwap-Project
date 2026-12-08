
import { useState, useEffect } from "react";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import MyRequests from "./pages/MyRequests";
import TeacherDashboard from "./pages/TeacherDashboard";

const skills = [
  {
    name: "Web Development",
    category: "Technology",
    icon: "💻",
    teacher: "Test User",
    level: "Beginner",
    rating: "4.9",
  },
  {
    name: "Graphic Design",
    category: "Design",
    icon: "🎨",
    teacher: "Priya Reddy",
    level: "Intermediate",
    rating: "4.8",
  },
  {
    name: "Python Programming",
    category: "Technology",
    icon: "🐍",
    teacher: "Arjun Kumar",
    level: "Beginner",
    rating: "5.0",
  },
  {
    name: "Photography",
    category: "Creative",
    icon: "📸",
    teacher: "Sneha Rao",
    level: "Beginner",
    rating: "4.7",
  },
  {
    name: "English Speaking",
    category: "Language",
    icon: "🗣️",
    teacher: "Ananya Das",
    level: "Intermediate",
    rating: "4.9",
  },
  {
    name: "UI / UX Design",
    category: "Design",
    icon: "✨",
    teacher: "Kiran Varma",
    level: "Advanced",
    rating: "4.8",
  },
];

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState("home");
  const [profileSkills, setProfileSkills] = useState([]);
  const [communitySkills, setCommunitySkills] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("skillswap_current_user")) || null
      );
    } catch {
      return null;
    }
  });

  // Fetch current user's profile skills
  useEffect(() => {
    if (!currentUser?.user_id) {
      setProfileSkills([]);
      return;
    }

    let isActive = true;

    const fetchProfileSkills = async () => {
      try {
        const response = await fetch(
  `http://localhost:5000/api/profile-skills/${currentUser.user_id}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  }
);

        if (!response.ok) {
          throw new Error("Unable to fetch profile skills.");
        }

        const data = await response.json();

        if (isActive) {
          setProfileSkills(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Profile Skills Error:", error);

        if (isActive) {
          setProfileSkills([]);
        }
      }
    };

    fetchProfileSkills();

    return () => {
      isActive = false;
    };
  }, [currentUser]);

  // Fetch all users' teach skills
  useEffect(() => {
    let isActive = true;

    const fetchCommunitySkills = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/skills", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});

        if (!response.ok) {
          throw new Error("Unable to fetch community skills.");
        }

        const data = await response.json();

        if (isActive) {
          setCommunitySkills(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Community Skills Error:", error);

        if (isActive) {
          setCommunitySkills([]);
        }
      }
    };

    fetchCommunitySkills();

    return () => {
      isActive = false;
    };
  }, []);

  // Fetch current user's requests
  useEffect(() => {
    if (!currentUser?.user_id) {
      setMyRequests([]);
      return;
    }

    let isActive = true;

    const fetchMyRequests = async () => {
      try {
        const response = await fetch(
  `http://localhost:5000/api/student/${currentUser.user_id}/requests`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  }
);

        if (!response.ok) {
          throw new Error("Unable to fetch requests.");
        }

        const data = await response.json();

        if (isActive) {
          setMyRequests(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("My Requests Error:", error);
      }
    };

    fetchMyRequests();

    return () => {
      isActive = false;
    };
  }, [currentUser]);

  // Fetch current user's notifications
  useEffect(() => {
    if (!currentUser?.user_id) {
      setNotifications([]);
      return;
    }

    let isActive = true;

    const fetchNotifications = async () => {
      try {
       const response = await fetch(
  `http://localhost:5000/api/notifications/${currentUser.user_id}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  }
);

        if (!response.ok) {
          throw new Error("Unable to fetch notifications.");
        }

        const data = await response.json();

        if (isActive) {
          setNotifications(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Notifications Error:", error);
      }
    };

    fetchNotifications();

    return () => {
      isActive = false;
    };
  }, [currentUser]);

  // Mark notification as read
  const markNotificationAsRead = async (notificationId) => {
    try {
      const response = await fetch(
  `http://localhost:5000/api/notifications/${notificationId}/read`,
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({
      user_id: currentUser.user_id,
    }),
  }
);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to mark notification as read."
        );
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notification_id === notificationId
            ? { ...notification, is_read: 1 }
            : notification
        )
      );
    } catch (error) {
      console.error("Mark Notification Error:", error);
      alert(error.message);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  const categories = [
    "All",
    "Technology",
    "Design",
    "Creative",
    "Language",
    "Community",
  ];

  // Convert database skills into display format
  const databaseSkills = communitySkills.map((skill) => ({
    id: skill.id,
    skill_id: null,
    user_id: skill.user_id,
    name: skill.skill_name,
    category: "Community",
    icon: "🎓",
    teacher: skill.teacher_name,
    isDatabaseSkill: true,
  }));

  // Remove duplicate sample skills when the same skill exists in database
  const databaseSkillNames = new Set(
    databaseSkills.map((skill) => skill.name.toLowerCase())
  );

  const sampleSkillsToShow = skills.filter(
    (skill) => !databaseSkillNames.has(skill.name.toLowerCase())
  );

  // Keep remaining sample skills and add database skills
  const allSkills = [
    ...sampleSkillsToShow.map((skill) => ({
      ...skill,
      isDatabaseSkill: false,
    })),
    ...databaseSkills,
  ];

  // Search and category filtering
  const filteredSkills = allSkills.filter((skill) => {
    const matchesSearch =
      skill.name.toLowerCase().includes(search.toLowerCase()) ||
      skill.teacher.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || skill.category === category;

    return matchesSearch && matchesCategory;
  });

  // Separate MySQL skills into Teach and Learn
  const myTeachSkills = profileSkills.filter(
    (skill) => skill.skill_type === "teach"
  );

  const myLearnSkills = profileSkills.filter(
    (skill) => skill.skill_type === "learn"
  );

  // Find existing request for a skill
  const getExistingRequest = (skill) => {
    return myRequests.find((request) => {
      const sameSkill =
        request.skill_name?.toLowerCase() === skill.name.toLowerCase();

      const sameTeacher =
        request.teacher_name?.toLowerCase() === skill.teacher.toLowerCase();

      return sameSkill && sameTeacher;
    });
  };

  // Send skill request
  const sendRequest = async (skill) => {
    if (!currentUser) {
      alert("Please login to request a skill exchange.");
      setPage("login");
      return;
    }

    if (!currentUser.user_id) {
      alert("User ID not found. Please logout and login again.");
      return;
    }

    if (
      skill.user_id &&
      Number(skill.user_id) === Number(currentUser.user_id)
    ) {
      alert("You cannot request your own skill.");
      return;
    }

    // Prevent duplicate requests
    const existingRequest = getExistingRequest(skill);

    if (existingRequest) {
      alert(
        `You have already requested this skill. Status: ${existingRequest.request_status}`
      );
      return;
    }

    try {
      // Handle community skills
      if (skill.isDatabaseSkill) {
        const response = await fetch(
  "http://localhost:5000/api/profile-skill-requests",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({
      requester_id: currentUser.user_id,
      profile_skill_id: skill.id,
      request_message: `I want to learn ${skill.name}.`,
    }),
  }
);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to send skill request."
          );
        }

        alert(data.message);

        // Refresh requests after successful submission
        const requestsResponse = await fetch(
          `http://localhost:5000/api/student/${currentUser.user_id}/requests`
        );

        if (requestsResponse.ok) {
          const requestsData = await requestsResponse.json();
          setMyRequests(Array.isArray(requestsData) ? requestsData : []);
        }

        return;
      }

      // Existing Web Development request
      if (skill.name !== "Web Development") {
        alert(
          "Currently, only Web Development and community skill requests are connected."
        );
        return;
      }

      const response = await fetch("http://localhost:5000/api/requests", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`
  },
  body: JSON.stringify({
    requester_id: currentUser.user_id,
    skill_id: 1,
    request_message: "I want to learn Web Development.",
  }),
});

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send skill request.");
      }

      alert("Skill exchange request sent successfully!");

      const requestsResponse = await fetch(
  `http://localhost:5000/api/student/${currentUser.user_id}/requests`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  }
);

      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();
        setMyRequests(Array.isArray(requestsData) ? requestsData : []);
      }
    } catch (error) {
      console.error("Request Error:", error);
      alert(error.message || "Unable to connect to server.");
    }
  };

  if (page === "login") {
    return (
      <Login
        onBack={() => setPage("home")}
        onRegister={() => setPage("register")}
        onLoginSuccess={(user) => {
          localStorage.setItem(
            "skillswap_current_user",
            JSON.stringify(user)
          );
          setCurrentUser(user);
          setPage("home");
        }}
      />
    );
  }

  if (page === "register") {
    return (
      <Register
        onBack={() => setPage("home")}
        onLogin={() => setPage("login")}
      />
    );
  }

  if (page === "teacher") {
    if (!currentUser) {
      return (
        <Login
          onBack={() => setPage("home")}
          onRegister={() => setPage("register")}
          onLoginSuccess={(user) => {
            localStorage.setItem(
              "skillswap_current_user",
              JSON.stringify(user)
            );
            setCurrentUser(user);
            setPage("home");
          }}
        />
      );
    }

    return (
      <TeacherDashboard
        user={currentUser}
        onBack={() => setPage("home")}
      />
    );
  }

  if (page === "requests") {
    if (!currentUser) {
      return (
        <Login
          onBack={() => setPage("home")}
          onRegister={() => setPage("register")}
          onLoginSuccess={(user) => {
            localStorage.setItem(
              "skillswap_current_user",
              JSON.stringify(user)
            );
            setCurrentUser(user);
            setPage("home");
          }}
        />
      );
    }

    return (
      <MyRequests
        user={currentUser}
        onBack={() => setPage("home")}
      />
    );
  }

  if (page === "profile") {
    if (!currentUser) {
      return (
        <Login
          onBack={() => setPage("home")}
          onRegister={() => setPage("register")}
          onLoginSuccess={(user) => {
            localStorage.setItem(
              "skillswap_current_user",
              JSON.stringify(user)
            );
            setCurrentUser(user);
            setPage("home");
          }}
        />
      );
    }

    return (
      <Profile
        user={currentUser}
        onBack={() => setPage("home")}
      />
    );
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="logo" href="#home">
          <span className="logo-icon">S</span>
          Skill<span>Swap</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#explore">Explore Skills</a>
          <a href="#how-it-works">How It Works</a>
        </nav>

        <div className="nav-actions">
          {currentUser ? (
            <>
              <span>Welcome, {currentUser.name}!</span>

              <button
                className="login-btn"
                onClick={() => setPage("profile")}
              >
                My Profile
              </button>

              <button
                className="login-btn"
                onClick={() => setPage("requests")}
              >
                My Requests
              </button>

              <button
                className="login-btn"
                onClick={() => setPage("teacher")}
              >
                Teacher Dashboard
              </button>

              <button
                className="login-btn"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                🔔 Notifications ({unreadCount})
              </button>

              <button
                className="login-btn"
                onClick={() => {
                  localStorage.removeItem("skillswap_current_user");
                  localStorage.removeItem("token");
                  setCurrentUser(null);
                  setProfileSkills([]);
                  setMyRequests([]);
                  setNotifications([]);
                  setShowNotifications(false);
                  setPage("home");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => setPage("login")}
              >
                Login
              </button>

              <button
                className="signup-btn"
                onClick={() => setPage("register")}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </header>

      {showNotifications && currentUser && (
        <section className="notifications-panel">
          <h2>🔔 My Notifications</h2>

          {notifications.length === 0 ? (
            <p>No notifications yet.</p>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.notification_id}
                className="notification-item"
                onClick={() => {
                  if (!notification.is_read) {
                    markNotificationAsRead(
                      notification.notification_id
                    );
                  }
                }}
                style={{
                  padding: "12px",
                  marginBottom: "10px",
                  borderRadius: "8px",
                  background: notification.is_read ? "#f3f0fa" : "#e8ddff",
                  cursor: notification.is_read ? "default" : "pointer",
                }}
              >
                <p>{notification.message}</p>
                <small>
                  {new Date(notification.created_at).toLocaleString()}
                </small>
                <p>
                  <strong>
                    {notification.is_read
                      ? "Read"
                      : "Unread - Click to mark as read"}
                  </strong>
                </p>
              </div>
            ))
          )}

          <button
            className="login-btn"
            onClick={() => setShowNotifications(false)}
          >
            Close
          </button>
        </section>
      )}

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">🌟 LEARN • SHARE • GROW</div>

            <h1>
              Exchange Skills.
              <br />
              <span>Build Connections.</span>
            </h1>

            <p>
              Share what you know and learn something new. Connect with
              people who are ready to exchange skills and grow together.
            </p>

            <div className="hero-actions">
              <a href="#explore" className="primary-btn">
                Explore Skills →
              </a>

              <a href="#how-it-works" className="secondary-btn">
                How It Works
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <strong>1,200+</strong>
                <small>Active Learners</small>
              </div>
              <div>
                <strong>850+</strong>
                <small>Skills Shared</small>
              </div>
              <div>
                <strong>500+</strong>
                <small>Exchanges</small>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <div className="art-circle">
              <div className="art-card card-one">
                <span>💻</span>
                <div>
                  <strong>Learn Coding</strong>
                  <small>New skills, new future</small>
                </div>
              </div>

              <div className="art-card card-two">
                <span>🎨</span>
                <div>
                  <strong>Share Creativity</strong>
                  <small>Teach what you love</small>
                </div>
              </div>

              <div className="art-card card-three">
                <span>🤝</span>
                <div>
                  <strong>Grow Together</strong>
                  <small>Connect and exchange</small>
                </div>
              </div>

              <div className="art-center">🔄</div>
            </div>
          </div>
        </section>

        <section className="explore-section" id="explore">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DISCOVER SOMETHING NEW</span>
              <h2>Explore Popular Skills</h2>
              <p>Find a skill you want to learn from our community.</p>
            </div>
          </div>

          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search skills or teachers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="categories">
            {categories.map((item) => (
              <button
                key={item}
                className={
                  category === item ? "category active" : "category"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {currentUser &&
            (myTeachSkills.length > 0 || myLearnSkills.length > 0) && (
              <div className="my-skills-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">YOUR PROFILE</span>
                    <h2>My Skills</h2>
                    <p>
                      Skills you can teach and skills you want to learn.
                    </p>
                  </div>
                </div>

                <div className="skills-grid">
                  {myTeachSkills.map((skill) => (
                    <article className="skill-card" key={skill.id}>
                      <div className="skill-icon">🎓</div>
                      <span className="skill-category">I Can Teach</span>
                      <h3>{skill.skill_name}</h3>
                      <p>Shared by {currentUser.name}</p>
                    </article>
                  ))}

                  {myLearnSkills.map((skill) => (
                    <article className="skill-card" key={skill.id}>
                      <div className="skill-icon">📚</div>
                      <span className="skill-category">I Want to Learn</span>
                      <h3>{skill.skill_name}</h3>
                      <p>Added by {currentUser.name}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}

          <div className="skills-grid">
            {filteredSkills.map((skill) => {
              const existingRequest = getExistingRequest(skill);
              const isOwnSkill =
                skill.user_id &&
                Number(skill.user_id) === Number(currentUser?.user_id);

              return (
                <article
                  className="skill-card"
                  key={skill.isDatabaseSkill ? `db-${skill.id}` : skill.name}
                >
                  <div className="skill-icon">{skill.icon}</div>
                  <span className="skill-category">{skill.category}</span>
                  <h3>{skill.name}</h3>
                  <p>Learn from {skill.teacher}</p>

                  {!skill.isDatabaseSkill && (
                    <div className="skill-info">
                      <span>⭐ {skill.rating}</span>
                      <span>{skill.level}</span>
                    </div>
                  )}

                  <button
                    className="learn-btn"
                    disabled={!!existingRequest || !!isOwnSkill}
                    onClick={() => sendRequest(skill)}
                  >
                    {isOwnSkill
                      ? "Your Skill"
                      : existingRequest
                        ? `Request ${existingRequest.request_status}`
                        : "Request Exchange →"}
                  </button>
                </article>
              );
            })}
          </div>

          {filteredSkills.length === 0 && (
            <p className="no-results">
              No skills found. Try another search.
            </p>
          )}
        </section>

        <section className="how-section" id="how-it-works">
          <span className="eyebrow">SIMPLE & EASY</span>
          <h2>How SkillSwap Works</h2>

          <div className="steps-grid">
            <div className="step-card">
              <span>👤</span>
              <h3>1. Create Profile</h3>
              <p>Join our community and add the skills you know.</p>
            </div>

            <div className="step-card">
              <span>🔎</span>
              <h3>2. Find a Skill</h3>
              <p>Explore skills and connect with other learners.</p>
            </div>

            <div className="step-card">
              <span>🤝</span>
              <h3>3. Exchange Skills</h3>
              <p>Share your knowledge and learn from others.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="logo" href="#home">
          <span className="logo-icon">S</span>
          Skill<span>Swap</span>
        </a>

        <p>Learn together. Grow together. © 2026 SkillSwap</p>
      </footer>
    </div>
  );
}

export default App;
