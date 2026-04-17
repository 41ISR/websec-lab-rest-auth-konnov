const db = require('../config/database');

// Получить всех пользователей
function getAllUsers(req, res) {
  const users = db.prepare(`
    SELECT id, username, email, role, createdAt 
    FROM users
    ORDER BY createdAt DESC
  `).all();
  
  res.json(users);
}

// Удалить пользователя
function deleteUser(req, res) {
  const { id } = req.params;
  
  // Нельзя удалить самого себя
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: 'Нельзя удалить самого себя' });
  }
  
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }
  
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ message: 'Пользователь успешно удален' });
}

module.exports = { getAllUsers, deleteUser };