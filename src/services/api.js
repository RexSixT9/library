import axios from "axios";

export const api = axios.create({ baseURL: "http://localhost:3001" });

// Get today's date in YYYY-MM-DD format (local time)
export function today() {
  return new Date().toLocaleDateString("en-CA");
}

// A loan is overdue when it has not been returned and the due date is before today
export function isOverdue(loan) {
  return !loan.returnDate && loan.dueDate < today();
}

// Count how many copies are currently available for a book
export function availableCopies(book, loans) {
  let issuedCount = 0;

  for (let i = 0; i < loans.length; i++) {
    const loan = loans[i];
    const isSameBook = loan.bookId === book.id;
    const isStillIssued = !loan.returnDate;

    if (isSameBook && isStillIssued) {
      issuedCount = issuedCount + 1;
    }
  }

  return book.totalCopies - issuedCount;
}
