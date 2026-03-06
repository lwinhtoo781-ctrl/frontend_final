import { useContext, useEffect, useState } from "react";
import UserContext from "../contexts/UserContext";
import BookBorrow from "./BookBorrow";

const API_URL = import.meta.env.VITE_API_URL;

export default function Books() {
  const { token, user } = useContext(UserContext);
  const [books, setBooks] = useState([]);
  const [message, setMessage] = useState("");
  const [filters, setFilters] = useState({
    title: "",
    author: "",
    includeDeleted: false,
  });
  const [form, setForm] = useState({
    id: "",
    title: "",
    author: "",
    quantity: "",
    location: "",
  });

  const loadBooks = async () => {
    try {
      const query = new URLSearchParams();

      if (filters.title) query.set("title", filters.title);
      if (filters.author) query.set("author", filters.author);
      if (filters.includeDeleted) query.set("includeDeleted", "true");

      const res = await fetch(`${API_URL}/api/books?${query.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Failed to load books");
        return;
      }

      setBooks(data.books || []);
    } catch {
      setMessage("Cannot connect to server");
    }
  };

  useEffect(() => {
    if (token) loadBooks();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const method = form.id ? "PATCH" : "POST";
      const url = form.id
        ? `${API_URL}/api/books/${form.id}`
        : `${API_URL}/api/books`;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title,
          author: form.author,
          quantity: Number(form.quantity),
          location: form.location,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Save failed");
        return;
      }

      setMessage(form.id ? "Book updated successfully" : "Book created successfully");
      setForm({
        id: "",
        title: "",
        author: "",
        quantity: "",
        location: "",
      });
      loadBooks();
    } catch {
      setMessage("Cannot connect to server");
    }
  };

  const handleEdit = (book) => {
    setForm({
      id: book._id,
      title: book.title,
      author: book.author,
      quantity: book.quantity,
      location: book.location,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/books/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Delete failed");
        return;
      }

      setMessage("Book deleted successfully");
      loadBooks();
    } catch {
      setMessage("Cannot connect to server");
    }
  };

  return (
    <div className="card">
      <div className="section-title">Book Management</div>

      {message && <div className="message-box">{message}</div>}

      <div className="filters">
        <input
          placeholder="Search by title"
          value={filters.title}
          onChange={(e) => setFilters({ ...filters, title: e.target.value })}
        />
        <input
          placeholder="Search by author"
          value={filters.author}
          onChange={(e) => setFilters({ ...filters, author: e.target.value })}
        />
        {user?.role === "ADMIN" && (
          <label>
            <input
              type="checkbox"
              checked={filters.includeDeleted}
              onChange={(e) =>
                setFilters({ ...filters, includeDeleted: e.target.checked })
              }
              style={{ width: "auto", marginRight: "8px" }}
            />
            Show deleted
          </label>
        )}
        <button onClick={loadBooks}>Search</button>
      </div>

      {user?.role === "ADMIN" && (
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            placeholder="Book title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            placeholder="Author name"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
          <input
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <button type="submit">
            {form.id ? "Update Book" : "Create Book"}
          </button>
        </form>
      )}

      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Quantity</th>
            <th>Location</th>
            <th>Status</th>
            <th style={{ width: "280px" }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {books.length > 0 ? (
            books.map((book) => (
              <tr key={book._id}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.quantity}</td>
                <td>{book.location}</td>
                <td>{book.status}</td>
                <td>
                  {user?.role === "ADMIN" ? (
                    <>
                      <button onClick={() => handleEdit(book)}>Edit</button>
                      <button
                        className="danger"
                        onClick={() => handleDelete(book._id)}
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <BookBorrow book={book} reloadBooks={loadBooks} />
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="empty-text">
                No books found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}