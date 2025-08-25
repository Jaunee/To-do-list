(function () {
  const KEY = 'todos-v1';
  const AVATAR_KEY = 'avatar-dataurl';

  window.loadTodos = function () {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  };

  window.saveTodos = function (todos) {
    try {
      localStorage.setItem(KEY, JSON.stringify(todos));
    } catch (e) {}
  };

  // Avatar helpers
  window.loadAvatar = function () {
    try { return localStorage.getItem(AVATAR_KEY) || ''; } catch (e) { return ''; }
  };
  window.saveAvatar = function (dataUrl) {
    try { localStorage.setItem(AVATAR_KEY, dataUrl || ''); } catch (e) {}
  };
  window.clearAvatarStorage = function () {
    try { localStorage.removeItem(AVATAR_KEY); } catch (e) {}
  };
})();
