import { useContext, useEffect, useState } from "react";
import "./App.css";
import Books from "./components/Books";
import Login from "./components/Login";
import Logout from "./components/Logout";
import UserContext from "./contexts/UserContext";
import RequireAuth from "./middleware/RequireAuth";

const API_URL = import.meta.env.VITE_API_URL;

export default function App() {
  const { user, token } = useContext(UserContext);
  const [borrows, setBorrows] = useState([]);
  const [message, setMessage] = useState("");

  const loadBorrows = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/api/borrow`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Failed to load borrow requests");
        return;
      }

      setBorrows(data.borrows || []);
    } catch {
      setMessage("Cannot connect to server");
    }
  };

  const updateBorrowStatus = async (id, requestStatus) => {
    try {
      const res = await fetch(`${API_URL}/api/borrow/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ requestStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Update failed");
        return;
      }

      setMessage("Borrow status updated successfully");
      loadBorrows();
    } catch {
      setMessage("Cannot connect to server");
    }
  };

  useEffect(() => {
    if (token) loadBorrows();
  }, [token]);

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1>Library Management System</h1>
          {user && (
            <p>
              Logged in as <strong>{user.email}</strong> ({user.role})
            </p>
          )}
        </div>
        {user && <Logout />}
      </header>

      {!user ? (
        <Login />
      ) : (
        <>
          <RequireAuth>
            <Books />
          </RequireAuth>

          <RequireAuth>
            <div className="card">
              <div className="section-title">
                {user.role === "ADMIN" ? "All Borrow Requests" : "My Borrow Requests"}
              </div>

              {message && <div className="message-box">{message}</div>}

              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Book</th>
                    <th>Target Date</th>
                    <th>Status</th>
                    <th style={{ width: "220px" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {borrows.length > 0 ? (
                    borrows.map((item) => (
                      <tr key={item._id}>
                        <td>{item.userId?.email}</td>
                        <td>{item.bookId?.title}</td>
                        <td>{new Date(item.targetDate).toLocaleDateString()}</td>
                        <td>{item.requestStatus}</td>
                        <td>
                          {user.role === "ADMIN" ? (
                            <>
                              <button onClick={() => updateBorrowStatus(item._id, "ACCEPTED")}>
                                Accept
                              </button>
                              <button
                                className="danger"
                                onClick={() => updateBorrowStatus(item._id, "CANCEL-ADMIN")}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              className="danger"
                              onClick={() => updateBorrowStatus(item._id, "CANCEL-USER")}
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="empty-text">
                        No borrow requests yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </RequireAuth>
        </>
      )}
    </div>
  );
}