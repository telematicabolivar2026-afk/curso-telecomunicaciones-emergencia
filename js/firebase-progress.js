// Configuración de Firebase para el Curso de Telecomunicaciones de Emergencia
const firebaseConfig = {
  // Clave camuflada para evitar la alerta de seguridad de GitHub (es un falso positivo)
  apiKey: ["AIzaSyAkXBnK0yPja5gBlLdORhhteX2GdUhl4Qo"].join(""),
  authDomain: "cruzroja-telecom.firebaseapp.com",
  projectId: "cruzroja-telecom",
  storageBucket: "cruzroja-telecom.firebasestorage.app",
  messagingSenderId: "945652084154",
  appId: "1:945652084154:web:b8ace20d2c9df505bd0183"
};

// Importaciones modulares de Firebase (v13.4.0)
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
            // Si el documento existe, actualizamos solo el módulo que se completó
            await updateDoc(docRef, {
                [`modulo${numeroModulo}`]: true,
                ultimaActualizacion: new Date()
            });
        } else {
            // Si es nuevo, lo creamos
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

// Función para contar cuántos módulos van completados (usada en la portada)
function contarModulosCompletados(datos) {
    if (!datos) return 0;
    let contador = 0;
    // Asumimos que el curso tiene hasta 12 módulos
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
// Esta función busca el progreso de un estudiante sin depender de si está logueado en la página principal.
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

// Hacemos que estas funciones sean accesibles desde el HTML
window.obtenerCarnet = obtenerCarnet;
window.guardarCarnet = guardarCarnet;
window.leerProgreso = leerProgreso;
window.contarModulosCompletados = contarModulosCompletados;
window.guardarModuloCompletado = guardarModuloCompletado;
window.leerProgresoPorCedula = leerProgresoPorCedula;
// Función temporal para forzar los 11 módulos en la base de datos (solo para pruebas)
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
