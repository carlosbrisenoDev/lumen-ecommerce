document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.querySelector('#loginForm');
  const loginError = document.querySelector('#loginError');

  // Redirigir si ya está logueado
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      if (user.rol === 'admin') {
        window.location.href = '/admin';
      } else {
        window.location.href = '/';
      }
      return;
    } catch (e) {
      localStorage.clear();
    }
  }

  loginForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    loginError.style.display = 'none';
    loginError.textContent = '';

    const email = document.querySelector('#email').value;
    const password = document.querySelector('#password').value;

    try {
      const res = await API.send('/api/auth/login', 'POST', { email, password });
      
      // Guardar sesión
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));

      // Determinar redirección
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect');
      if (redirect) {
        window.location.href = redirect;
      } else if (res.user.rol === 'admin') {
        window.location.href = '/admin';
      } else {
        window.location.href = '/';
      }
    } catch (error) {
      console.error(error);
      loginError.textContent = 'Correo o contraseña incorrectos. Por favor, intenta de nuevo.';
      loginError.style.display = 'block';
    }
  });
});
