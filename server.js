const express = require('express');
const app = express();
const PORT = 3000;

// Middleware necesario para que Express pueda leer JSON en las peticiones POST
app.use(express.json());

// Simuladores de base de datos en memoria (para que el diseño muestre datos y no se rompa)
let clientesDB = [];
let dentistasDB = [];
let historialDB = [];
let salasDB = [];

// Estructura CSS y barra de navegación común para mantener el diseño idéntico
const layoutSuperior = `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<style>
  body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f9fc; padding-bottom: 120px; }
  ul { list-style-type: none; margin: 0; padding: 0; overflow: hidden; background-color: #3fc079; width: 100%; }
  ul li { float: left; }
  ul li a { display: block; color: white; text-align: center; padding: 14px 20px; text-decoration: none; font-weight: bold; }
  ul li a:hover { background-color: #5ae779; }
  .container { padding: 40px; }
  .card { background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); max-width: 1300px; margin: 0 auto; }
  h2 { color: #333; border-bottom: 2px solid #3fc079; padding-bottom: 10px; margin-top: 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
  table, th, td { border: 1px solid #ddd; }
  th { background-color: #3fc079; color: white; padding: 12px; text-align: left; }
  td { padding: 10px; color: #444; }
  tr:nth-child(even) { background-color: #f9f9f9; }
  tr:hover { background-color: #f1f1f1; }
  .footer { background-color: #222; color: white; padding: 20px; text-align: center; width: 100%; position: fixed; bottom: 0; left: 0; }
  
  /* Estilos comunes para los formularios */
  .form-container { flex: 1; background: #fcfcfc; padding: 20px; border-radius: 8px; border: 1px solid #eee; min-width: 320px; }
  .form-container form { display: flex; flex-direction: column; gap: 12px; }
  .form-container label { font-weight: bold; font-size: 14px; color: #333; }
  .form-container input, .form-container select { width: 100%; padding: 8px; box-sizing: border-box; border: 1px solid #ccc; border-radius: 4px; margin-top: 4px; }
  .form-container button { background-color: #3fc079; color: white; border: none; padding: 12px; font-weight: bold; border-radius: 4px; cursor: pointer; margin-top: 10px; }
  .form-container button:hover { background-color: #5ae779; }
</style>
</head>
<body>
  <ul>
    <li><a href="/">Inicio</a></li>
    <li><a href="/clientes">Clientes</a></li>
    <li><a href="/dentistas">Dentistas</a></li>
    <li><a href="/historial">Historial Clínico</a></li>
    <li><a href="/salas">Salas</a></li>
  </ul>
<div class="container">
  <div class="card">
`;

const layoutInferior = `
  </div>
</div>
<div class="footer">
  <p><b>Nombre:</b> Víctor Hugo Lopez | <b>No. Control:</b> 0860</p>
  <p>4to Semestre | Grupo J | Especialidad: Programación</p>
</div>
</body>
</html>
`;

// ==========================================
// 1. RUTA DE INICIO (HOME)
// ==========================================
app.get('/', (req, res) => {
  res.send(`
    ${layoutSuperior}
    <h2>Bienvenido a la Clínica Dental Víctor</h2>
    <p>Sistema dinámico de gestión e interfaz de diseño responsivo de la aplicación.</p>
    <p>Utilice la barra de navegación superior para acceder a los formularios de registro y visualización de datos.</p>
    ${layoutInferior}
  `);
});

