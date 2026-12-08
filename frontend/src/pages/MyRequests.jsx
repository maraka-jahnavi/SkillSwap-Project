
import "./MyRequests.css";
import { useEffect, useState } from "react";

function MyRequests({ requests, onBack, user }) {
  const [studentRequests, setStudentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRequests = async () => {
      if (!user?.user_id) {
        setStudentRequests([]);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
  `http://localhost:5000/api/student/${user.user_id}/requests`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  }
);

        if (!response.ok) {
          throw new Error("Unable to fetch requests");
        }

        const data = await response.json();
        setStudentRequests(data);
      } catch (err) {
        setError("Unable to load requests. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [user]);

  return (
    <div className="requests-page">
      <div className="requests-container">
        <button className="requests-back" onClick={onBack}>
          ← Back to Home
        </button>

        <h1>My Skill Requests</h1>
        <p className="requests-subtitle">
          Track the skill exchange requests you have sent.
        </p>

        {loading ? (
          <p>Loading your requests...</p>
        ) : error ? (
          <p>{error}</p>
        ) : studentRequests.length === 0 ? (
          <div className="empty-requests">
            <h2>No Requests Yet</h2>
            <p>You haven't requested any skills yet.</p>
          </div>
        ) : (
          <div className="requests-list">
            {studentRequests.map((request) => (
              <div className="request-card" key={request.request_id}>
                <div>
                  <span className="request-label">REQUESTED SKILL</span>
                  <h2>{request.skill_name}</h2>
                  <p>Teacher: {request.teacher_name}</p>
                  <p>Email: {request.teacher_email}</p>
                  <p>
                    Date:{" "}
                    {request.created_at
                      ? new Date(request.created_at).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>

                <span className="request-status">
                  {request.request_status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRequests;
