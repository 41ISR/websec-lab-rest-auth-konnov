const db = require('../config/database');

// Добавить отзыв
function addReview(req, res) {
  const { id: bookId } = req.params;
  const { rating, comment } = req.body;
  const userId = req.user.id;
  
  // Проверяем, существует ли книга
  const book = db.prepare('SELECT id FROM books WHERE id = ?').get(bookId);
  if (!book) {
    return res.status(404).json({ message: 'Книга не найдена' });
  }
  
  const result = db.prepare(`
    INSERT INTO reviews (bookId, userId, rating, comment)
    VALUES (?, ?, ?, ?)
  `).run(bookId, userId, rating, comment);
  
  const newReview = db.prepare(`
    SELECT r.*, u.username 
    FROM reviews r
    JOIN users u ON r.userId = u.id
    WHERE r.id = ?
  `).get(result.lastInsertRowid);
  
  res.status(201).json(newReview);
}

// Получить все отзывы к книге
function getBookReviews(req, res) {
  const { id: bookId } = req.params;
  
  const reviews = db.prepare(`
    SELECT r.*, u.username 
    FROM reviews r
    JOIN users u ON r.userId = u.id
    WHERE r.bookId = ?
    ORDER BY r.createdAt DESC
  `).all(bookId);
  
  res.json(reviews);
}

// Удалить отзыв
function deleteReview(req, res) {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;
  
  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  
  if (!review) {
    return res.status(404).json({ message: 'Отзыв не найден' });
  }
  
  // Проверка прав: только автор или админ
  if (review.userId !== userId && userRole !== 'admin') {
    return res.status(403).json({ message: 'Нет прав для удаления этого отзыва' });
  }
  
  db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  res.json({ message: 'Отзыв успешно удален' });
}

module.exports = { addReview, getBookReviews, deleteReview };