
import { useState, useEffect } from "react";
import "./Profile.css";

function Profile({ user, onBack }) {
  const [teachSkills, setTeachSkills] = useState([]);
  const [learnSkills, setLearnSkills] = useState([]);

  const [teachInput, setTeachInput] = useState("");
  const [learnInput, setLearnInput] = useState("");

  const [loading, setLoading] = useState(true);

  // FETCH PROFILE SKILLS FROM MYSQL
  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const response = await fetch(
  `http://localhost:5000/api/profile-skills/${user.user_id}`,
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

        setTeachSkills(
          data
            .filter((skill) => skill.skill_type === "teach")
            .map((skill) => ({
              id: skill.id,
              name: skill.skill_name
            }))
        );

        setLearnSkills(
          data
            .filter((skill) => skill.skill_type === "learn")
            .map((skill) => ({
              id: skill.id,
              name: skill.skill_name
            }))
        );
      } catch (error) {
        console.error("Profile Fetch Error:", error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSkills();
  }, [user.user_id]);

  // ADD SKILL TO MYSQL
  const addSkill = async (type) => {
    const value =
      type === "teach" ? teachInput.trim() : learnInput.trim();

    if (!value) return;

    try {
      const response = await fetch(
  "http://localhost:5000/api/profile-skills",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({
      user_id: user.user_id,
      skill_name: value,
      skill_type: type
    })
  }
);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add skill.");
      }

      const newSkill = {
        id: data.id,
        name: value
      };

      if (type === "teach") {
        setTeachSkills((previous) => [...previous, newSkill]);
        setTeachInput("");
      } else {
        setLearnSkills((previous) => [...previous, newSkill]);
        setLearnInput("");
      }

      alert("Skill added successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE SKILL FROM MYSQL
  const deleteSkill = async (skillId, type) => {
    try {
      const response = await fetch(
  `http://localhost:5000/api/profile-skills/${skillId}`,
  {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({
      user_id: user.user_id
    })
  }
);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete skill.");
      }

      if (type === "teach") {
        setTeachSkills((previous) =>
          previous.filter((skill) => skill.id !== skillId)
        );
      } else {
        setLearnSkills((previous) =>
          previous.filter((skill) => skill.id !== skillId)
        );
      }

      alert("Skill deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-card">

        <button className="profile-back" onClick={onBack}>
          ← Back to Home
        </button>

        <div className="profile-avatar">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <h1>{user.name}</h1>
        <p className="profile-email">{user.email}</p>

        {loading ? (
          <p>Loading profile skills...</p>
        ) : (
          <div className="profile-details">

            <div className="profile-section">
              <h2>🎓 Skills I Can Teach</h2>
              <p>Add the skills you can teach others.</p>

              <div className="skill-input-group">
                <input
                  type="text"
                  placeholder="Enter a skill..."
                  value={teachInput}
                  onChange={(e) => setTeachInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addSkill("teach");
                  }}
                />

                <button onClick={() => addSkill("teach")}>
                  Add
                </button>
              </div>

              <div className="added-skills">
                {teachSkills.map((skill) => (
                  <span className="skill-tag" key={skill.id}>
                    {skill.name}

                    <button
                      onClick={() => deleteSkill(skill.id, "teach")}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="profile-section">
              <h2>📚 Skills I Want to Learn</h2>
              <p>Add the skills you want to learn.</p>

              <div className="skill-input-group">
                <input
                  type="text"
                  placeholder="Enter a skill..."
                  value={learnInput}
                  onChange={(e) => setLearnInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addSkill("learn");
                  }}
                />

                <button onClick={() => addSkill("learn")}>
                  Add
                </button>
              </div>

              <div className="added-skills">
                {learnSkills.map((skill) => (
                  <span className="skill-tag" key={skill.id}>
                    {skill.name}

                    <button
                      onClick={() => deleteSkill(skill.id, "learn")}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
