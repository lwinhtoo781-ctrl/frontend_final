export default function BookDetail({ book }) {
  return (
    <span style={{ marginRight: "8px" }}>
      {book.title} by {book.author}
    </span>
  );
}