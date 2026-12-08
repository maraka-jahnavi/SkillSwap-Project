
import { useEffect, useState } from "react";

function TeacherDashboard({ user, onBack }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
     const response = await fetch(
  `http://localhost:5000/api/teacher/${user.user_id}/requests`,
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
      setRequests(data);
      setError("");
    } catch (err) {
      setError("Could not load teacher requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [user.user_id]);

  const updateStatus = async (requestId, status) => {
    try {
      const response = await fetch(
  `http://localhost:5000/api/requests/${requestId}/status`,
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
    body: JSON.stringify({
      status,
      teacher_id: user.user_id,
    }),
  }
);

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Could not update request.");
        return;
      }

      alert(data.message);
      fetchRequests();
    } catch (err) {
      alert("Server connection failed.");
    }
  };

  return (
    <div className="teacher-dashboard">
      <h1>Teacher Dashboard</h1>
      <p>Welcome, {user.name}!</p>

      <button onClick={onBack}>Back to Home</button>

      <h2>Received Skill Requests</h2>

      {loading && <p>Loading requests...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && requests.length === 0 && (
        <p>No requests received yet.</p>
      )}

      {requests.map((request) => (
        <div className="request-card" key={request.request_id}>
          <h3>{request.skill_name}</h3>
          <p>
            <strong>Student:</strong> {request.student_name}
          </p>
          <p>
            <strong>Email:</strong> {request.student_email}
          </p>
          <p>
            <strong>Message:</strong> {request.request_message}
          </p>
          <p>
            <strong>Status:</strong> {request.request_status}
          </p>

          {request.request_status === "Pending" && (
            <div>
              <button
                onClick={() =>
                  updateStatus(request.request_id, "Accepted")
                }
              >
                Accept
              </button>

              <button
                onClick={() =>
                  updateStatus(request.request_id, "Rejected")
                }
              >
                Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default TeacherDashboard;
