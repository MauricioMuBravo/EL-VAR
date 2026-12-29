{
  const $ = (i) => document.getElementById(i),
    main = $("main"),
    g = main.getContext("2d");
  let t = 2,
    playing = false,
    last = 0,
    act = 0,
    solo = false,
    mode = "",
    dirty = true,
    view = { z: 2, x: 0.5, y: 0.44 },
    cams = [];
  const fps = () => +$("fps").value;
  // Los avisos sobre el video se ocultan solos, salvo mientras se marca
  let avisoTimer = 0;
  const say = (s) => {
    $("msg").textContent = s;
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => {
      if (!mode) $("msg").textContent = "Toca el paso resaltado en rojo para continuar.";
    }, 6000);
  };
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  };
  function setPlay(p) {
    $("play").innerHTML = p ? ICON.pause : ICON.play;
    $("play").setAttribute("aria-label", p ? "Pausa" : "Reproducir");
  }

  /* ---------- jugada de ejemplo: cámara 3D sencilla. x = metros a la línea de meta, y = ancho ---------- */
  const look = (p, q, f) => {
    const n = (v) => {
        const l = Math.hypot(...v);
        return v.map((a) => a / l);
      },
      c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      F = n(q.map((a, i) => a - p[i])),
      R = n(c(F, [0, 0, 1])),
      U = c(R, F),
      k = 640 / Math.tan((f * Math.PI) / 360);
    return (x, y, z = 0) => {
      const v = [x - p[0], y - p[1], z - p[2]],
        w = d(v, F);
      return [640 + (k * d(v, R)) / w, 360 - (k * d(v, U)) / w, k / w];
    };
  };
  const demoCam = [look([12, -20, 10], [12, 28, 0], 54), look([-15, 30, 8], [14, 36, 0], 66)];
  const RED = "#e5352b",
    BLU = "#2456c7",
    men = [
      [11.2, 30, -5, 0.3, RED],
      [12, 35, 0.8, 0, BLU],
      [14.5, 24, 0.5, 0, BLU],
      [15.4, 44, 0.4, -0.2, BLU],
      [20, 39, -2, -0.5, RED],
      [27, 46, -0.5, 0, RED],
      [25, 42, 1, 0.6, BLU],
      [1.6, 33.5, 0.6, 0, "#f2c230"],
    ];
  const ball = (s) =>
    s < 2
      ? [26.6 - (2 - s) * 0.6 * -1, 45.6, 0.11]
      : ((u) => [26.6 + (6 - 26.6) * u, 45.6 + (30.6 - 45.6) * u, 0.11 + 5 * u * (1 - u)])(
          Math.min(1, (s - 2) / 1.1),
        );
  function demo(c, i, s) {
    const P = demoCam[i],
      path = (a) => {
        c.beginPath();
        a.forEach((q, j) => {
          const p = P(...q);
          j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]);
        });
      };
    c.fillStyle = "#a9d3dc";
    c.fillRect(0, 0, 1280, 720);
    const hz = P(i ? 300 : 12, i ? 34 : 300)[1];
    c.fillStyle = "#4d7a63";
    c.fillRect(0, hz - 46, 1280, 60);
    c.fillStyle = "#2f8a4b";
    c.fillRect(0, hz + 10, 1280, 720);
    for (let x = 0; x < 52; x += 11) {
      c.fillStyle = "#38984f";
      path([
        [x, 0],
        [x + 5.5, 0],
        [x + 5.5, 68],
        [x, 68],
      ]);
      c.fill();
    }
    c.strokeStyle = "#fff";
    c.lineWidth = 3;
    for (const a of [
      [
        [0, 0],
        [0, 68],
        [52, 68],
        [52, 0],
        [0, 0],
      ],
      [
        [0, 13.84],
        [16.5, 13.84],
        [16.5, 54.16],
        [0, 54.16],
      ],
      [
        [0, 24.84],
        [5.5, 24.84],
        [5.5, 43.16],
        [0, 43.16],
      ],
    ]) {
      path(a);
      c.stroke();
    }
    c.lineWidth = 5;
    path([
      [0, 30.34],
      [0, 30.34, 2.44],
      [0, 37.66, 2.44],
      [0, 37.66],
    ]);
    c.stroke();
    const L = men
        .map((m) => [m[0] + m[2] * (s - 2), m[1] + m[3] * (s - 2), m])
        .map((a) => [P(a[0], a[1]), a]),
      b = ball(s);
    L.push([P(...b), null]);
    L.sort((a, b) => a[0][2] - b[0][2]);
    for (const [p, a] of L) {
      const k = p[2];
      c.fillStyle = "#0004";
      if (!a) {
        const q = P(b[0], b[1]);
        c.beginPath();
        c.ellipse(q[0], q[1], k * 0.16, k * 0.06, 0, 0, 7);
        c.fill();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(p[0], p[1], Math.max(3, k * 0.14), 0, 7);
        c.fill();
        continue;
      }
      c.beginPath();
      c.ellipse(p[0], p[1], k * 0.45, k * 0.13, 0, 0, 7);
      c.fill();
      const w = Math.sin(s * 9 * Math.min(1, Math.abs(a[2][2])) + a[1]) * k * 0.22;
      c.lineCap = "round";
      c.strokeStyle = "#e0ab85";
      c.lineWidth = k * 0.15;
      c.beginPath();
      c.moveTo(p[0] - w, p[1]);
      c.lineTo(p[0], p[1] - k * 0.85);
      c.lineTo(p[0] + w, p[1]);
      c.stroke();
      c.strokeStyle = a[2][4];
      c.lineWidth = k * 0.42;
      c.beginPath();
      c.moveTo(p[0], p[1] - k * 0.92);
      c.lineTo(p[0], p[1] - k * 1.3);
      c.stroke();
      c.fillStyle = "#5a3825";
      c.beginPath();
      c.arc(p[0], p[1] - k * 1.68, k * 0.15, 0, 7);
      c.fill();
    }
  }
  // m: método de cada cámara. "lin" = línea del área (video de TV), "cal" = cuatro esquinas (mide metros)
  const blank = (o) => ({
    off: 0,
    m: "lin",
    lin: [],
    gs: 1,
    cal: [],
    def: null,
    att: null,
    mt: 0,
    w: 1280,
    h: 720,
    ...o,
  });
  const c0 = [
    [0, 13.84],
    [16.5, 13.84],
    [16.5, 54.16],
    [0, 54.16],
  ].map((q) => demoCam[0](...q).slice(0, 2));
  cams = [
    blank({
      name: "Cámara lateral",
      demo: 0,
      m: "cal",
      cal: c0,
      def: demoCam[0](12, 35).slice(0, 2),
      att: demoCam[0](11.2, 30).slice(0, 2),
      mt: 2,
    }),
    blank({ name: "Cámara de meta", demo: 1 }),
  ];
  const C = () => cams[act],
    dur = () => Math.max(1 / fps(), ...cams.map((c) => (c.v ? (c.v.duration || 0) - c.off : 5)));

  /* ---------- geometría: homografía imagen -> metros ---------- */
  function homo(a, b) {
    const M = [];
    a.forEach(([x, y], i) => {
      const [u, v] = b[i];
      M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    });
    for (let i = 0; i < 8; i++) {
      let p = i;
      for (let r = i; r < 8; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
      [M[i], M[p]] = [M[p], M[i]];
      if (Math.abs(M[i][i]) < 1e-12) return null;
      for (let r = 0; r < 8; r++)
        if (r !== i) {
          const f = M[r][i] / M[i][i];
          for (let k = i; k < 9; k++) M[r][k] -= f * M[i][k];
        }
    }
    const h = M.map((r, i) => r[8] / r[i]);
    return ([x, y]) => {
      const w = h[6] * x + h[7] * y + 1;
      return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
    };
  }
  const convex = (q) => {
    const s = q.map((a, i) => {
      const b = q[(i + 1) % 4],
        c = q[(i + 2) % 4];
      return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
    });
    return s[0] && s.every((x) => x === s[0]);
  };
  const world = () => {
    const w = +$("rw").value,
      l = +$("rl").value;
    return w > 0 && l > 0
      ? [
          [0, 0],
          [w, 0],
          [w, l],
          [0, l],
        ]
      : null;
  };
  function offside(c) {
    const W = world();
    if (!W || c.cal.length < 4 || !c.def || !c.att || !convex(c.cal)) return null;
    const pts = [...c.cal, c.def, c.att],
      gap = (p) => {
        const H = homo(p.slice(0, 4), W);
        return H ? H(p[4])[0] - H(p[5])[0] : NaN;
      },
      d = gap(pts);
    let s = 0;
    pts.forEach((p, i) =>
      [0, 1].forEach((a) => {
        const q = pts.map((z) => [...z]);
        q[i][a] += 3;
        s += (gap(q) - d) ** 2;
      }),
    );
    return { d, m: Math.sqrt(s) + 3 / fps() };
  } /* 3 px por marca + medio cuadro a 6 m/s */
  const here = (c) => Math.abs(t - c.mt) < 0.5 / fps();

  /* ---------- geometría del modo "Línea del área": sin metros, solo quién está más adelantado ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]],
    cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  // Punto de fuga de las líneas paralelas a la meta. Hace falta una segunda línea; sin ella, null.
  function fuga(c) {
    if (c.lin.length < 4) return null;
    const [a, b, p, q] = c.lin,
      u = sub(b, a),
      v = sub(q, p),
      d = cross(u, v);
    if (Math.abs(d) < 1e-9) return null;
    const k = cross(sub(p, a), v) / d;
    return [a[0] + k * u[0], a[1] + k * u[1]];
  }
  // Dirección de la línea paralela a la meta que pasa por el punto P
  function dirEn(c, P) {
    const d1 = sub(c.lin[1], c.lin[0]),
      V = fuga(c);
    let d = V ? sub(P, V) : d1;
    if (Math.hypot(...d) < 1e-6) d = d1;
    if (d[0] * d1[0] + d[1] * d1[1] < 0) d = [-d[0], -d[1]];
    const n = Math.hypot(...d);
    return [d[0] / n, d[1] / n];
  }
  // Si la línea es casi vertical, la meta queda a la derecha o izquierda; si no, abajo o arriba
  const vertical = (c) => {
    const d = sub(c.lin[1], c.lin[0]);
    return Math.abs(d[1]) > Math.abs(d[0]);
  };
  const ladoMeta = (c, d) => Math.sign(cross(d, vertical(c) ? [c.gs, 0] : [0, c.gs])) || 1;
  function offsideLinea(c) {
    if (!here(c) || c.lin.length < 2 || !c.def || !c.att) return null;
    const d = dirEn(c, c.def);
    // Distancia en píxeles del atacante a la línea del defensor; positiva = más cerca de la meta
    return { d: cross(d, sub(c.att, c.def)) * ladoMeta(c, d), m: 6 };
  }
  function linea(P, d, col, w) {
    g.strokeStyle = col;
    g.lineWidth = w / view.z;
    g.beginPath();
    g.moveTo(P[0] - d[0] * 5000, P[1] - d[1] * 5000);
    g.lineTo(P[0] + d[0] * 5000, P[1] + d[1] * 5000);
    g.stroke();
  }

  /* ---------- dibujo ---------- */
  function frame(c, k) {
    if (c.v) {
      if (c.v.readyState > 1) k.drawImage(c.v, 0, 0, c.w, c.h);
    } else demo(k, c.demo, Math.max(0, Math.min(5, t + c.off)));
  }
  function tr() {
    const z = view.z,
      c = C(),
      cl = (v) => Math.max(0.5 / z, Math.min(1 - 0.5 / z, v));
    view.x = cl(view.x);
    view.y = cl(view.y);
    return [z, c.w / 2 - view.x * c.w * z, c.h / 2 - view.y * c.h * z];
  }
  function dot(p, col, s, lo) {
    const dy = lo ? -34 : 12;
    const r = (c) => c / view.z;
    g.lineWidth = r(3);
    g.strokeStyle = "#fff";
    g.fillStyle = col;
    g.beginPath();
    g.arc(p[0], p[1], r(9), 0, 7);
    g.fill();
    g.stroke();
    g.font = `600 ${r(24)}px Barlow,sans-serif`;
    g.lineWidth = r(6);
    g.strokeStyle = "#062c30";
    g.strokeText(s, p[0] + r(14), p[1] - r(dy));
    g.fillStyle = "#fff";
    g.fillText(s, p[0] + r(14), p[1] - r(dy));
  }
  function draw() {
    const c = C();
    $("camName").textContent = c.name;
    main.style.touchAction = mode || view.z > 1 ? "none" : "pan-y";
    if (main.width !== c.w || main.height !== c.h) {
      main.width = c.w;
      main.height = c.h;
    }
    const [z, x, y] = tr();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#03191b";
    g.fillRect(0, 0, c.w, c.h);
    g.setTransform(z, 0, 0, z, x, y);
    frame(c, g);
    const lin = c.m === "lin";
    if (!lin && (mode === "cal" || (c.cal.length && c.cal.length < 4)))
      c.cal.forEach((p, i) => dot(p, "#0d7f8a", i + 1));
    if (lin && (here(c) || mode.startsWith("lin"))) {
      for (let i = 0; i + 1 < c.lin.length; i += 2) linea(c.lin[i], dirEn(c, c.lin[i]), "#5fd3dccc", 2);
      c.lin.forEach((p, i) => dot(p, "#0d7f8a", i + 1));
      if (c.lin.length >= 2) {
        // Etiqueta "Meta" del lado de la portería, para que el usuario lo compruebe
        const a = c.lin[0],
          b = c.lin[1],
          d = dirEn(c, a),
          s = ladoMeta(c, d),
          n = [-d[1] * s, d[0] * s],
          o = [a[0] + n[0] * 18, a[1] + n[1] * 18],
          f = [o[0] + n[0] * 90, o[1] + n[1] * 90],
          z = view.z;
        // Flecha que apunta hacia la portería
        g.strokeStyle = g.fillStyle = "#5fd3dc";
        g.lineWidth = 5 / z;
        g.beginPath();
        g.moveTo(...o);
        g.lineTo(...f);
        g.stroke();
        g.beginPath();
        g.moveTo(f[0] + n[0] * 22, f[1] + n[1] * 22);
        g.lineTo(f[0] - n[1] * 14, f[1] + n[0] * 14);
        g.lineTo(f[0] + n[1] * 14, f[1] - n[0] * 14);
        g.fill();
        g.font = `600 ${26 / z}px Barlow,sans-serif`;
        g.lineWidth = 6 / z;
        g.strokeStyle = "#062c30";
        g.strokeText("Meta", f[0] - 26, f[1] - 30);
        g.fillText("Meta", f[0] - 26, f[1] - 30);
      }
    }
    if (here(c)) {
      const W = world(),
        ok = W && c.cal.length === 4 && convex(c.cal),
        H = ok && homo(c.cal, W),
        B = ok && homo(W, c.cal);
      for (const [p, col, s] of [
        [c.def, BLU, "Defensor"],
        [c.att, RED, "Atacante"],
      ])
        if (p) {
          if (lin) {
            if (c.lin.length >= 2) linea(p, dirEn(c, p), col, 4);
          } else if (H && B) {
            const X = H(p)[0],
              a = B([X, 0]),
              b = B([X, W[2][1]]);
            g.strokeStyle = col;
            g.lineWidth = 4 / z;
            g.beginPath();
            g.moveTo(...a);
            g.lineTo(...b);
            g.stroke();
          }
          dot(p, col, s, col === RED);
        }
    }
    cams.forEach((c, i) => {
      const k = c.cv?.getContext("2d");
      if (k) {
        k.setTransform(c.cv.width / c.w, 0, 0, c.cv.height / c.h, 0, 0);
        frame(c, k);
      }
    });
    $("seek").max = dur();
    $("seek").value = t;
    $("clock").textContent = `${t.toFixed(2)} s · cuadro ${Math.floor(t * fps() + 1e-6)}`;
    verdict();
    dibujarLupa();
  }
  function verdict() {
    const c = C(),
      lin = c.m === "lin",
      r = lin ? offsideLinea(c) : offside(c),
      R = $("res"),
      chip = $("chip"),
      f = (n) => n.toFixed(2),
      cal = c.cal.length === 4 && convex(c.cal),
      h = here(c);
    $("s1").textContent = lin ? "Línea del área" : "Esquinas del área";
    $("kLin").setAttribute("aria-pressed", lin);
    $("kCal").setAttribute("aria-pressed", !lin);
    $("kHelp").textContent = lin
      ? "Para video de TV o cámara que se mueve. Dice quién está más adelantado, sin medir metros."
      : "Para cámara fija con el área completa a la vista. Mide la distancia en metros.";
    $("linOpts").hidden = !lin;
    $("refBox").hidden = lin;
    if (lin && c.lin.length >= 2)
      $("flip").textContent =
        `Meta ${vertical(c) ? (c.gs > 0 ? "a la derecha" : "a la izquierda") : c.gs > 0 ? "abajo" : "arriba"}: cambiar`;
    [
      ["mCal", lin ? "lin" : "cal", lin ? h && c.lin.length >= 2 : cal],
      ["mDef", "def", h && c.def],
      ["mAtt", "att", h && c.att],
    ].forEach(([i, m, d]) => {
      $(i).classList.toggle("on", mode === m);
      $(i).classList.toggle("done", !!d);
    });
    // Resalta el siguiente paso pendiente
    const pasos = [lin ? h && c.lin.length >= 2 : cal, h && c.def, h && c.att],
      sig = mode ? -1 : pasos.findIndex((x) => !x);
    ["mCal", "mDef", "mAtt"].forEach((i, k) => $(i).classList.toggle("next", k === sig));
    R.className = "res";
    chip.className = "tag tr";
    chip.textContent = "";
    $("gauge").hidden = true;
    if (!lin && c.cal.length === 4 && !cal) {
      R.textContent = "Esquinas cruzadas";
      $("why").textContent = "Márcalas de nuevo en orden, dando la vuelta al área.";
      return;
    }
    if (!r || !isFinite(r.d)) {
      R.textContent = "Faltan marcas";
      $("why").textContent = lin
        ? c.lin.length < 2 || !h
          ? "Pausa en el instante del pase y toca dos puntos de la línea del área, la que es paralela a la meta."
          : "Marca al defensor y al atacante en este mismo cuadro."
        : c.cal.length < 4
          ? "Empieza por las cuatro esquinas del área."
          : "Detén la jugada cuando sale el pase y marca a los dos jugadores.";
      return;
    }
    const a = Math.abs(r.d),
      dudoso = a <= r.m;
    R.textContent = dudoso ? "No concluyente" : r.d > 0 ? "Posición adelantada" : "Posición correcta";
    if (!dudoso && r.d > 0) {
      R.classList.add("off");
      chip.classList.add("off");
    }
    chip.textContent = R.textContent;
    /* medidor: ±2.2 m alrededor del defensor; la banda es el margen de error */
    const L = lin ? 40 : 2.2,
      x = (v) => 50 - (Math.max(-L, Math.min(L, v)) / L) * 44,
      b = (Math.min(r.m, L) / L) * 44;
    $("gauge").hidden = false;
    $("attM").style.left = x(r.d) + "%";
    $("band").style.left = 50 - b + "%";
    $("band").style.width = 2 * b + "%";
    if (lin) {
      $("why").textContent =
        `En la imagen, el atacante está unos ${Math.round(a)} px ${r.d > 0 ? "más cerca de" : "más lejos de"} la meta que el defensor. Este modo no mide metros: por debajo de ${r.m} px lo damos como no concluyente.` +
        (fuga(c)
          ? " Las líneas siguen la perspectiva de las dos líneas marcadas."
          : " Con una sola línea las paralelas son aproximadas; marca una segunda línea para respetar la perspectiva.") +
        " Falta comprobar el balón y la media cancha.";
      return;
    }
    $("why").textContent =
      `El atacante está ${f(a)} m ${r.d > 0 ? "más cerca de" : "más lejos de"} la meta que el defensor, con un margen estimado de ±${f(r.m)} m. Medido en el segundo ${c.mt.toFixed(2)}. Falta comprobar el balón y la media cancha.`;
  }

  /* ---------- tiempo ---------- */
  function sync(force) {
    for (const c of cams)
      if (c.v) {
        const w = Math.max(0, Math.min((c.v.duration || 0) - 0.001, t + c.off));
        if (force || Math.abs(c.v.currentTime - w) > 0.12) c.v.currentTime = w;
      }
  }
  function go(n) {
    stop();
    const x = Math.max(0, Math.min(dur(), n));
    if (solo) {
      C().off += x - t;
      C().def = C().att = null;
      sync(true);
      say(
        `Desfase de ${C().name}: ${C().off.toFixed(2)} s. Apaga la sincronización cuando coincida con las otras.`,
      );
    } else {
      t = x;
      sync(true);
    }
    dirty = true;
  }
  const step = (n) => {
    const f = fps();
    go(solo ? t + n / f : (Math.floor(t * f + 1e-6) + n + (cams.some((c) => c.v) ? 0.5 : 0)) / f);
  };
  function stop() {
    if (!playing) return;
    playing = false;
    cams.forEach((c) => c.v?.pause());
    setPlay(false);
    sync(true);
    dirty = true;
  }
  function play() {
    if (playing) return stop();
    if (solo) toggleSolo();
    if (t >= dur() - 0.05) t = 0;
    playing = true;
    last = performance.now();
    setPlay(true);
    sync(true);
    cams.forEach((c) => {
      if (c.v) {
        c.v.playbackRate = +$("rate").value;
        c.v.play().catch(() => {});
      }
    });
  }
  function toggleSolo() {
    solo = !solo;
    $("solo").setAttribute("aria-pressed", solo);
    say(
      solo
        ? `Avanza o retrocede: solo se mueve ${C().name}. Busca el mismo toque de balón que en las otras.`
        : "Cámaras sincronizadas.",
    );
  }
  function loop(n) {
    if (playing) {
      t += ((n - last) / 1000) * $("rate").value;
      last = n;
      if (t >= dur()) {
        t = dur();
        stop();
      } else sync();
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      draw();
    }
    requestAnimationFrame(loop);
  }

  /* ---------- cámaras ---------- */
  function list() {
    $("cams").replaceChildren(
      ...cams.map((c, i) => {
        const b = document.createElement("button"),
          s = document.createElement("span");
        c.cv = document.createElement("canvas");
        c.cv.width = 340;
        c.cv.height = Math.round((320 * c.h) / c.w);
        s.textContent = c.name;
        b.append(c.cv, s);
        b.setAttribute("aria-pressed", i === act);
        b.onclick = () => {
          act = i;
          mode = "";
          view = { z: 1, x: 0.5, y: 0.5 };
          $("zoom").value = 1;
          [...$("cams").children].forEach((e, j) => e.setAttribute("aria-pressed", j === i));
          dirty = true;
        };
        return b;
      }),
    );
    dirty = true;
  }
  $("files").onchange = async (e) => {
    const fs = [...e.target.files].slice(0, 4),
      extra = e.target.files.length > 4;
    if (!fs.length) return;
    stop();
    say("Abriendo videos…");
    const got = await Promise.all(
      fs.map(
        (f, i) =>
          new Promise((r) => {
            const v = document.createElement("video");
            v.muted = v.playsInline = true;
            v.preload = "auto";
            const to = setTimeout(() => r(null), 20000);
            v.onloadeddata = () => {
              clearTimeout(to);
              const w = 1280,
                h = Math.round((1280 * v.videoHeight) / v.videoWidth);
              v.onseeked = () => (dirty = true);
              r(v.videoWidth ? blank({ name: `Cámara ${i + 1}: ${f.name}`, v, w, h }) : null);
            };
            v.onerror = () => {
              clearTimeout(to);
              r(null);
            };
            v.src = URL.createObjectURL(f);
            v.load();
          }),
      ),
    );
    const ok = got.filter(Boolean),
      bad = fs.filter((_, i) => !got[i]).map((f) => f.name);
    e.target.value = "";
    if (ok.length) {
      cams.forEach((c) => c.v && URL.revokeObjectURL(c.v.src));
      cams = ok;
      act = 0;
      t = 0;
      mode = "";
      if (solo) toggleSolo();
      view = { z: 1, x: 0.5, y: 0.5 };
      $("zoom").value = 1;
      list();
      sync(true);
    }
    say(
      (ok.length
        ? `${ok.length} ${ok.length > 1 ? "cámaras listas. Sincronízalas antes de revisar." : "cámara lista."}`
        : "") +
        (bad.length ? ` No se pudo abrir: ${bad.join(", ")}. Conviértelo a MP4 (H.264).` : "") +
        (extra ? " Se usan los primeros cuatro." : ""),
    );
  };

  /* ---------- marcas ---------- */
  const at = (e) => {
    const r = main.getBoundingClientRect(),
      c = C(),
      s = Math.min(r.width / c.w, r.height / c.h),
      [z, x, y] = tr();
    return [
      ((e.clientX - r.left - (r.width - c.w * s) / 2) / s - x) / z,
      ((e.clientY - r.top - (r.height - c.h * s) / 2) / s - y) / z,
      s * z,
    ];
  };
  /* ---------- toques: lupa al marcar con el dedo y zoom con dos dedos ---------- */
  let drag = null,
    pinza = null,
    lupa = null; // posición del dedo en pantalla mientras marca o arrastra
  const dedos = new Map();
  const capturar = (e) => {
    try {
      main.setPointerCapture(e.pointerId);
    } catch {}
  };
  // Punto de la pantalla en píxeles del canvas (antes de aplicar el zoom)
  const enCanvas = (cx, cy) => {
    const r = main.getBoundingClientRect(),
      c = C(),
      s = Math.min(r.width / c.w, r.height / c.h);
    return [(cx - r.left - (r.width - c.w * s) / 2) / s, (cy - r.top - (r.height - c.h * s) / 2) / s];
  };
  function iniciarPinza() {
    const [a, b] = [...dedos.values()],
      c = C(),
      m = enCanvas((a.x + b.x) / 2, (a.y + b.y) / 2),
      [z, x, y] = tr();
    // Guarda qué punto de la imagen quedó entre los dos dedos, para mantenerlo ahí
    pinza = {
      d: Math.hypot(a.x - b.x, a.y - b.y),
      z0: view.z,
      u: (m[0] - x) / z / c.w,
      v: (m[1] - y) / z / c.h,
    };
    drag = lupa = null;
    dirty = true;
  }
  function moverPinza() {
    const [a, b] = [...dedos.values()],
      c = C(),
      m = enCanvas((a.x + b.x) / 2, (a.y + b.y) / 2);
    view.z = Math.max(1, Math.min(6, (pinza.z0 * Math.hypot(a.x - b.x, a.y - b.y)) / pinza.d));
    view.x = pinza.u - (m[0] - c.w / 2) / (c.w * view.z);
    view.y = pinza.v - (m[1] - c.h / 2) / (c.h * view.z);
    $("zoom").value = [1, 2, 4].reduce((p, q) => (Math.abs(q - view.z) < Math.abs(p - view.z) ? q : p));
    dirty = true;
  }
  function dibujarLupa() {
    const L = $("lupa");
    L.hidden = !lupa;
    if (!lupa) return;
    const k = L.getContext("2d"),
      W = L.width,
      R = 60,
      [cx, cy] = enCanvas(...lupa);
    k.fillStyle = "#020f11";
    k.fillRect(0, 0, W, W);
    k.drawImage(main, cx - R, cy - R, 2 * R, 2 * R, 0, 0, W, W);
    k.strokeStyle = "#fff";
    k.lineWidth = 2;
    k.beginPath();
    k.moveTo(W / 2, W / 2 - 26);
    k.lineTo(W / 2, W / 2 - 8);
    k.moveTo(W / 2, W / 2 + 8);
    k.lineTo(W / 2, W / 2 + 26);
    k.moveTo(W / 2 - 26, W / 2);
    k.lineTo(W / 2 - 8, W / 2);
    k.moveTo(W / 2 + 8, W / 2);
    k.lineTo(W / 2 + 26, W / 2);
    k.stroke();
    // Arriba del dedo; si no cabe, abajo
    const caja = L.parentElement.getBoundingClientRect(),
      t = L.offsetWidth,
      arriba = lupa[1] - caja.top - t - 36;
    L.style.left = Math.max(4, Math.min(caja.width - t - 4, lupa[0] - caja.left - t / 2)) + "px";
    L.style.top = (arriba < 4 ? lupa[1] - caja.top + 36 : arriba) + "px";
  }
  main.onpointerdown = (e) => {
    stop();
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2) return iniciarPinza();
    if (dedos.size > 2) return;
    const c = C(),
      p = at(e),
      near = (q) => q && Math.hypot(q[0] - p[0], q[1] - p[1]) * p[2] < 18;
    let k = null;
    if (c.m === "lin" && (here(c) || mode.startsWith("lin")))
      c.lin.forEach((q, i) => {
        if (near(q)) k = ["lin", i];
      });
    if (c.m === "cal" && (mode === "cal" || c.cal.length < 4))
      c.cal.forEach((q, i) => {
        if (near(q)) k = ["cal", i];
      });
    if (here(c) && !["cal", "lin", "lin2"].includes(mode))
      for (const n of ["def", "att"]) if (near(c[n])) k = [n];
    // Con el dedo, la marca se coloca al soltar: mientras tanto la lupa muestra dónde caerá
    const tactil = e.pointerType === "touch",
      colocar = tactil && !k && !!mode;
    drag = { k, p, x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false, colocar };
    if (tactil && (k || colocar)) lupa = [e.clientX, e.clientY];
    if (k || colocar || view.z > 1) capturar(e);
    main.style.touchAction = k || colocar || view.z > 1 ? "none" : "pan-y";
    dirty = true;
  };
  main.onpointermove = (e) => {
    if (dedos.has(e.pointerId)) dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinza && dedos.size === 2) return moverPinza();
    if (!drag) return;
    if (lupa) lupa = [e.clientX, e.clientY];
    if (drag.colocar) {
      drag.p = at(e);
      dirty = true;
      return;
    }
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.moved = true;
    if (!drag.moved) return;
    const c = C(),
      p = at(e);
    if (drag.k) {
      const q = p.slice(0, 2);
      drag.k.length > 1 ? (c[drag.k[0]][drag.k[1]] = q) : (c[drag.k[0]] = q);
    } else if (view.z > 1) {
      const s = p[2];
      view.x = drag.vx - (e.clientX - drag.x) / s / c.w;
      view.y = drag.vy - (e.clientY - drag.y) / s / c.h;
    }
    dirty = true;
  };
  const soltar = (e) => {
    dedos.delete(e.pointerId);
    if (dedos.size < 2) pinza = null;
  };
  main.onpointercancel = (e) => {
    soltar(e);
    drag = lupa = null;
    dirty = true;
  };
  main.onpointerup = (e) => {
    soltar(e);
    const d = drag;
    drag = lupa = null;
    dirty = true;
    if (!d || d.k || (d.moved && !d.colocar)) return;
    const c = C(),
      p = d.p.slice(0, 2);
    if (p[0] < 0 || p[1] < 0 || p[0] > c.w || p[1] > c.h) return;
    if (mode === "cal") {
      c.cal.push(p);
      if (c.cal.length === 4) {
        mode = "";
        say("Esquinas listas. Ve al instante del pase y marca al defensor.");
      } else ask();
    } else if (mode === "lin" || mode === "lin2") {
      // La línea vale solo para este cuadro: en TV la cámara se mueve
      if (!here(c)) {
        c.def = c.att = null;
        c.mt = t;
        if (mode === "lin2") ((c.lin = []), (mode = "lin"));
      }
      c.lin.push(p);
      const total = mode === "lin" ? 2 : 4;
      if (c.lin.length % 2) say("Ahora otro punto de la misma línea, lo más lejos posible del primero.");
      else if (c.lin.length >= total) {
        mode = "";
        say(
          total === 2
            ? "Línea lista. Revisa que «Meta» quede del lado de la portería y marca al defensor."
            : "Segunda línea lista: ahora las paralelas siguen la perspectiva.",
        );
      }
    } else if (mode) {
      if (!here(c)) {
        c.def = c.att = null;
        c.mt = t;
        if (c.m === "lin" && c.lin.length) {
          c.lin = [];
          setTimeout(() => say("Cambiaste de cuadro: marca otra vez la línea del área en este cuadro."), 0);
        }
      }
      c[mode] = p;
      mode = mode === "def" && !c.att ? "att" : "";
      say(mode ? "Ahora marca al atacante." : "Marca guardada. Puedes arrastrarla para afinar.");
    }
    dirty = true;
  };
  const ask = () =>
    say(
      [
        "Toca la esquina cercana del área sobre la línea de meta.",
        "Ahora la esquina cercana del frente del área.",
        "Ahora la esquina lejana del frente del área.",
        "Por último, la esquina lejana sobre la línea de meta.",
      ][C().cal.length],
    );
  $("mCal").onclick = () => {
    stop();
    const c = C();
    if (c.m === "lin") {
      if (!here(c)) ((c.def = c.att = null), (c.mt = t));
      c.lin = [];
      mode = "lin";
      say("Toca un punto de la línea del área, la paralela a la meta.");
    } else {
      c.cal = [];
      mode = "cal";
      ask();
    }
    dirty = true;
    main.scrollIntoView({ block: "nearest" });
  };
  for (const [i, m, s] of [
    ["mDef", "def", "Toca el piso bajo el penúltimo defensor."],
    ["mAtt", "att", "Toca el piso bajo el atacante."],
  ])
    $(i).onclick = () => {
      stop();
      mode = m;
      say(s);
      dirty = true;
      main.scrollIntoView({ block: "nearest" });
    };
  $("clear").onclick = () => {
    const c = C();
    c.cal = [];
    c.lin = [];
    c.def = c.att = null;
    mode = "";
    dirty = true;
  };
  $("kLin").onclick = () => ((C().m = "lin"), (mode = ""), (dirty = true));
  $("kCal").onclick = () => ((C().m = "cal"), (mode = ""), (dirty = true));
  $("mLin2").onclick = () => {
    const c = C();
    if (c.lin.length < 2 || !here(c)) return say("Primero marca la línea del área en este cuadro.");
    stop();
    c.lin = c.lin.slice(0, 2);
    mode = "lin2";
    say("Toca dos puntos de otra línea paralela a la meta: la del área chica o la de meta.");
    dirty = true;
  };
  $("flip").onclick = () => ((C().gs *= -1), (dirty = true));
  $("ref").onchange = (e) => {
    if (e.target.value !== "x") [$("rw").value, $("rl").value] = e.target.value.split(",");
    dirty = true;
  };
  for (const i of ["rw", "rl"])
    $(i).oninput = () => {
      $("ref").value = "x";
      dirty = true;
    };

  /* ---------- controles ---------- */
  $("play").onclick = play;
  for (const [i, n] of [
    ["b10", -10],
    ["b1", -1],
    ["f1", 1],
    ["f10", 10],
  ])
    $(i).onclick = () => step(n);
  $("seek").oninput = (e) => go(+e.target.value);
  $("solo").onclick = () => {
    stop();
    toggleSolo();
  };
  $("fps").onchange = () => {
    dirty = true;
    save();
  };
  $("rate").onchange = () =>
    cams.forEach((c) => {
      if (c.v) c.v.playbackRate = +$("rate").value;
    });
  $("zoom").onchange = (e) => {
    const c = C(),
      p = here(c) && (c.att || c.def);
    view.z = +e.target.value;
    if (p) {
      view.x = p[0] / c.w;
      view.y = p[1] / c.h;
    }
    dirty = true;
  };
  addEventListener("keydown", (e) => {
    if (/INPUT|SELECT|BUTTON/.test(e.target.tagName)) return;
    const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (n) {
      e.preventDefault();
      step(n * (e.shiftKey ? 10 : 1));
    } else if (e.key === " ") {
      e.preventDefault();
      play();
    }
  });

  /* ---------- acta ---------- */
  let log = [];
  try {
    const s = JSON.parse(localStorage.getItem("mesa-var") || "{}");
    log = Array.isArray(s.log) ? s.log : [];
    if (s.ta) $("ta").value = s.ta;
    if (s.tb) $("tb").value = s.tb;
    if (s.fps) $("fps").value = s.fps;
  } catch {}
  function save() {
    try {
      localStorage.setItem(
        "mesa-var",
        JSON.stringify({ log, ta: $("ta").value, tb: $("tb").value, fps: $("fps").value }),
      );
    } catch {}
  }
  const nm = (i) => $(i ? "tb" : "ta").value.trim() || (i ? "Visitante" : "Local"),
    left = (i) => 2 - log.filter((l) => l.who === i && !l.ch).length;
  const text = (l) =>
    `${l.min !== "" ? `Min ${l.min}. ` : ""}${l.kind}, la pidió ${nm(l.who)}: ${l.ch ? "se cambia la decisión" : "se mantiene la decisión"}`;
  function acta() {
    const w = $("who").value || "0";
    $("who").replaceChildren(...[0, 1].map((i) => new Option(nm(i), i)));
    $("who").value = w;
    $("left").textContent = `Revisiones: ${nm(0)} ${left(0)}, ${nm(1)} ${left(1)}`;
    $("match").textContent = `${nm(0)} vs. ${nm(1)}`;
    [0, 1].forEach((i) =>
      $(i ? "pb" : "pa").replaceChildren(
        ...[0, 1].map((k) => {
          const e = document.createElement("i");
          if (k >= left(i)) e.className = "used";
          return e;
        }),
      ),
    );
    const no = left(+w) < 1;
    $("keep").disabled = $("change").disabled = no;
    $("undo").disabled = $("copy").disabled = !log.length;
    $("log").replaceChildren(
      ...(log.length ? log.map(text) : ["Aún no hay revisiones en este partido."]).map((s) => {
        const e = document.createElement("li");
        e.textContent = s;
        return e;
      }),
    );
    save();
  }
  const add = (ch) => {
    log.push({ who: +$("who").value, kind: $("kind").value, min: $("min").value, ch });
    $("min").value = "";
    acta();
  };
  $("keep").onclick = () => add(false);
  $("change").onclick = () => add(true);
  $("undo").onclick = () => {
    log.pop();
    acta();
  };
  $("who").onchange = $("ta").oninput = $("tb").oninput = acta;
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(`${nm(0)} vs. ${nm(1)}\n${log.map(text).join("\n")}`);
      $("copy").textContent = "Copiada";
    } catch {
      $("copy").textContent = "No se pudo copiar";
    }
    setTimeout(() => ($("copy").textContent = "Copiar acta"), 1800);
  };
  /* ---------- pestañas (solo se ven en celular) ---------- */
  const tabs = [...document.querySelectorAll("[role=tab]")];
  tabs.forEach(
    (b) =>
      (b.onclick = () =>
        tabs.forEach((x) => {
          const on = x === b;
          x.setAttribute("aria-selected", on);
          $(x.getAttribute("aria-controls")).classList.toggle("show", on);
        })),
  );
  setPlay(false);
  say($("msg").textContent);
  acta();
  list();
  requestAnimationFrame(loop);
}
