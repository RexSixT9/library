import axios from "axios";
export const api = axios.create({ baseURL: "http://localhost:3001" });
export const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
export const isOverdue = (l) => !l.returnDate && l.dueDate < today();
export const available = (book, loans) =>
  book.totalCopies -
  loans.filter((l) => l.bookId === book.id && !l.returnDate).length;
