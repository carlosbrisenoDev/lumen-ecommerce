// Panel de administración (con control de sesión de administrador)
document.addEventListener('DOMContentLoaded', async () => {
  // Verificar autenticación
  const userStr = localStorage.getItem('user');
  const token = localStorage.getItem('token');
  let isAdmin = false;
  if (userStr && token) {
    try {
      const user = JSON.parse(userStr);
      if (user.rol === 'admin') {
        isAdmin = true;
      }
    } catch(e) {}
  }

  if (!isAdmin) {
    window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
    return;
  }

  const catList = document.querySelector('#catList');
  const prodList = document.querySelector('#prodList');

  const catForm = document.querySelector('#catForm');
  const prodForm = document.querySelector('#prodForm');

  const prodCategory = document.querySelector('#prod_categoria_id');

  async function loadCategories(){
    const cats = await API.get('/api/categories');

    catList.innerHTML = cats.map(c => `
      <tr>
        <td>${c.id}</td>
        <td>${escapeHtml(c.nombre)}</td>
        <td style="text-align:right">
          <button class="btn ghost" data-cat-edit="${c.id}" data-cat-name="${escapeHtml(c.nombre)}">Editar</button>
          <button class="btn danger" data-cat-del="${c.id}">Borrar</button>
        </td>
      </tr>
    `).join('');

    prodCategory.innerHTML = cats.map(c => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');

    // handlers
    catList.querySelectorAll('[data-cat-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelector('#cat_id').value = btn.dataset.catEdit;
        document.querySelector('#cat_nombre').value = btn.dataset.catName;
      });
    });

    catList.querySelectorAll('[data-cat-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if(!confirm('¿Borrar categoría? (Si tiene productos puede fallar)')) return;
        await API.send('/api/categories/' + btn.dataset.catDel, 'DELETE');
        loadAll();
      });
    });
  }

  async function loadProducts(){
    const prods = await API.get('/api/products');

    prodList.innerHTML = prods.map(p => `
      <tr>
        <td>${p.id}</td>
        <td>${escapeHtml(p.nombre)}</td>
        <td>${escapeHtml(p.categoria)}</td>
        <td>$${Number(p.precio).toFixed(2)}</td>
        <td style="text-align:right">
          <button class="btn ghost" data-prod-edit="${p.id}">Editar</button>
          <button class="btn danger" data-prod-del="${p.id}">Inactivar</button>
        </td>
      </tr>
    `).join('');

    prodList.querySelectorAll('[data-prod-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if(!confirm('¿Inactivar producto?')) return;
        await API.send('/api/products/' + btn.dataset.prodDel, 'DELETE');
        loadAll();
      });
    });

    prodList.querySelectorAll('[data-prod-edit]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const p = await API.get('/api/products/' + btn.dataset.prodEdit);
        // llenar form
        document.querySelector('#prod_id').value = p.id;
        document.querySelector('#prod_categoria_id').value = p.categoria_id;
        document.querySelector('#prod_nombre').value = p.nombre;
        document.querySelector('#prod_descripcion').value = p.descripcion || '';
        document.querySelector('#prod_precio').value = p.precio;
        document.querySelector('#prod_imagen_url').value = p.imagen_url || '';
        document.querySelector('#prod_stock').value = p.stock;
      });
    });
  }

  async function loadAll(){
    await loadCategories();
    await loadProducts();
  }

  catForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const id = document.querySelector('#cat_id').value;
    const nombre = document.querySelector('#cat_nombre').value.trim();
    if(!nombre) return alert('Pon un nombre');

    if(id){
      await API.send('/api/categories/' + id, 'PUT', { nombre });
    }else{
      await API.send('/api/categories', 'POST', { nombre });
    }

    catForm.reset();
    loadAll();
  });

  prodForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const id = document.querySelector('#prod_id').value;

    const data = {
      categoria_id: Number(document.querySelector('#prod_categoria_id').value),
      nombre: document.querySelector('#prod_nombre').value.trim(),
      descripcion: document.querySelector('#prod_descripcion').value,
      precio: Number(document.querySelector('#prod_precio').value),
      imagen_url: document.querySelector('#prod_imagen_url').value,
      stock: Number(document.querySelector('#prod_stock').value || 10),
      activo: 1
    };

    if(!data.nombre || !data.precio) return alert('Nombre y precio son requeridos');

    if(id){
      await API.send('/api/products/' + id, 'PUT', data);
    }else{
      await API.send('/api/products', 'POST', data);
    }

    prodForm.reset();
    loadProducts();
  });

  document.querySelector('#btnResetCat').addEventListener('click', () => catForm.reset());
  document.querySelector('#btnResetProd').addEventListener('click', () => prodForm.reset());

  try{
    await loadAll();
  }catch(e){
    document.querySelector('#adminMsg').innerHTML = '<div class="card">No se pudo cargar la administración. Revisa la conexión a la base de datos.</div>';
  }
});

function escapeHtml(str){
  return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
}
