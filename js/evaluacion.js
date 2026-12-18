// Motor de evaluación embebida con trazabilidad local + Firebase y diseño tipo tarjeta
const EvaluacionModulo = (function () {
    let config = null;
    let intentosKey = '';

    function obtenerIntentos() {
        try {
            return JSON.parse(localStorage.getItem(intentosKey)) || [];
        } catch (e) {
            return [];
        }
    }

    function guardarIntento(intento) {
        const intentos = obtenerIntentos();
        intentos.push(intento);
        localStorage.setItem(intentosKey, JSON.stringify(intentos));
    }

    function generarIdSesion(modulo) {
        return 'M' + modulo + '-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
    }

    function renderizarPreguntas() {
        const form = document.getElementById(config.contenedorPreguntas);
        if (!form) return;

        let html = '';
        config.preguntas.forEach(function (p, idx) {
            html += '<div class="pregunta" data-id="' + p.id + '">';
            html += '<p class="enunciado">' + (idx + 1) + '. ' + p.enunciado + '</p>';
            p.opciones.forEach(function (op) {
                html += '<label class="opcion"><input type="radio" name="' + p.id + '" value="' + op.valor + '"><span>' + op.texto + '</span></label>';
            });
            html += '</div>';
        });
        form.innerHTML = html;
    }

    function calificar() {
        const form = document.getElementById(config.contenedorPreguntas);
        const respuestas = {};
        let correctas = 0;
        const faltantes = [];

        config.preguntas.forEach(function (p) {
            const sel = form.querySelector('input[name="' + p.id + '"]:checked');
            if (!sel) {
                faltantes.push(p.id);
                respuestas[p.id] = null;
            } else {
                respuestas[p.id] = sel.value;
                if (sel.value === config.respuestasCorrectas[p.id]) correctas++;
            }
        });

        const resultadoDiv = document.getElementById(config.contenedorResultado);
        const trazabilidadDiv = document.getElementById(config.contenedorTrazabilidad);

        if (faltantes.length > 0) {
            resultadoDiv.className = 'resultado error';
            resultadoDiv.innerHTML = '⚠️ Debes responder todas las preguntas antes de calificar.';
            trazabilidadDiv.className = 'trazabilidad';
            return;
        }

        const total = config.preguntas.length;
        const nota = Math.round((correctas / total) * 100);
        const aprobado = nota >= config.umbralAprobacion;
        const ahora = new Date();

        const intento = {
            idSesion: generarIdSesion(config.modulo),
            modulo: config.modulo,
            fecha: ahora.toISOString(),
            fechaLocal: ahora.toLocaleString('es-CO'),
            respuestas: respuestas,
            correctas: correctas,
            total: total,
            nota: nota,
            aprobado: aprobado
        };

        guardarIntento(intento);

        // 🔥 Guardar en Firebase para que avance "Tu progreso"
        if (aprobado) {
            let cedula = localStorage.getItem('carnetEstudiante');
            if (!cedula) {
                const datos = JSON.parse(localStorage.getItem('datos_estudiante_curso') || '{}');
                if (datos.numDoc) {
                    cedula = datos.numDoc;
                    localStorage.setItem('carnetEstudiante', cedula);
                }
            }
            if (cedula && typeof window.guardarModuloCompletado === 'function') {
                window.guardarModuloCompletado(config.modulo);
            }
        }

        // Mostrar resultado con diseño y marcar respuestas
        resultadoDiv.className = 'resultado ' + (aprobado ? 'aprobado' : 'reprobado');
        resultadoDiv.innerHTML =
            (aprobado ? '✅ Aprobado' : '❌ No aprobado') +
            ' — Nota: ' + nota + '/100 (' + correctas + ' de ' + total + ' correctas)';

        // Marcar cada pregunta como correcta o incorrecta visualmente
        form.querySelectorAll('.pregunta').forEach(function (divP) {
            const id = divP.getAttribute('data-id');
            const seleccionada = divP.querySelector('input:checked');
            divP.classList.remove('correcta', 'incorrecta');
            if (seleccionada) {
                if (seleccionada.value === config.respuestasCorrectas[id]) {
                    divP.classList.add('correcta');
                } else {
                    divP.classList.add('incorrecta');
                }
            }
            // Bloquear cambios luego de calificar
            divP.querySelectorAll('input').forEach(function (inp) { inp.disabled = true; });
        });

        // Deshabilitar botón de calificar
        const btn = document.getElementById(config.botonCalificar);
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Evaluación calificada';
        }

        const intentos = obtenerIntentos();
        trazabilidadDiv.className = 'trazabilidad visible';
        trazabilidadDiv.innerHTML =
            '<p><strong>Trazabilidad registrada:</strong> ' + intentos.length +
            ' intento(s). Último ID: <code>' + intento.idSesion + '</code> — ' + intento.fechaLocal + '</p>' +
            (aprobado
                ? '<p style="color:#2e7d32; font-weight:bold;">✔ Módulo marcado como completado en tu progreso.</p>'
                : '<p style="color:#b30000;">Puedes intentarlo de nuevo recargando la página.</p>');

        if (typeof config.onIntentoGuardado === 'function') {
            config.onIntentoGuardado(intento);
        }
    }

    return {
        init: function (opciones) {
            config = opciones;
            intentosKey = 'evaluacion_modulo' + config.modulo + '_trazabilidad';
            renderizarPreguntas();
            const btn = document.getElementById(config.botonCalificar);
            if (btn) btn.addEventListener('click', calificar);
        },
        obtenerIntentos: function () { return obtenerIntentos(); },
        exportarIntentos: function () {
            return JSON.stringify(obtenerIntentos(), null, 2);
        }
    };
})();
