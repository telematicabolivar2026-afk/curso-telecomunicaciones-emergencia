// Motor de evaluación embebida con trazabilidad local
// Reutilizable para todos los módulos del curso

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
            html += '<p>' + (idx + 1) + '. ' + p.enunciado + '</p>';
            p.opciones.forEach(function (op) {
                html += '<label><input type="radio" name="' + p.id + '" value="' + op.valor + '"> ' + op.texto + '</label>';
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

        resultadoDiv.className = 'resultado ' + (aprobado ? 'aprobado' : 'reprobado');
        resultadoDiv.innerHTML =
            (aprobado ? '✅ Aprobado' : '❌ No aprobado') +
            ' — Nota: ' + nota + '/100 (' + correctas + ' de ' + total + ' correctas)';

        const intentos = obtenerIntentos();
        trazabilidadDiv.className = 'trazabilidad visible';
        trazabilidadDiv.innerHTML =
            '<p><strong>Trazabilidad registrada:</strong> ' + intentos.length +
            ' intento(s). Último ID: <code>' + intento.idSesion + '</code> — ' + intento.fechaLocal + '</p>' +
            '<p>Para exportar: <code>localStorage.getItem("' + intentosKey + '")</code></p>';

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