// ==========================================
// 2. SECCIÓN: CLIENTES
// ==========================================
app.get('/clientes', (req, res) => {
  try {
    let filas = '';
    clientesDB.forEach(c => {
      filas += `<tr><td>${c._id}</td><td>${c.nombre_completo}</td><td>${c.edad}</td><td>${c.sexo}</td><td>${c.alergia}</td><td>${c.telefono}</td><td>${c.correo}</td></tr>`;
    });

    res.send(`
      ${layoutSuperior}
      <h2>Gestión de Pacientes (Clientes)</h2>
      <div style="display: flex; gap: 30px; margin-top: 20px; align-items: flex-start;">
        <div class="form-container">
          <h3>Nuevo Registro</h3>
          <form id="formCliente">
            <label>ID Paciente:<input type="text" id="_id" placeholder="Ej: P-011" required></label>
            <label>Nombre Completo:<input type="text" id="nombre_completo" required></label>
            <label>Edad:<input type="number" id="edad" required></label>
            <label>Sexo:
              <select id="sexo">
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </label>
            <label>Alergias:<input type="text" id="alergia" required></label>
            <label>Teléfono:<input type="text" id="telefono" required></label>
            <label>Correo Electrónico:<input type="email" id="correo" required></label>
            <button type="submit">Guardar en Registro</button>
          </form>
        </div>
        <div style="flex: 2; overflow-x: auto;">
          <h3>Registros Activos</h3>
          <table>
            <thead><tr><th>ID</th><th>Nombre</th><th>Edad</th><th>Sexo</th><th>Alergia</th><th>Teléfono</th><th>Correo</th></tr></thead>
            <tbody id="tablaCuerpo">${filas}</tbody>
          </table>
        </div>
      </div>
      <script>
        document.getElementById('formCliente').addEventListener('submit', async (e) => {
          e.preventDefault();
          const nuevo = {
            _id: document.getElementById('_id').value,
            nombre_completo: document.getElementById('nombre_completo').value,
            edad: parseInt(document.getElementById('edad').value),
            sexo: document.getElementById('sexo').value,
            alergia: document.getElementById('alergia').value,
            telefono: document.getElementById('telefono').value,
            correo: document.getElementById('correo').value
          };
          const res = await fetch('/api/clientes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevo)
          });
          if (res.ok) {
            document.getElementById('tablaCuerpo').innerHTML += \`<tr><td>\${nuevo._id}</td><td>\${nuevo.nombre_completo}</td><td>\${nuevo.edad}</td><td>\${nuevo.sexo}</td><td>\${nuevo.alergia}</td><td>\${nuevo.telefono}</td><td>\${nuevo.correo}</td></tr>\`;
            document.getElementById('formCliente').reset();
          } else { alert('Error al guardar'); }
        });
      </script>
      ${layoutInferior}
    `);
  } catch (error) { res.status(500).send('Error'); }
});

app.post('/api/clientes', (req, res) => {
  try { clientesDB.push(req.body); res.status(200).send({ok:true}); } catch (e) { res.status(500).send(e); }
});

// ==========================================
// 3. SECCIÓN: DENTISTAS
// ==========================================
app.get('/dentistas', (req, res) => {
  try {
    let filas = '';
    dentistasDB.forEach(d => {
      filas += `<tr><td>${d._id}</td><td>${d.nombre_doctor}</td><td>${d.especialidad}</td><td>${d.turno}</td><td>${d.telefono}</td><td>${d.cedula}</td><td>${d.rfc}</td><td>${d.horario}</td></tr>`;
    });

    res.send(`
      ${layoutSuperior}
      <h2>Gestión de Dentistas</h2>
      <div style="display: flex; gap: 30px; margin-top: 20px; align-items: flex-start;">
        <div class="form-container">
          <h3>Nuevo Dentista</h3>
          <form id="formDentista">
            <label>ID Doctor:<input type="text" id="_id" placeholder="Ej: D-011" required></label>
            <label>Nombre del Doctor:<input type="text" id="nombre_doctor" required></label>
            <label>Especialidad:<input type="text" id="especialidad" required></label>
            <label>Turno:
              <select id="turno">
                <option value="Mañana">Mañana</option>
                <option value="Tarde">Tarde</option>
              </select>
            </label>
            <label>Teléfono:<input type="text" id="telefono" required></label>
            <label>Cédula:<input type="text" id="cedula" required></label>
            <label>RFC:<input type="text" id="rfc" required></label>
            <label>Horario:<input type="text" id="horario" placeholder="Ej: Lun-Vie 8:00 a 14:00" required></label>
            <button type="submit">Guardar en Registro</button>
          </form>
        </div>
        <div style="flex: 2; overflow-x: auto;">
          <h3>Especialistas Registrados</h3>
          <table>
            <thead><tr><th>ID</th><th>Nombre</th><th>Especialidad</th><th>Turno</th><th>Teléfono</th><th>Cédula</th><th>RFC</th><th>Horario</th></tr></thead>
            <tbody id="tablaDentistas">${filas}</tbody>
          </table>
        </div>
      </div>
      <script>
        document.getElementById('formDentista').addEventListener('submit', async (e) => {
          e.preventDefault();
          const nuevo = {
            _id: document.getElementById('_id').value,
            nombre_doctor: document.getElementById('nombre_doctor').value,
            especialidad: document.getElementById('especialidad').value,
            turno: document.getElementById('turno').value,
            telefono: document.getElementById('telefono').value,
            cedula: document.getElementById('cedula').value,
            rfc: document.getElementById('rfc').value,
            horario: document.getElementById('horario').value
          };
          const res = await fetch('/api/dentistas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevo)
          });
          if (res.ok) {
            document.getElementById('tablaDentistas').innerHTML += \`<tr><td>\${nuevo._id}</td><td>\${nuevo.nombre_doctor}</td><td>\${nuevo.especialidad}</td><td>\${nuevo.turno}</td><td>\${nuevo.telefono}</td><td>\${nuevo.cedula}</td><td>\${nuevo.rfc}</td><td>\${nuevo.horario}</td></tr>\`;
            document.getElementById('formDentista').reset();
          } else { alert('Error al guardar'); }
        });
      </script>
      ${layoutInferior}
    `);
  } catch (error) { res.status(500).send('Error'); }
});

