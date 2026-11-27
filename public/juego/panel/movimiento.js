// Movimiento de la estética de Titi (sacado de "Mis Finanzas"). Sin dependencias.
// Cargar con <script src="movimiento.js" defer></script> después de estilo.css.
// Expone window.Estetica con: mostrarVista, toast, numeroRodante, confirmar, ondaOk, confeti,
// abrirHoja, cerrarHoja, vibrar, transicion.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const movimientoReducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement.style;

  // "Tic" del iPhone: Safari no tiene vibrate(), pero tocar un interruptor de iOS 18 hace vibrar.
  function vibrar() {
    if (navigator.vibrate) navigator.vibrate(8);
    else $('#haptico')?.click();
  }

  // Cambios de pantalla con View Transitions donde existen.
  function transicion(cambio) {
    if (!document.startViewTransition || movimientoReducido()) return cambio();
    const t = document.startViewTransition(cambio);
    t.ready.catch(() => {});
    t.finished.catch(() => {});
  }

  // ---------- Pestañas: la pantalla entra desde el lado hacia el que vas y la burbuja viaja ----------
  let vistaActual = $('.vista.activa')?.id?.replace('vista-', '') || null;
  const ordenVistas = () => $$('.tabs button[data-vista]').map((b) => b.dataset.vista);

  function mostrarVista(vista) {
    const orden = ordenVistas();
    const cambio = vistaActual !== vista;
    const lado = orden.indexOf(vista) >= orden.indexOf(vistaActual) ? 'desde-der' : 'desde-izq';
    vistaActual = vista;
    $$('.vista').forEach((v) => {
      const es = v.id === `vista-${vista}`;
      v.classList.toggle('activa', es);
      v.classList.remove('desde-der', 'desde-izq');
      if (cambio && es) v.classList.add(lado);
    });
    $$('.tabs button[data-vista]').forEach((b) => b.classList.toggle('activo', b.dataset.vista === vista));
    moverBurbuja();
    ordenarCascada();
    if (cambio) window.scrollTo(0, 0);
  }

  function moverBurbuja() {
    const activo = $('.tabs button.activo');
    const burbuja = $('.tabs-burbuja');
    if (!burbuja) return;
    if (!activo) { burbuja.style.opacity = '0'; return; }
    const barra = $('.tabs').getBoundingClientRect();
    const r = activo.getBoundingClientRect();
    // Mientras viaja se estira como una gota.
    if (burbuja.style.opacity === '1' && burbuja.style.getPropertyValue('--bx') !== `${r.left - barra.left}px`) {
      burbuja.classList.add('estirando');
      setTimeout(() => burbuja.classList.remove('estirando'), 220);
    }
    burbuja.style.opacity = '1';
    burbuja.style.setProperty('--bx', `${r.left - barra.left}px`);
    burbuja.style.setProperty('--bw', `${r.width}px`);
  }
  addEventListener('resize', moverBurbuja);
  document.addEventListener('click', (e) => {
    const boton = e.target.closest('.tabs button[data-vista]');
    if (!boton) return;
    vibrar();
    mostrarVista(boton.dataset.vista);
  });

  // Las tarjetas de la pantalla caen en cascada (55 ms entre una y otra).
  function ordenarCascada() {
    $$('.vista.activa').forEach((v) => {
      $$('.tarjeta, .dato, .tarjeta-hero, .acciones, .menu-lista', v).forEach((el, i) => el.style.setProperty('--orden', Math.min(i, 8)));
    });
  }

  // ---------- Lo de más abajo aparece al llegar con el dedo ----------
  const observador = 'IntersectionObserver' in window ? new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('visto');
      observador.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -6% 0px' }) : null;
  let revelarPendiente = false;
  function prepararRevelado() {
    revelarPendiente = false;
    if (!observador || movimientoReducido()) return;
    for (const el of $$('.vista.activa .tarjeta, .vista.activa .lista > li, main > .tarjeta, main > section')) {
      if (el.dataset.revelado) continue;
      el.dataset.revelado = '1';
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.classList.add('por-revelar');
      observador.observe(el);
    }
  }

  // ---------- Al bajar: paralaje del fondo, título grande que se achica y barra con título chico ----------
  let scrollPendiente = false;
  addEventListener('scroll', () => {
    if (scrollPendiente) return;
    scrollPendiente = true;
    requestAnimationFrame(() => {
      scrollPendiente = false;
      const y = Math.max(scrollY, 0);
      raiz.setProperty('--scroll', String(Math.round(y)));
      raiz.setProperty('--encoge', Math.min(y / 70, 1).toFixed(3));
      const barra = $('.barra-titulo');
      if (!barra) return;
      const titulo = $('.vista.activa h1, .vista.activa .saludo, main h1')?.textContent || '';
      barra.firstElementChild.textContent = titulo;
      barra.classList.toggle('visible', y > 56 && Boolean(titulo));
    });
  }, { passive: true });

  // ---------- Luz del vidrio y tarjeta grande que siguen la inclinación (o el mouse) ----------
  let pendiente = null;
  function inclinar(beta, gamma) {
    const habia = pendiente;
    pendiente = { beta, gamma };
    if (habia) return;
    requestAnimationFrame(() => {
      const rx = Math.max(-10, Math.min(10, (pendiente.beta - 45) / 4));
      const ry = Math.max(-10, Math.min(10, pendiente.gamma / 4));
      pendiente = null;
      $$('.hero').forEach((h) => { h.style.setProperty('--rx', `${-rx}deg`); h.style.setProperty('--ry', `${ry}deg`); });
      raiz.setProperty('--luz-x', `${50 + ry * 5}%`);
      raiz.setProperty('--luz-y', `${10 + rx * 4}%`);
      raiz.setProperty('--tilt-x', (-ry * 1.6).toFixed(1));
      raiz.setProperty('--tilt-y', (rx * 1.6).toFixed(1));
    });
  }
  let sensores = false;
  async function activarSensores() {
    if (sensores || movimientoReducido()) return;
    try {
      if (typeof DeviceOrientationEvent?.requestPermission === 'function'
        && (await DeviceOrientationEvent.requestPermission()) !== 'granted') return;
      sensores = true;
      addEventListener('deviceorientation', (e) => { if (e.beta !== null) inclinar(e.beta, e.gamma); });
    } catch { /* sin sensores */ }
  }
  document.addEventListener('click', (e) => { if (e.target.closest('.hero')) activarSensores(); });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || movimientoReducido()) return;
    inclinar(45 + (e.clientY / innerHeight - 0.5) * -40, (e.clientX / innerWidth - 0.5) * 40);
  });

  // ---------- Número que rueda como cuentakilómetros ("$" chico, centavos chicos) ----------
  function numeroRodante(el, monto, { moneda = '$', locale = 'es-AR' } = {}) {
    el.classList.remove('esqueleto');
    const abs = Math.abs(Math.round(monto * 100) / 100);
    const entero = new Intl.NumberFormat(locale).format(Math.trunc(abs));
    const centavos = Number.isInteger(abs) ? '' : `,${String(Math.round((abs % 1) * 100)).padStart(2, '0')}`;
    const anteriores = $$('.odo', el).map((d) => d.dataset.d);
    const columna = '0123456789'.split('').map((n) => `<i>${n}</i>`).join('');
    el.innerHTML = `<span class="moneda">${monto < 0 ? '−' : ''}${moneda}</span><span class="entero">${[...entero].map((c) => (/\d/.test(c)
      ? `<span class="odo" data-d="${c}"><span>${columna}</span></span>`
      : `<span class="sep">${c}</span>`)).join('')}</span>${centavos ? `<span class="centavos">${centavos}</span>` : ''}`;
    const digitos = $$('.odo', el);
    const corrimiento = digitos.length - anteriores.length;
    digitos.forEach((d, i) => d.firstElementChild.style.setProperty('--d', anteriores[i - corrimiento] ?? 0));
    requestAnimationFrame(() => requestAnimationFrame(() => digitos.forEach((d, i) => {
      d.firstElementChild.style.transitionDelay = `${(digitos.length - i) * 45}ms`;
      d.firstElementChild.style.setProperty('--d', d.dataset.d);
    })));
  }

  // ---------- Aviso tipo Dynamic Island ----------
  let timerToast;
  function toast(mensaje, { error = false, accion = null, alTocar = null, duracion = 2400 } = {}) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      el.innerHTML = '<span></span><button type="button" hidden></button>';
      document.body.append(el);
    }
    el.firstElementChild.textContent = mensaje;
    const boton = el.querySelector('button');
    boton.hidden = !accion;
    boton.textContent = accion || '';
    boton.onclick = accion ? () => { el.classList.remove('visible'); alTocar?.(); } : null;
    el.classList.toggle('error', error);
    el.classList.add('visible');
    clearTimeout(timerToast);
    timerToast = setTimeout(() => el.classList.remove('visible'), duracion);
  }

  // ---------- Confirmar: onda verde, el botón se vuelve ✓ y vuelve solo ----------
  function ondaOk(boton) {
    if (movimientoReducido()) return;
    const r = boton.getBoundingClientRect();
    const onda = document.createElement('span');
    onda.className = 'onda-ok';
    onda.style.left = `${r.left + r.width / 2}px`;
    onda.style.top = `${r.top + r.height / 2}px`;
    document.body.append(onda);
    onda.addEventListener('animationend', () => onda.remove());
  }
  function confirmar(boton, mensaje) {
    vibrar();
    ondaOk(boton);
    boton.classList.add('ok');
    setTimeout(() => boton.classList.remove('ok'), 1300);
    if (mensaje) toast(mensaje);
  }

  function confeti() {
    if (movimientoReducido()) return;
    let canvas = $('#confeti');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'confeti';
      document.body.append(canvas);
    }
    const ctx = canvas.getContext('2d');
    const dpr = devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const acento = getComputedStyle(document.documentElement).getPropertyValue('--acento').trim();
    const colores = [acento, '#ffd60a', '#30d158', '#0a84ff', '#ff375f', '#bf5af2', '#ff9f0a'];
    const piezas = Array.from({ length: 150 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 60, y: innerHeight * 0.32,
      vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 15 - 5, lado: Math.random() * 7 + 5,
      giro: Math.random() * Math.PI, velGiro: (Math.random() - 0.5) * 0.35,
      color: colores[Math.floor(Math.random() * colores.length)],
    }));
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = ahora - inicio;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of piezas) {
        p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.giro += p.velGiro;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        ctx.globalAlpha = Math.max(0, 1 - t / 2400);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.lado / 2, -p.lado / 4, p.lado, p.lado / 2);
        ctx.restore();
      }
      if (t < 2400) requestAnimationFrame(paso);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    requestAnimationFrame(paso);
  }

  // ---------- Hoja de abajo: la pantalla de atrás se achica ----------
  function abrirHoja(fondo) {
    fondo.hidden = false;
    document.body.classList.add('con-hoja');
    vibrar();
  }
  function cerrarHoja(fondo) {
    fondo.classList.add('cerrando');
    document.body.classList.remove('con-hoja');
    setTimeout(() => { fondo.hidden = true; fondo.classList.remove('cerrando'); }, 220);
  }
  document.addEventListener('click', (e) => {
    const abrir = e.target.closest('[data-hoja]');
    if (abrir) abrirHoja(document.getElementById(abrir.dataset.hoja));
    const fondo = e.target.classList?.contains('hoja-fondo') ? e.target : e.target.closest('[data-cerrar-hoja]')?.closest('.hoja-fondo');
    if (fondo) cerrarHoja(fondo);
  });

  // Segmentos y chips: marcar el activo con vibración
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.segmento button, .chips .chip');
    if (!b) return;
    vibrar();
    $$('button, .chip', b.parentElement).forEach((x) => x.classList.toggle('activo', x === b));
  });

  // Arranque: fondo, grano, vibración oculta y revelado
  function iniciar() {
    if (!$('.aurora')) {
      const aurora = document.createElement('div');
      aurora.className = 'aurora';
      aurora.setAttribute('aria-hidden', 'true');
      aurora.innerHTML = '<span></span><span></span><span></span><span></span>';
      document.body.prepend(aurora);
    }
    if (!$('#haptico')) {
      document.body.insertAdjacentHTML('beforeend', '<label class="haptico" id="haptico" aria-hidden="true"><input type="checkbox" switch tabindex="-1"></label>');
    }
    moverBurbuja();
    ordenarCascada();
    prepararRevelado();
    const main = $('main');
    if (main) new MutationObserver(() => {
      if (revelarPendiente) return;
      revelarPendiente = true;
      requestAnimationFrame(prepararRevelado);
    }).observe(main, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();

  window.Estetica = { mostrarVista, toast, numeroRodante, confirmar, ondaOk, confeti, abrirHoja, cerrarHoja, vibrar, transicion };
})();
