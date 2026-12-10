import axios from "axios";

export const api = axios.create({ baseURL: "http://localhost:3001" });

// Get today's date in YYYY-MM-DD format (local time)
export function today() {
  return new Date().toLocaleDateString("en-CA");
}

// A loan is overdue when it has not been returned and the due date is before today
export function isOverdue(loan) {
  return loan.returnDate === null && loan.dueDate < today();
}

// Count how many copies of a book are currently issued (not returned)
export function getIssuedCopies(bookId, loans) {
  const activeLoans = loans.filter((loan) => {
    return loan.bookId === bookId && loan.returnDate === null;
  });

  return activeLoans.length;
}

// Count how many copies are currently available for a book
export function availableCopies(book, loans) {
  const issuedCount = getIssuedCopies(book.id, loans);
  return book.totalCopies - issuedCount;
}
