import axios from "axios";

const api = axios.create({ baseURL: "https://library-z1ah.onrender.com" });

export function today() {
  return new Date().toLocaleDateString("en-CA");
}

export function isOverdue(loan) {
  return loan.returnDate === null && loan.dueDate < today();
}

export function getIssuedCopies(bookId, loans) {
  const activeLoans = loans.filter((loan) => {
    return loan.bookId === bookId && loan.returnDate === null;
  });

  return activeLoans.length;
}

export function availableCopies(book, loans) {
  const issuedCount = getIssuedCopies(book.id, loans);
  return book.totalCopies - issuedCount;
}

export async function getBooks() {
  const response = await api.get("/books");
  return response.data;
}

export async function getLoans() {
  const response = await api.get("/loans");
  return response.data;
}

export async function addBook(bookData) {
  const response = await api.post("/books", bookData);
  return response.data;
}

export async function updateBook(bookId, bookData) {
  const response = await api.patch(`/books/${bookId}`, bookData);
  return response.data;
}

export async function deleteBook(bookId) {
  const response = await api.delete(`/books/${bookId}`);
  return response.data;
}

export async function addLoan(loanData) {
  const response = await api.post("/loans", loanData);
  return response.data;
}

export async function markLoanReturned(loanId) {
  const response = await api.patch(`/loans/${loanId}`, {
    returnDate: today(),
  });
  return response.data;
}

export async function deleteLoan(loanId) {
  const response = await api.delete(`/loans/${loanId}`);
  return response.data;
}
