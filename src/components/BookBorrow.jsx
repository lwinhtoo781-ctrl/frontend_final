import { useContext, useState } from "react";
import UserContext from "../contexts/UserContext";

const API_URL = import.meta.env.VITE_API_URL;

export default function BookBorrow({ book, reloadBooks }) {
  const { token } = useContext(UserContext);
  const [targetDate, setTargetDate] = useState("");
  const [message, setMessage] = useState("");

  const handleBorrow = async () => {
    if (!targetDate) {
      setMessage("Please choose a target date");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/borrow`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookId: book._id,
          targetDate,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Borrow failed");
        return;
      }

      setMessage("Borrow request submitted");
      setTargetDate("");
      reloadBooks();
    } catch {
      setMessage("Cannot connect to server");
    }
  };

  return (
    <div>
      <input
        type="date"
        value={targetDate}
        onChange={(e) => setTargetDate(e.target.value)}
        style={{ marginBottom: "8px" }}
      />
      <button onClick={handleBorrow}>Borrow</button>
      {message && <p style={{ marginTop: "8px", color: "#2563eb" }}>{message}</p>}
    </div>
  );
}