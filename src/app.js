// src/app.js
export function mountApp(root) {
  root.innerHTML = template();

  const operInput = root.querySelector('#operacion');
  const tipoSelect = root.querySelector('#tipo');
  const btnGenerar = root.querySelector('#btnGenerar');
  const btnLimpiar = root.querySelector('#btnLimpiar');
  const resultadoBox = root.querySelector('#resultadoText');
  const desgloseBox = root.querySelector('#desgloseText');
  const historialContainer = root.querySelector('#historialList');

  let historial = loadHistorial();

  renderHistorial();

  function validarExpresion(exp) {
    if (!exp || !exp.trim()) return { ok: false, msg: 'Expresión vacía' };
    const safe = /^[0-9+\-*/().\s]+$/;
    if (!safe.test(exp)) return { ok: false, msg: 'Expresión contiene caracteres no permitidos' };
    const open = (exp.match(/\(/g) || []).length;
    const close = (exp.match(/\)/g) || []).length;
    if (open !== close) return { ok: false, msg: 'Paréntesis desbalanceados' };
    return { ok: true };
  }

  function calcular(exp, tipo) {
    const value = Function(`"use strict"; return (${exp})`)();
    const result = {};
    if (tipo === 'triplo' || tipo === 'ambos') result.triplo = value * 3;
    if (tipo === 'cuadruplo' || tipo === 'ambos') result.cuadruplo = value * 4;
    result.base = value;
    return result;
  }

  function generar() {
    const exp = operInput.value;
    const tipo = tipoSelect.value;
    const val = validarExpresion(exp);
    if (!val.ok) {
      alert(`Error: ${val.msg}`);
      return;
    }
    try {
      const calc = calcular(exp, tipo);
      let desglose = `Resultado base: ${calc.base}\n`;
      if (calc.triplo !== undefined) desglose += `Triplo = ${calc.base} * 3 = ${calc.triplo}\n`;
      if (calc.cuadruplo !== undefined) desglose += `Cuádruplo = ${calc.base} * 4 = ${calc.cuadruplo}\n`;

      resultadoBox.textContent = Object.entries(calc)
        .filter(([k]) => k !== 'base')
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n');

      desgloseBox.textContent = desglose.trim();

      historial.unshift({
        expresion: exp,
        tipo,
        base: calc.base,
        resultado: resultadoBox.textContent,
        fecha: new Date().toLocaleString(),
      });

      saveHistorial();
      renderHistorial();
    } catch {
      alert('Error al evaluar la operación');
    }
  }

  function limpiarCampos() {
    operInput.value = '';
    resultadoBox.textContent = '';
    desgloseBox.textContent = '';
  }

  function renderHistorial() {
    historialContainer.innerHTML = historial.length
      ? historial
          .map(
            (item) => `
          <li class="hist-item">
            <span class="fecha">${item.fecha}</span>
            <p><strong>${item.expresion}</strong> (${item.tipo})</p>
            <p>${item.resultado}</p>
          </li>`
          )
          .join('')
      : '<p class="vacio">No hay operaciones aún.</p>';
  }

  function saveHistorial() {
    localStorage.setItem('historialCalc', JSON.stringify(historial));
  }

  function loadHistorial() {
    return JSON.parse(localStorage.getItem('historialCalc') || '[]');
  }

  btnGenerar.addEventListener('click', generar);
  btnLimpiar.addEventListener('click', limpiarCampos);
}

function template() {
  return `
  <div class="container">
    <h1 class="titulo">Calculadora de Triplos y Cuádruplos</h1>
    <div class="calc-box">
      <label>Ingresa una operación:</label>
      <input type="text" id="operacion" placeholder="Ejemplo: (5+3)*2" />
      
      <label>Selecciona tipo:</label>
      <select id="tipo">
        <option value="triplo">Triplo</option>
        <option value="cuadruplo">Cuádruplo</option>
        <option value="ambos">Ambos</option>
      </select>

      <div class="botones">
        <button id="btnGenerar" class="btn verde">Generar</button>
        <button id="btnLimpiar" class="btn rojo">Limpiar</button>
      </div>

      <div class="resultado">
        <h3>Resultado:</h3>
        <pre id="resultadoText"></pre>
      </div>
      <div class="desglose">
        <h3>Desglose:</h3>
        <pre id="desgloseText"></pre>
      </div>
    </div>

    <div class="historial">
      <h2>Historial</h2>
      <ul id="historialList"></ul>
    </div>
  </div>
  `;
}