app.post('/api/dentistas', (req, res) => {
  try { dentistasDB.push(req.body); res.status(200).send({ok:true}); } catch (e) { res.status(500).send(e); }
});

// ==========================================
// 4. SECCIÓN: HISTORIAL CLÍNICO
// ==========================================
app.get('/historial', (req, res) => {
  try {
    let filas = '';
    historialDB.forEach(h => {
      filas += `<tr><td>${h._id}</td><td>${h.doctor_responsable}</td><td>${h.historial_clinico}</td><td>${h.sala}</td><td>${h.duracion_min}</td><td>${h.hora_atencion}</td><td>$${h.adeudo}</td><td>${h.reprogramacion}</td></tr>`;
    });

    res.send(`
      ${layoutSuperior}
      <h2>Gestión de Historial Clínico</h2>
      <div style="display: flex; gap: 30px; margin-top: 20px; align-items: flex-start;">
        <div class="form-container">
          <h3>Nuevo Historial</h3>
          <form id="formHistorial">
            <label>ID Historial:<input type="text" id="_id" placeholder="Ej: HC-011" required></label>
            <label>Doctor Responsable:<input type="text" id="doctor_responsable" required></label>
            <label>Tratamiento / Historial:<input type="text" id="historial_clinico" required></label>
            <label>Sala:<input type="text" id="sala" placeholder="Ej: Uno, Dos..." required></label>
            <label>Duración (min):<input type="number" id="duracion_min" required></label>
            <label>Hora de Atención:<input type="text" id="hora_atencion" placeholder="Ej: 4:30 pm" required></label>
            <label>Adeudo ($):<input type="number" id="adeudo" required></label>
            <label>Reprogramación:<input type="text" id="reprogramacion" placeholder="Ninguna o Nueva fecha" required></label>
            <button type="submit">Guardar en Registro</button>
          </form>
        </div>
        <div style="flex: 2; overflow-x: auto;">
          <h3>Historial de Tratamientos</h3>
          <table>
            <thead><tr><th>ID</th><th>Doctor</th><th>Tratamiento</th><th>Sala</th><th>Duración</th><th>Hora</th><th>Adeudo</th><th>Reprogramación</th></tr></thead>
            <tbody id="tablaHistorial">${filas}</tbody>
          </table>
        </div>
      </div>
      <script>
        document.getElementById('formHistorial').addEventListener('submit', async (e) => {
          e.preventDefault();
          const nuevo = {
            _id: document.getElementById('_id').value,
            doctor_responsable: document.getElementById('doctor_responsable').value,
            historial_clinico: document.getElementById('historial_clinico').value,
            sala: document.getElementById('sala').value,
            duracion_min: parseInt(document.getElementById('duracion_min').value),
            hora_atencion: document.getElementById('hora_atencion').value,
            adeudo: parseFloat(document.getElementById('adeudo').value),
            reprogramacion: document.getElementById('reprogramacion').value
          };
          const res = await fetch('/api/historial', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevo)
          });
          if (res.ok) {
            document.getElementById('tablaHistorial').innerHTML += \`<tr><td>\${nuevo._id}</td><td>\${nuevo.doctor_responsable}</td><td>\${nuevo.historial_clinico}</td><td>\${nuevo.sala}</td><td>\${nuevo.duracion_min}</td><td>\${nuevo.hora_atencion}</td><td>\$\${nuevo.adeudo}</td><td>\${nuevo.reprogramacion}</td></tr>\`;
            document.getElementById('formHistorial').reset();
          } else { alert('Error al guardar'); }
        });
      </script>
      ${layoutInferior}
    `);
  } catch (error) { res.status(500).send('Error'); }
});

