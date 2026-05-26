document.addEventListener('DOMContentLoaded', async () => {
  const id = new URLSearchParams(location.search).get('id');
  const box = document.querySelector('#productBox');

  if(!id){
    box.innerHTML = '<div class="small">Producto no encontrado.</div>';
    return;
  }

  try{
    const p = await API.get('/api/products/' + id);
    box.innerHTML = renderProduct(p);

    document.querySelector('#btnAdd').addEventListener('click', async () => {
      const qty = Number(document.querySelector('#qty').value || 1);
      await API.send(`/api/cart/${USER_ID}`, 'POST', { product_id: p.id, quantity: qty });
      await updateCartBadge();
      alert('Agregado al carrito');
    });
  }catch(e){
    box.innerHTML = '<div class="small">No se pudo cargar el producto.</div>';
  }
});

function renderProduct(p){
  return `
  <div class="card">
    <div class="row" style="justify-content:space-between; align-items:flex-start; gap:16px">
      <div style="flex:1">
        <img src="${p.imagen_url || 'https://picsum.photos/seed/p'+p.id+'/800/600'}" alt="${escapeHtml(p.nombre)}" style="width:100%;max-height:320px;object-fit:cover;border-radius:14px;border:1px solid var(--line)" />
      </div>
      <div style="flex:1">
        <div class="badge">${escapeHtml(p.categoria)}</div>
        <h2 style="margin:10px 0 6px">${escapeHtml(p.nombre)}</h2>
        <div class="p">${escapeHtml(p.descripcion || '')}</div>
        <div class="row" style="justify-content:space-between">
          <div class="price" style="font-size:22px;font-weight:800;color:#bbf7d0">$${Number(p.precio).toFixed(2)}</div>
          <div class="small">Stock: ${p.stock}</div>
        </div>
        <div style="margin-top:12px" class="row">
          <div style="max-width:120px">
            <label>Cantidad</label>
            <input id="qty" class="input" type="number" min="1" value="1" />
          </div>
          <button id="btnAdd" class="btn primary">Agregar al carrito</button>
          <a class="btn ghost" href="/catalog">Volver</a>
        </div>
      </div>
    </div>
  </div>`;
}

function escapeHtml(str){
  return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
}
