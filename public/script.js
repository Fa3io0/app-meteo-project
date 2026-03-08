// Lògica del client (Frontend)
// Comunicació amb el backend via fetch i API REST

const API_URL = '/api/alertes';

const CLASSE_NIVELL = {
  'Verd':    'nivell-verd',
  'Groc':    'nivell-groc',
  'Taronja': 'nivell-taronja',
  'Vermell': 'nivell-vermell',
};

// 1. LLISTAR - Obté totes les alertes del servidor i les renderitza
async function llistarAlertes() {
  try {
    const resposta  = await fetch(API_URL);
    const alertes   = await resposta.json();
    const contenidor = document.getElementById('llista-alertes');
    const comptador  = document.getElementById('total-count');

    comptador.textContent = Array.isArray(alertes) ? alertes.length : 0;

    if (!Array.isArray(alertes) || alertes.length === 0) {
      contenidor.innerHTML = `
        <div class="empty-state">
          <p>Cap alerta registrada al sistema</p>
        </div>`;
      return;
    }

    contenidor.innerHTML = alertes.map(a => crearCardHTML(a)).join('');

  } catch (error) {
    console.error('Error en llistar alertes:', error);
    mostrarToast('Error en carregar les alertes', true);
  }
}

// Funció auxiliar: Genera el HTML d'una targeta d'alerta
function crearCardHTML(alerta) {
  const id          = alerta._id || alerta.id;
  const classNivell = CLASSE_NIVELL[alerta.nivell] || '';
  const estaActiva  = alerta.activa === true || alerta.activa === 'true';

  return `
    <div class="alerta-card ${classNivell}" data-id="${id}">
      <div class="alerta-header">
        <div class="alerta-tipus">${alerta.tipus || 'Desconegut'}</div>
        <span class="badge-nivell ${classNivell}">${alerta.nivell || '—'}</span>
      </div>
      <div class="alerta-area">${alerta.area || 'Àrea no especificada'}</div>
      <div class="alerta-descripcio">${alerta.descripcio || ''}</div>
      <div class="alerta-footer">
        <div class="badge-activa ${estaActiva ? 'activa' : 'inactiva'}">
          ${estaActiva ? 'Activa' : 'Inactiva'}
        </div>
        <div class="card-actions">
          <button class="btn btn-edit" data-id="${id}" onclick="iniciarEdicio('${id}')">Editar</button>
          <button class="btn btn-delete" data-id="${id}" onclick="eliminarAlerta('${id}')">Eliminar</button>
        </div>
      </div>
    </div>`;
}

// 2. CREAR o EDITAR - Comunica el formulari amb l'API
async function guardarAlerta() {
  const id        = document.getElementById('alerta-id').value;
  const tipus     = document.getElementById('tipus').value;
  const nivell    = document.getElementById('nivell').value;
  const area      = document.getElementById('area').value.trim();
  const descripcio= document.getElementById('descripcio').value.trim();
  const activa    = document.getElementById('activa').value === 'true';

  if (!tipus || !nivell || !area) {
    mostrarToast('Tipus, nivell i àrea són obligatoris', true);
    return;
  }

  const dades = { tipus, nivell, area, descripcio, activa };

  try {
    let resposta;
    if (id) {
      resposta = await fetch(`${API_URL}/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(dades),
      });
      mostrarToast('Alerta actualitzada correctament');
    } else {
      resposta = await fetch(API_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(dades),
      });
      mostrarToast('Alerta creada correctament');
    }

    if (!resposta.ok) throw new Error(`Error HTTP: ${resposta.status}`);

    netejarFormulari();
    await llistarAlertes();

  } catch (error) {
    console.error('Error en guardar alerta:', error);
    mostrarToast('Error en guardar l\'alerta', true);
  }
}

// 3. INICIAR EDICIÓ - Omple el formulari amb les dades d'una alerta existent
async function iniciarEdicio(id) {
  try {
    const resposta = await fetch(API_URL);
    const alertes  = await resposta.json();
    const alerta = alertes.find(a => (a._id || a.id) === id);
    
    if (!alerta) { mostrarToast('Alerta no trobada', true); return; }

    document.getElementById('alerta-id').value    = id;
    document.getElementById('tipus').value        = alerta.tipus     || '';
    document.getElementById('nivell').value       = alerta.nivell    || '';
    document.getElementById('area').value         = alerta.area      || '';
    document.getElementById('descripcio').value   = alerta.descripcio|| '';
    document.getElementById('activa').value       = alerta.activa ? 'true' : 'false';

    document.getElementById('form-title').textContent = 'Editar Alerta';
    document.getElementById('btn-cancel').style.display = 'inline-flex';
    document.querySelector('.form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });

  } catch (error) {
    console.error('Error en iniciar edició:', error);
    mostrarToast('Error en carregar l\'alerta', true);
  }
}

// 4. ELIMINAR - Esborra una alerta per ID
async function eliminarAlerta(id) {
  if (!confirm('Segur que vols eliminar aquesta alerta?')) return;

  try {
    const resposta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!resposta.ok) throw new Error(`Error HTTP: ${resposta.status}`);

    mostrarToast('Alerta eliminada');
    await llistarAlertes();

  } catch (error) {
    console.error('Error en eliminar alerta:', error);
    mostrarToast('Error en eliminar l\'alerta', true);
  }
}

// Utilitats de formulari i vista
function netejarFormulari() {
  document.getElementById('alerta-id').value  = '';
  document.getElementById('tipus').value       = '';
  document.getElementById('nivell').value      = '';
  document.getElementById('area').value        = '';
  document.getElementById('descripcio').value  = '';
  document.getElementById('activa').value      = 'true';
  document.getElementById('form-title').textContent = 'Nova Alerta Meteorològica';
  document.getElementById('btn-cancel').style.display = 'none';
}

function cancelarEdicio() {
  netejarFormulari();
}

function mostrarToast(missatge, esError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = missatge;
  toast.style.borderLeftColor = esError ? 'var(--nivell-vermell)' : 'var(--accent-cyan)';
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  llistarAlertes();
});