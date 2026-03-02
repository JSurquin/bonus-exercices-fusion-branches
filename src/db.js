// Couche base de données (in-memory pour l'exercice)
const users = [];
const posts = [];

const db = {
  users: {
    findAll: () => [...users],
    findById: (id) => users.find((u) => u.id === id) || null,
    create: (data) => {
      const user = { id: users.length + 1, ...data, createdAt: new Date() };
      users.push(user);
      return user;
    },
    update: (id, data) => {
      const idx = users.findIndex((u) => u.id === id);
      if (idx === -1) return null;
      users[idx] = { ...users[idx], ...data };
      return users[idx];
    },
    delete: (id) => {
      const idx = users.findIndex((u) => u.id === id);
      if (idx === -1) return false;
      users.splice(idx, 1);
      return true;
    },
  },
  posts: {
    findAll: () => [...posts],
    findByUser: (userId) => posts.filter((p) => p.userId === userId),
    create: (data) => {
      const post = { id: posts.length + 1, ...data, createdAt: new Date() };
      posts.push(post);
      return post;
    },
  },
};

module.exports = db;
