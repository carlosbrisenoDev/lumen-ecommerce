const API = {
  async get(url){
    const token = localStorage.getItem('token');
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(url, { headers });
    if(!res.ok) throw new Error('Error GET ' + url);
    return res.json();
  },
  async send(url, method, data){
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined
    });
    if(res.status === 204) return null;
    if(!res.ok) throw new Error('Error ' + method + ' ' + url);
    return res.json();
  }
};

// Obtener USER_ID de localStorage si existe, o usar 2 (Cliente por defecto)
const getUserId = () => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      return user.id || 2;
    } catch(e) {}
  }
  return 2;
};

// Getter dinámico para USER_ID
Object.defineProperty(window, 'USER_ID', {
  get: () => getUserId(),
  configurable: true,
  enumerable: true
});
