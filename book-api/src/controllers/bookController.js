const db = require('../config/database');

// Получить все книги с фильтрацией
function getAllBooks(req, res) {
  const { genre, author } = req.query;
  
  let query = `
    SELECT b.*, u.username as addedBy 
    FROM books b
    JOIN users u ON b.createdBy = u.id
  `;
  const params = [];
  
  if (genre || author) {
    query += ' WHERE ';
    if (genre) {
      query += 'b.genre = ?';
      params.push(genre);
    }
    if (genre && author) {
      query += ' AND ';
    }
    if (author) {
      query += 'b.author LIKE ?';
      params.push(`%${author}%`);
    }
  }
  
  query += ' ORDER BY b.createdAt DESC';
  
  const books = db.prepare(query).all(params);
  res.json(books);
}

// Получить книгу по ID с отзывами
function getBookById(req, res) {
  const { id } = req.params;
  
  const book = db.prepare(`
    SELECT b.*, u.username as addedBy 
    FROM books b
    JOIN users u ON b.createdBy = u.id
    WHERE b.id = ?
  `).get(id);
  
  if (!book) {
    return res.status(404).json({ message: 'Книга не найдена' });
  }
  
  const reviews = db.prepare(`
    SELECT r.*, u.username 
    FROM reviews r
    JOIN users u ON r.userId = u.id
    WHERE r.bookId = ?
    ORDER BY r.createdAt DESC
  `).all(id);
  
  res.json({ ...book, reviews });
}

// Добавить книгу
function addBook(req, res) {
  const { title, author, year, genre, description } = req.body;
  const userId = req.user.id;
  
  const result = db.prepare(`
    INSERT INTO books (title, author, year, genre, description, createdBy)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(title, author, year, genre, description, userId);
  
  const newBook = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(newBook);
}

// Обновить книгу
function updateBook(req, res) {
  const { id } = req.params;
  const { title, author, year, genre, description } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;
  
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  
  if (!book) {
    return res.status(404).json({ message: 'Книга не найдена' });
  }
  
  // Проверка прав: только автор или админ
  if (book.createdBy !== userId && userRole !== 'admin') {
    return res.status(403).json({ message: 'Нет прав для редактирования этой книги' });
  }
  
  db.prepare(`
    UPDATE books 
    SET title = ?, author = ?, year = ?, genre = ?, description = ?
    WHERE id = ?
  `).run(title, author, year, genre, description, id);
  
  const updatedBook = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  res.json(updatedBook);
}

// Удалить книгу
function deleteBook(req, res) {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;
  
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
  
  if (!book) {
    return res.status(404).json({ message: 'Книга не найдена' });
  }
  
  // Проверка прав: только автор или админ
  if (book.createdBy !== userId && userRole !== 'admin') {
    return res.status(403).json({ message: 'Нет прав для удаления этой книги' });
  }
  
  db.prepare('DELETE FROM books WHERE id = ?').run(id);
  res.json({ message: 'Книга успешно удалена' });
}

module.exports = { getAllBooks, getBookById, addBook, updateBook, deleteBook };