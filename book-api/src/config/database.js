const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

// Создаем БД в корне проекта
const dbPath = path.join(process.cwd(), 'library.db');
const db = new Database(dbPath);

console.log('📁 База данных:', dbPath);

// Включаем поддержку внешних ключей
db.pragma('foreign_keys = ON');

// Создаем таблицы
function initializeDatabase() {
  console.log('📦 Создание таблиц...');
  
  // Таблица пользователей
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Таблица книг
  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      year INTEGER,
      genre TEXT,
      description TEXT,
      createdBy INTEGER NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Таблица отзывов
  db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bookId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      rating INTEGER CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  console.log('✅ Таблицы созданы');
  
  // Добавляем тестовые данные
  insertTestData();
}

function insertTestData() {
  // Проверяем, есть ли уже админ
  const adminExists = db.prepare('SELECT * FROM users WHERE username = ?').get('admin');
  
  if (adminExists) {
    console.log('ℹ️ Тестовые данные уже есть');
    return;
  }

  console.log('➕ Добавление тестовых данных...');

  try {
    // Создаем админа
    const hashedAdminPassword = bcrypt.hashSync('qwerty123', 10);
    const adminResult = db.prepare(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)'
    ).run('admin', 'admin@library.com', hashedAdminPassword, 'admin');

    // Создаем обычного пользователя
    const hashedUserPassword = bcrypt.hashSync('qwerty123', 10);
    const userResult = db.prepare(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)'
    ).run('user', 'user@library.com', hashedUserPassword, 'user');

    // Добавляем 5 книг
    const books = [
      { title: 'Великий Гэтсби', author: 'Фрэнсис Скотт Фицджеральд', year: 1925, genre: 'Классика', description: 'История о загадочном миллионере и его любви' },
      { title: '1984', author: 'Джордж Оруэлл', year: 1949, genre: 'Антиутопия', description: 'Роман о тоталитарном режиме' },
      { title: 'Убить пересмешника', author: 'Харпер Ли', year: 1960, genre: 'Драма', description: 'История о расовой несправедливости' },
      { title: 'Гордость и предубеждение', author: 'Джейн Остин', year: 1813, genre: 'Роман', description: 'Классический роман о любви' },
      { title: 'Мастер и Маргарита', author: 'Михаил Булгаков', year: 1967, genre: 'Мистика', description: 'Мистический роман о дьяволе в Москве' }
    ];

    const insertBook = db.prepare(
      'INSERT INTO books (title, author, year, genre, description, createdBy) VALUES (?, ?, ?, ?, ?, ?)'
    );

    const bookIds = [];
    for (const book of books) {
      const result = insertBook.run(book.title, book.author, book.year, book.genre, book.description, adminResult.lastInsertRowid);
      bookIds.push(result.lastInsertRowid);
      console.log(`  ✓ Книга: ${book.title}`);
    }

    // Добавляем 5 отзывов
    const reviews = [
      { bookId: bookIds[0], userId: userResult.lastInsertRowid, rating: 5, comment: 'Шедевр! Обязательно к прочтению' },
      { bookId: bookIds[1], userId: userResult.lastInsertRowid, rating: 5, comment: 'Пророческая книга' },
      { bookId: bookIds[2], userId: adminResult.lastInsertRowid, rating: 4, comment: 'Очень трогательная история' },
      { bookId: bookIds[3], userId: userResult.lastInsertRowid, rating: 5, comment: 'Великолепно!' },
      { bookId: bookIds[4], userId: adminResult.lastInsertRowid, rating: 5, comment: 'Гениальное произведение' }
    ];

    const insertReview = db.prepare(
      'INSERT INTO reviews (bookId, userId, rating, comment) VALUES (?, ?, ?, ?)'
    );

    for (const review of reviews) {
      insertReview.run(review.bookId, review.userId, review.rating, review.comment);
      console.log(`  ✓ Отзыв для книги ID ${review.bookId}`);
    }

    console.log('✅ Тестовые данные добавлены!');
    console.log('📋 Данные для входа:');
    console.log('   Админ:   admin / qwerty123');
    console.log('   Пользователь: user / qwerty123');
  } catch (error) {
    console.error('❌ Ошибка при добавлении данных:', error.message);
  }
}

// Инициализируем БД
try {
  initializeDatabase();
  console.log('✅ База данных готова');
} catch (error) {
  console.error('❌ Ошибка инициализации БД:', error.message);
  process.exit(1);
}

module.exports = db;