import express from "express";
const app = express();
const port = 3000;

app.use(express.json());

let tareas = [];

app.get("/tareas", (req, res) => {
  const { completada } = req.query;

  let tareasFiltradas = [...tareas];

  if (completada !== undefined) {
    if (completada.toLowerCase() !== "true" && completada.toLowerCase() !== "false") {
      return res.status(400).json({
        success: false,
        mensaje: "El parámetro 'completada' debe ser 'true' o 'false'",
      });
    }

    const esCompletada = completada.toLowerCase() === "true";
    tareasFiltradas = tareasFiltradas.filter((t) => t.completada === esCompletada);
  }

  res.json({ success: true, data: tareasFiltradas });
});

app.post("/tareas", (req, res) => {
  const { nombre, completada = false } = req.body;

  if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
    return res.status(400).json({ success: false, mensaje: "El nombre de la tarea debe ser válido",});
  }

  if (typeof completada !== "boolean") {
    return res.status(400).json({ success: false, mensaje: "El campo 'completada' debe ser true o false",});
  }

  const tareaExistente = tareas.find(
    (t) => t.nombre.toLowerCase() === nombre.trim().toLowerCase()
  );
  if (tareaExistente) {
    return res.status(409).json({success: false, mensaje: "Ya existe una tarea con ese nombre",});
  }

  const nuevaTarea = {
    id: tareas.length + 1,
    nombre: nombre.trim(),
    completada,
  };

  tareas.push(nuevaTarea);

  res.json({success: true, mensaje: "Tarea creada exitosamente", 
    tarea: nuevaTarea,
  });
});

app.listen(port, () => {
  console.log(`API de gestión de tareas en http://localhost:${port}`);
});