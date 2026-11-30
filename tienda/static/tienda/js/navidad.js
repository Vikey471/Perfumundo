/*
 * TEMPORADA NAVIDEÑA (temporal).
 * Solo se carga cuando TEMPORADA_NAVIDAD=True en el .env.
 *  1. Intro con video al abrir la página (una vez por pestaña).
 *  2. Cinta superior con mensajes que rotan.
 *  3. Cuenta regresiva a Navidad.
 */
(function () {
    'use strict';

    /* ---------- 1. Intro con video ---------- */
    (function () {
        const intro = document.querySelector('[data-xmas-intro]');
        if (!intro) { return; }

        let yaVisto = false;
        try { yaVisto = sessionStorage.getItem('perfumundo-intro-navidad') === '1'; } catch (e) {}
        if (yaVisto) { intro.remove(); return; }

        const video = intro.querySelector('[data-xmas-video]');
        const saltar = intro.querySelector('[data-xmas-skip]');
        const sonido = intro.querySelector('[data-xmas-sound]');
        const etiquetaSonido = intro.querySelector('[data-xmas-sound-label]');
        const barra = intro.querySelector('[data-xmas-progress]');

        function cerrar() {
            if (intro.classList.contains('is-closing')) { return; }
            try { sessionStorage.setItem('perfumundo-intro-navidad', '1'); } catch (e) {}
            intro.classList.add('is-closing');
            document.documentElement.classList.remove('xmas-intro-abierta');
            video.pause();
            setTimeout(function () { intro.remove(); }, 900);
        }

        intro.hidden = false;
        document.documentElement.classList.add('xmas-intro-abierta');
        requestAnimationFrame(function () { intro.classList.add('is-open'); });

        // Los navegadores solo permiten reproducir solo si va sin sonido.
        const reproduccion = video.play();
        if (reproduccion && reproduccion.catch) {
            reproduccion.catch(function () {
                // Si no se pudo reproducir solo, se muestra unos segundos y se cierra.
                setTimeout(cerrar, 4000);
            });
        }

        video.addEventListener('timeupdate', function () {
            if (video.duration) {
                barra.style.transform = 'scaleX(' + (video.currentTime / video.duration) + ')';
            }
        });
        video.addEventListener('ended', cerrar);
        video.addEventListener('error', cerrar);
        saltar.addEventListener('click', cerrar);

        sonido.addEventListener('click', function () {
            video.muted = !video.muted;
            if (!video.muted) { video.play(); }
            sonido.setAttribute('aria-pressed', video.muted ? 'false' : 'true');
            etiquetaSonido.textContent = video.muted ? '🔇 Activar sonido' : '🔊 Sonido activado';
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { cerrar(); }
        });

        // Por seguridad, nunca se queda más de 20 s.
        setTimeout(cerrar, 20000);
    })();

    /* ---------- 2. Cinta superior ---------- */
    (function () {
        const cinta = document.querySelector('[data-xmas-ribbon]');
        if (!cinta) { return; }
        const mensajes = cinta.querySelectorAll('p');
        if (mensajes.length < 2) { return; }
        let actual = 0;
        setInterval(function () {
            if (document.hidden) { return; }
            mensajes[actual].classList.remove('is-active');
            actual = (actual + 1) % mensajes.length;
            mensajes[actual].classList.add('is-active');
        }, 4500);
    })();

    /* ---------- 3. Cuenta regresiva a Navidad ---------- */
    (function () {
        const caja = document.querySelector('[data-xmas-countdown]');
        if (!caja) { return; }
        const dias = caja.querySelector('[data-cd="dias"]');
        const horas = caja.querySelector('[data-cd="horas"]');
        const min = caja.querySelector('[data-cd="min"]');

        function actualizar() {
            const ahora = new Date();
            let navidad = new Date(ahora.getFullYear(), 11, 25, 0, 0, 0);
            if (ahora >= navidad) {
                caja.querySelector('.xmas-countdown-title').textContent = '¡Feliz Navidad!';
                dias.textContent = horas.textContent = min.textContent = '00';
                return;
            }
            const resta = navidad - ahora;
            dias.textContent = String(Math.floor(resta / 86400000)).padStart(2, '0');
            horas.textContent = String(Math.floor(resta / 3600000) % 24).padStart(2, '0');
            min.textContent = String(Math.floor(resta / 60000) % 60).padStart(2, '0');
        }

        actualizar();
        setInterval(actualizar, 30000);
    })();
})();
