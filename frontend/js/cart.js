document.addEventListener('DOMContentLoaded', async () => {
  const box = document.querySelector('#cartBox');

  async function load(){
    try{
      const items = await API.get(`/api/cart/${USER_ID}`);
      box.innerHTML = render(items);
      attachHandlers(items);
      await updateCartBadge();
    }catch(e){
      box.innerHTML = '<div class="small">No se pudo cargar el carrito.</div>';
    }
  }

  function attachHandlers(){
    document.querySelectorAll('[data-action="qty"]').forEach(input => {
      input.addEventListener('change', async (ev) => {
        const itemId = ev.target.dataset.itemId;
        const qty = Number(ev.target.value || 1);
        await API.send(`/api/cart/item/${itemId}`, 'PUT', { quantity: qty });
        load();
      });
    });

    document.querySelectorAll('[data-action="del"]').forEach(btn => {
      btn.addEventListener('click', async (ev) => {
        const itemId = ev.target.dataset.itemId;
        await API.send(`/api/cart/item/${itemId}`, 'DELETE');
        load();
      });
    });

    const btnClear = document.querySelector('#btnClear');
    if(btnClear) btnClear.addEventListener('click', async () => {
      await API.send(`/api/cart/${USER_ID}/clear`, 'POST');
      load();
    });
  }

  load();
});

function render(items){
  if(!items.length){
    return `<div class="card"><div class="small">Tu carrito está vacío. Ve al <a class="link" href="/catalog">catálogo</a>.</div></div>`;
  }

  const total = items.reduce((s,i)=> s + i.cantidad * Number(i.precio), 0);

  return `
  <div class="card">
    <table class="table">
      <thead>
        <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr>
      </thead>
      <tbody>
        ${items.map(i => `
          <tr>
            <td>
              <div style="display:flex;gap:10px;align-items:center">
                <img src="${i.imagen_url || 'https://picsum.photos/seed/p'+i.producto_id+'/200/160'}" style="width:64px;height:48px;object-fit:cover;border-radius:10px;border:1px solid var(--line)" />
                <a href="/product?id=${i.producto_id}">${escapeHtml(i.nombre)}</a>
              </div>
            </td>
            <td>$${Number(i.precio).toFixed(2)}</td>
            <td style="max-width:140px">
              <input class="input" data-action="qty" data-item-id="${i.id}" type="number" min="1" value="${i.cantidad}" />
            </td>
            <td>$${(i.cantidad * Number(i.precio)).toFixed(2)}</td>
            <td><button class="btn danger" data-action="del" data-item-id="${i.id}">Quitar</button></td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div class="row" style="justify-content:space-between;margin-top:12px">
      <button id="btnClear" class="btn ghost">Vaciar carrito</button>
      <div style="text-align:right">
        <div class="small">Total</div>
        <div style="font-size:22px;font-weight:800;color:#bbf7d0">$${total.toFixed(2)}</div>
      </div>
    </div>

    <div class="row" style="justify-content:flex-end;margin-top:10px">
      <a class="btn primary" href="/contact">Confirmar pedido</a>
    </div>
  </div>`;
}

function escapeHtml(str){
  return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
}
