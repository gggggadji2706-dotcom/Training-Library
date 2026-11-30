// Локальная база данных каталога Training Library.
const courseDB = (() => {
  let db;
  function open(initialCourses) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('TrainingLibrary', 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore('courses', { keyPath: 'id' });
        store.createIndex('category', 'category');
        initialCourses.forEach(course => store.add(course));
      };
      request.onsuccess = () => { db = request.result; resolve(db); };
      request.onerror = () => reject(request.error);
    });
  }
  function query(mode, action) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction('courses', mode);
      const request = action(tx.objectStore('courses'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  return {
    open,
    getAll: () => query('readonly', store => store.getAll()),
    add: course => query('readwrite', store => store.add(course)),
    remove: id => query('readwrite', store => store.delete(id)),
    clear: () => query('readwrite', store => store.clear()),
    byCategory: category => query('readonly', store => store.index('category').getAll(category))
  };
})();
