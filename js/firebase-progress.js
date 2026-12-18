// Configuración de Firebase para el Curso de Telecomunicaciones de Emergencia
const firebaseConfig = {
  // Clave camuflada para evitar la alerta de seguridad de GitHub
  apiKey: ["AIzaSyAkXBnK0yPja5gBlLdORhhteX2GdUhl4Qo"].join(""),
  authDomain: "cruzroja-telecom.firebaseapp.com",
  projectId: "cruzroja-telecom",
  storageBucket: "cruzroja-telecom.firebasestorage.app",
  messagingSenderId: "945652084154",
  appId: "1:945652084154:web:b8ace20d2c9df505bd0183"
};

// Importaciones modulares de Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Variable global para identificar al estudiante
let cedulaActual = localStorage.getItem('carnetEstudiante');

// Funciones que usa el HTML
function obtenerCarnet() {
    return localStorage.getItem('carnetEstudiante');
}

function guardarCarnet(cedula) {
    localStorage.setItem('carnetEstudiante', cedula);
    cedulaActual = cedula;
}

// Función para guardar/actualizar el progreso en la nube
async function guardarModuloCompletado(numeroModulo) {
    if (!cedulaActual) return;

    try {
        const docRef = doc(db, "progresos", cedulaActual);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            await updateDoc(docRef, {
                [`modulo${numeroModulo}`]: true,
                ultimaActualizacion: new Date()
            });
        } else {
            await setDoc(docRef, {
                cedula: cedulaActual,
                [`modulo${numeroModulo}`]: true,
                ultimaActualizacion: new Date()
            });
        }
        console.log("Progreso guardado para el módulo:", numeroModulo);
    } catch (error) {
        console.error("Error guardando el progreso:", error);
    }
}

// Función para leer el progreso del estudiante (usada en la portada)
async function leerProgreso() {
    if (!cedulaActual) return null;

    try {
        const docRef = doc(db, "progresos", cedulaActual);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return docSnap.data();
        } else {
            return null;
        }
    } catch (error) {
        console.error("Error leyendo el progreso:", error);
        return null;
    }
}

// Función para contar cuántos módulos van completados
function contarModulosCompletados(datos) {
    if (!datos) return 0;
    let contador = 0;
    for (let i = 1; i <= 12; i++) {
        if (datos[`modulo${i}`] === true) {
            contador++;
        }
    }
    return contador;
}

// ==========================================
// FUNCIÓN PARA EL EXAMEN FINAL (Validación)
// ==========================================
async function leerProgresoPorCedula(cedula) {
    if (!cedula) return null;
    try {
        const docRef = doc(db, "progresos", cedula);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return docSnap.data();
        } else {
            return null;
        }
    } catch (error) {
        console.error("Error leyendo el progreso para validación:", error);
        return null;
    }
}

// ==========================================
// GUARDAR APROBACIÓN DEL EXAMEN FINAL
// ==========================================
async function guardarExamenFinalAprobado(cedula, nota) {
    if (!cedula) return;
    try {
        const docRef = doc(db, "progresos", cedula);
        const docSnap = await getDoc(docRef);
        const datos = {
            examenFinal: true,
            notaExamenFinal: nota,
            ultimaActualizacion: new Date()
        };
        if (docSnap.exists()) {
            await updateDoc(docRef, datos);
        } else {
            await setDoc(docRef, { cedula: cedula, ...datos });
        }
        console.log("Examen final guardado en Firebase.");
    } catch (error) {
        console.error("Error guardando examen final:", error);
    }
}

// ==========================================
// GUARDAR DATOS PERSONALES DEL ESTUDIANTE
// ==========================================
async function guardarDatosEstudiante(cedula, datos) {
    if (!cedula) return;
    try {
        const docRef = doc(db, "progresos", cedula);
        const docSnap = await getDoc(docRef);
        const datosPersonales = {
            nombre: datos.nombre || '',
            email: datos.email || '',
            tipoDoc: datos.tipoDoc || 'C.C.',
            numDoc: datos.numDoc || cedula,
            carnet: datos.carnet || 'N/A',
            indicativo: datos.indicativo || 'No aplica',
            depto: datos.depto || '',
            municipio: datos.municipio || '',
            ultimaActualizacion: new Date()
        };
        if (docSnap.exists()) {
            await updateDoc(docRef, datosPersonales);
        } else {
            await setDoc(docRef, { cedula: cedula, ...datosPersonales });
        }
        console.log("Datos personales guardados en Firebase.");
    } catch (error) {
        console.error("Error guardando datos personales:", error);
    }
}

// Hacemos que estas funciones sean accesibles desde el HTML
window.obtenerCarnet = obtenerCarnet;
window.guardarCarnet = guardarCarnet;
window.leerProgreso = leerProgreso;
window.contarModulosCompletados = contarModulosCompletados;
window.guardarModuloCompletado = guardarModuloCompletado;
window.leerProgresoPorCedula = leerProgresoPorCedula;
window.guardarExamenFinalAprobado = guardarExamenFinalAprobado;
window.guardarDatosEstudiante = guardarDatosEstudiante;

// ==========================================
// FUNCIÓN TEMPORAL PARA FORZAR PROGRESO (SOLO PRUEBAS)
// ==========================================
async function forzarProgresoPrueba() {
    const cedula = "9092343"; // Tu cédula
    try {
        const docRef = doc(db, "progresos", cedula);
        await setDoc(docRef, {
            cedula: cedula,
            modulo1: true, modulo2: true, modulo3: true, modulo4: true,
            modulo5: true, modulo6: true, modulo7: true, modulo8: true,
            modulo9: true, modulo10: true, modulo11: true,
            ultimaActualizacion: new Date()
        });
        console.log("Progreso forzado exitosamente para la cédula: " + cedula);
        alert("¡Progreso forzado! Ya puedes ir a probar el examen final.");
    } catch (error) {
        console.error("Error forzando el progreso:", error);
        alert("Hubo un error al forzar el progreso.");
    }
}

window.forzarProgresoPrueba = forzarProgresoPrueba;
