import express from 'express';
const app = express();
const port = 3000;

app.use(express.json());

let alumnos = [];

const calcularPromedio = (nota_1, nota_2, nota_3) => {
  return (nota_1 + nota_2 + nota_3) / 3;
};

const obtenerEstado = (promedio) => {
  if (promedio < 6) return 'Reprobado';
  if (promedio >= 6 && promedio < 8) return 'Aprobado';
  return 'Promocionado';
};

const validarNotas = (nota_1, nota_2, nota_3) => {
  return typeof nota_1 === 'number' && nota_1 >= 0 && nota_1 <= 10 &&
         typeof nota_2 === 'number' && nota_2 >= 0 && nota_2 <= 10 &&
         typeof nota_3 === 'number' && nota_3 >= 0 && nota_3 <= 10;
};

app.get('/alumnos', (req, res) => {
  const alumnosConPromedio = alumnos.map(alumno => {
    const promedio = calcularPromedio(alumno.nota_1, alumno.nota_2, alumno.nota_3);
    const estado = obtenerEstado(promedio);
    
    return {
      nombre: alumno.nombre,
      nota_1: alumno.nota_1,
      nota_2: alumno.nota_2,
      nota_3: alumno.nota_3,
      promedio: Math.round(promedio * 100) / 100,
      estado: estado
    };
  });
  
  res.json(alumnosConPromedio);
});

app.get('/alumnos/:nombre', (req, res) => {
  const nombre = req.params.nombre;
  const alumno = alumnos.find(a => a.nombre.toLowerCase() === nombre.toLowerCase());
  
  if (!alumno) {
    return res.status(404).json({ success: false, mensaje: 'Alumno no encontrado' });
  }
  
  const promedio = calcularPromedio(alumno.nota_1, alumno.nota_2, alumno.nota_3);
  const estado = obtenerEstado(promedio);
  
  res.json({
    nombre: alumno.nombre,
    nota_1: alumno.nota_1,
    nota_2: alumno.nota_2,
    nota_3: alumno.nota_3,
    promedio: Math.round(promedio * 100) / 100,
    estado: estado
  });
});

app.post('/alumnos', (req, res) => {
  const { nombre, nota_1, nota_2, nota_3 } = req.body;
  
  if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
    return res.status(400).json({ success: false, mensaje: 'Debe ingresar un nombre valido' });
  }
  
  if (!validarNotas(nota_1, nota_2, nota_3)) {
    return res.status(400).json({ success: false, mensaje: 'Las notas deben ser números entre 0 y 10' });
  }
  
  const alumnoExistente = alumnos.find(a => a.nombre.toLowerCase() === nombre.trim().toLowerCase());
  if (alumnoExistente) {
    return res.status(409).json({ success: false, mensaje: 'Ya existe un alumno con ese nombre' });
  }
  
  const nuevoAlumno = {
    nombre: nombre.trim(),
    nota_1,
    nota_2,
    nota_3
  };
  
  alumnos.push(nuevoAlumno);
  
  const promedio = calcularPromedio(nota_1, nota_2, nota_3);
  const estado = obtenerEstado(promedio);
  
  res.json({ success: true, data: {
    alumno: {
      nombre: nuevoAlumno.nombre,
      nota_1: nuevoAlumno.nota_1,
      nota_2: nuevoAlumno.nota_2,
      nota_3: nuevoAlumno.nota_3,
      promedio: Math.round(promedio * 100) / 100,
      estado: estado
    }}
  });
});

app.put('/alumnos/:nombre', (req, res) => {
  const nombreOriginal = req.params.nombre;
  const { nombre: nuevoNombre, nota_1, nota_2, nota_3 } = req.body;

  
  const indiceAlumno = alumnos.findIndex(a => a.nombre.toLowerCase() === nombreOriginal.toLowerCase());
  
  if (indiceAlumno === -1) {
    return res.status(404).json({ success: false, mensaje: 'Alumno no encontrado' });
  }
  
  if (nuevoNombre && (typeof nuevoNombre !== 'string' || nuevoNombre.trim() === '')) {
    return res.status(400).json({ success: false, mensaje: 'El nombre debe ser una cadena válida' });
  }
  
  if (
    (nota_1 !== undefined || nota_2 !== undefined || nota_3 !== undefined) &&
    !validarNotas(nota_1 ?? alumnos[indiceAlumno].nota_1, nota_2 ?? alumnos[indiceAlumno].nota_2, nota_3 ?? alumnos[indiceAlumno].nota_3)
  ) {
    return res.status(400).json({ success: false, mensaje: 'Las notas deben ser números entre 0 y 10' });
  }
  
  if (nuevoNombre && nuevoNombre.trim().toLowerCase() !== nombreOriginal.toLowerCase()) {
    const alumnoExistente = alumnos.find(a => a.nombre.toLowerCase() === nuevoNombre.trim().toLowerCase());
    if (alumnoExistente) {
      return res.status(404).json({ success: false, mensaje: 'Ya existe un alumno con ese nombre' });
    }
  }
  
  if (nuevoNombre) {
    alumnos[indiceAlumno].nombre = nuevoNombre.trim();
  }
  if (nota_1 !== undefined) alumnos[indiceAlumno].nota_1 = nota_1;
  if (nota_2 !== undefined) alumnos[indiceAlumno].nota_2 = nota_2;
  if (nota_3 !== undefined) alumnos[indiceAlumno].nota_3 = nota_3;
  
  const alumnoActualizado = alumnos[indiceAlumno];
  const promedio = calcularPromedio(alumnoActualizado.nota_1, alumnoActualizado.nota_2, alumnoActualizado.nota_3);
  const estado = obtenerEstado(promedio);
  
  res.json({ success: true, data: {
    alumno: {
      nombre: alumnoActualizado.nombre,
      nota_1: alumnoActualizado.nota_1,
      nota_2: alumnoActualizado.nota_2,
      nota_3: alumnoActualizado.nota_3,
      promedio: Math.round(promedio * 100) / 100,
      estado: estado
    }}
  });
});

app.listen(port, () => {
  console.log(`API de gestión de alumnos ejecutándose en http://localhost:${port}`);
});