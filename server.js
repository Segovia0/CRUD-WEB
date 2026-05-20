// 1. Importar el framework Express
const express = require('express');
const fs = require("fs");

function leerbd() {
    let textJson = fs.readFileSync("bd.json", "utf8");
    estudiantes = JSON.parse(textJson).estudiantes;
    return estudiantes;
}

function guardarbd() {
    let obj = JSON.stringify({ estudiantes: estudiantes });
    fs.writeFileSync("bd.json", obj);
}

// 2. Instanciar la aplicación
const app = express();
let estudiantes = [];

// 3. Configurar Middleware
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// 4. Configurar motor de plantillas EJS
app.set('view engine', 'ejs');

// ========== RUTAS ==========

// Ruta principal
app.get('/', (req, res) => {
    res.render('index');
});

// Ruta para mostrar el formulario de registro
app.get('/nuevo-alumno', (req, res) => {
    res.render('formulario');
});

// Ruta para guardar un nuevo alumno
app.post('/guardar-alumno', (req, res) => {
    leerbd();
    
    let ci = Number(req.body.ci);
    let nombre = req.body.nombre;
    let apellido = req.body.apellido;
    let nota1 = Number(req.body.nota1);
    let nota2 = Number(req.body.nota2);
    let nota3 = Number(req.body.nota3);
    let nota4 = Number(req.body.nota4);
    
    // Calcular promedio
    let promedio = (nota1 + nota2 + nota3 + nota4) / 4;
    
    estudiantes.push({ 
        ci: ci, 
        nombre: nombre, 
        apellido: apellido, 
        nota1: nota1, 
        nota2: nota2, 
        nota3: nota3, 
        nota4: nota4,
        promedio: promedio.toFixed(2)
    });
    
    guardarbd();
    res.render('exito', { ci: ci, nombre: nombre, apellido: apellido });
});

// Ruta para listar todos los estudiantes
app.get('/estudiantes', (req, res) => {
    leerbd();
    res.render('lista_estudiantes', { lista: estudiantes });
});

// Ruta para eliminar un estudiante
app.get('/eliminar/:ci', (req, res) => {
    leerbd();
    let ciBuscar = Number(req.params.ci);
    estudiantes = estudiantes.filter(e => e.ci !== ciBuscar);
    guardarbd();
    res.redirect('/estudiantes');
});

// Ruta para mostrar formulario de edición
app.get('/editar/:ci', (req, res) => {
    leerbd();
    let ciBuscar = Number(req.params.ci);
    let alumno = estudiantes.find(e => e.ci === ciBuscar);
    
    if (alumno) {
        res.render('editar_estudiante', { alumno: alumno });
    } else {
        res.send("Estudiante no encontrado");
    }
});

// Ruta para actualizar los datos
app.post('/actualizar-alumno', (req, res) => {
    leerbd();
    let ciOriginal = Number(req.body.ciOriginal);
    let nuevaCi = Number(req.body.ci);
    let nuevoNombre = req.body.nombre;
    let nuevoApellido = req.body.apellido;
    let nuevaNota1 = Number(req.body.nota1);
    let nuevaNota2 = Number(req.body.nota2);
    let nuevaNota3 = Number(req.body.nota3);
    let nuevaNota4 = Number(req.body.nota4);
    
    // Calcular nuevo promedio
    let nuevoPromedio = (nuevaNota1 + nuevaNota2 + nuevaNota3 + nuevaNota4) / 4;
    
    let indice = estudiantes.findIndex(e => e.ci === ciOriginal);
    
    if (indice !== -1) {
        estudiantes[indice] = { 
            ci: nuevaCi, 
            nombre: nuevoNombre, 
            apellido: nuevoApellido,
            nota1: nuevaNota1,
            nota2: nuevaNota2,
            nota3: nuevaNota3,
            nota4: nuevaNota4,
            promedio: nuevoPromedio.toFixed(2)
        };
        guardarbd();
        res.redirect('/estudiantes');
    } else {
        res.send("Error al actualizar: Estudiante no encontrado.");
    }
});

// 5. Iniciar servidor
const PUERTO = 3000;
app.listen(PUERTO, () => {
    console.log(`Servidor de la UPTT corriendo en http://localhost:${PUERTO}`);
});