app.post('/api/historial', (req, res) => {
  try { historialDB.push(req.body); res.status(200).send({ok:true}); } catch (e) { res.status(500).send(e); }
});

// ==========================================
// 5. SECCIÓN: SALAS
// ==========================================
app.get('/salas', (req, res) => {
  try {
    let filas = '';
    salasDB.forEach(s => {
      filas += `<tr><td>${s._id}</td><td>${s.tipo_sala}</td><td>${s.estado}</td><td>${s.equipamiento}</td><td>${s.ultima_limpieza}</td><td>${s.eficiencia_operativa}</td></tr>`;
    });

    res.send(`
      ${layoutSuperior}
      <h2>Gestión de Salas</h2>
      <div style="display: flex; gap: 30px; margin-top: 20px; align-items: flex-start;">
        <div class="form-container">
          <h3>Nueva Sala</h3>
          <form id="formSala">
            <label>ID Sala:<input type="text" id="_id" placeholder="Ej: S-011" required></label>
            <label>Tipo de Sala:<input type="text" id="tipo_sala" placeholder="Ej: Consulta, Rayos X" required></label>
            <label>Estado:
              <select id="estado">
                <option value="Disponible">Disponible</option>
                <option value="Ocupada">Ocupada</option>
                <option value="Mantenimiento">Mantenimiento</option>
              </select>
            </label>
            <label>Equipamiento:<input type="text" id="equipamiento" required></label>
            <label>Última Limpieza:<input type="text" id="ultima_limpieza" placeholder="Ej: 15 minutos" required></label>
            <label>Eficiencia Operativa:<input type="text" id="eficiencia_operativa" required></label>
            <button type="submit">Guardar en Registro</button>
          </form>
        </div>
        <div style="flex: 2; overflow-x: auto;">
          <h3>Estado de las Áreas</h3>
          <table>
            <thead><tr><th>ID</th><th>Tipo de Sala</th><th>Estado</th><th>Equipamiento</th><th>Última Limpieza</th><th>Eficiencia</th></tr></thead>
            <tbody id="tablaSalas">${filas}</tbody>
          </table>
        </div>
      </div>
      <script>
        document.getElementById('formSala').addEventListener('submit', async (e) => {
          e.preventDefault();
          const nuevo = {
            _id: document.getElementById('_id').value,
            tipo_sala: document.getElementById('tipo_sala').value,
            estado: document.getElementById('estado').value,
            equipamiento: document.getElementById('equipamiento').value,
            ultima_limpieza: document.getElementById('ultima_limpieza').value,
            eficiencia_operativa: document.getElementById('eficiencia_operativa').value
          };
          const res = await fetch('/api/salas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevo)
          });
          if (res.ok) {
            document.getElementById('tablaSalas').innerHTML += \`<tr><td>\${nuevo._id}</td><td>\${nuevo.tipo_sala}</td><td>\${nuevo.estado}</td><td>\${nuevo.equipamiento}</td><td>\${nuevo.ultima_limpieza}</td><td>\${nuevo.eficiencia_operativa}</td></tr>\`;
            document.getElementById('formSala').reset();
          } else { alert('Error al guardar'); }
        });
      </script>
      ${layoutInferior}
    `);
  } catch (error) { res.status(500).send('Error'); }
});

app.post('/api/salas', (req, res) => {
  try { salasDB.push(req.body); res.status(200).send({ok:true}); } catch (e) { res.status(500).send(e); }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});