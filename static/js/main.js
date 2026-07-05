/* =============================================
   THREE.JS HERO SCENE — PointLight upgrade
   ============================================= */
(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 5;

  /* ---- Lights ---- */
  // Dim ambient so unlit sides stay dark
  const ambient = new THREE.AmbientLight(0x1a1f35, 1.5);
  scene.add(ambient);

  // Main mouse-following point light (accent gold)
  const pointLight = new THREE.PointLight(0x6c8cff, 4, 18);
  pointLight.position.set(0, 0, 3);
  scene.add(pointLight);

  // Secondary warm fill light (subtle depth)
  const fillLight = new THREE.PointLight(0x4a3aff, 1.5, 12);
  fillLight.position.set(-4, 3, 1);
  scene.add(fillLight);

  /* ---- Node spheres (now MeshStandardMaterial so they react to light) ---- */
  const nodeCount = 28;
  const nodes = [];

  for (let i = 0; i < nodeCount; i++) {
    const r = 0.05 + Math.random() * 0.07;
    const mat = new THREE.MeshStandardMaterial({
      color: 0x6c8cff,
      emissive: 0x1a2255,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.7,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 16), mat);
    mesh.position.set(
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 3
    );
    mesh.userData.vel = new THREE.Vector3(
      (Math.random() - 0.5) * 0.004,
      (Math.random() - 0.5) * 0.004,
      (Math.random() - 0.5) * 0.002
    );
    scene.add(mesh);
    nodes.push(mesh);
  }

  /* ---- Edges ---- */
  const lineGroup = new THREE.Group();
  scene.add(lineGroup);
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xd4a853,
    transparent: true,
    opacity: 0.18,
  });

  function rebuildEdges() {
    while (lineGroup.children.length) lineGroup.remove(lineGroup.children[0]);
    const THRESHOLD = 3.0;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = nodes[i].position.distanceTo(nodes[j].position);
        if (dist < THRESHOLD) {
          const geo = new THREE.BufferGeometry().setFromPoints([
            nodes[i].position,
            nodes[j].position,
          ]);
          const line = new THREE.Line(geo, lineMat.clone());
          line.material.opacity = (1 - dist / THRESHOLD) * 0.3;
          lineGroup.add(line);
        }
      }
    }
  }

  /* ---- Background wireframe torus ---- */
  const torus = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.6, 12, 60),
    new THREE.MeshStandardMaterial({
      color: 0x2a2e3a,
      wireframe: true,
      roughness: 1,
      metalness: 0,
    })
  );
  torus.position.set(5.5, 0, -1.5);
  scene.add(torus);

  /* ---- Mouse tracking (parallax + point light follows cursor) ---- */
  let mouseX = 0, mouseY = 0;
  let targetLightX = 0, targetLightY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 0.6;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;

    // Map mouse to scene coordinates for the point light
    targetLightX = (e.clientX / window.innerWidth  - 0.5) * 8;
    targetLightY = -(e.clientY / window.innerHeight - 0.5) * 5;
  });

  /* ---- Resize ---- */
  function resize() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* ---- Animation loop ---- */
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;

    // Drift nodes
    nodes.forEach(n => {
      n.position.add(n.userData.vel);
      ['x', 'y', 'z'].forEach(ax => {
        const limit = ax === 'z' ? 1.5 : ax === 'y' ? 2.5 : 5;
        if (Math.abs(n.position[ax]) > limit) n.userData.vel[ax] *= -1;
      });
    });

    // Rebuild edges every 6 frames
    if (frame % 6 === 0) rebuildEdges();

    // Smooth point light follows mouse
    pointLight.position.x += (targetLightX - pointLight.position.x) * 0.05;
    pointLight.position.y += (targetLightY - pointLight.position.y) * 0.05;
    pointLight.position.z = 3;

    // Pulsing light intensity
    pointLight.intensity = 4 + Math.sin(frame * 0.03) * 0.8;

    // Torus slow rotation
    torus.rotation.x += 0.0015;
    torus.rotation.y += 0.003;

    // Camera parallax
    camera.position.x += (mouseX - camera.position.x) * 0.03;
    camera.position.y += (-mouseY - camera.position.y) * 0.03;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();
})();

/* =============================================
   GSAP SCROLLTRIGGER ANIMATIONS
   ============================================= */
(function () {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // Refresh after full page load so heights are calculated correctly
  window.addEventListener('load', () => ScrollTrigger.refresh());

  const VISIBLE = { opacity: 1, y: 0, x: 0, scale: 1 };
  const trigger = (el, extra = {}) => ({
    scrollTrigger: {
      trigger: el,
      start: 'top 92%',
      toggleActions: 'play none none none',
      once: true,
      ...extra,
    },
    ...VISIBLE,
    duration: 0.7,
    ease: 'power3.out',
  });

  /* -- Generic fallback -- */
  gsap.utils.toArray('.scroll-reveal:not([data-gsap])').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 30 }, trigger(el));
  });

  /* -- Headings -- */
  gsap.utils.toArray('[data-gsap="heading"]').forEach((el) => {
    gsap.fromTo(el.children,
      { opacity: 0, y: 40 },
      { ...trigger(el), stagger: 0.12 }
    );
  });

  /* -- Stats row -- */
  const statsEl = document.querySelector('[data-gsap="stats"]');
  if (statsEl) {
    gsap.fromTo(statsEl, { opacity: 0, y: 30 }, trigger(statsEl));
  }

  /* -- Project cards -- */
  const cards = gsap.utils.toArray('.project-card');
  if (cards.length) {
    gsap.fromTo(cards,
      { opacity: 0, y: 50 },
      {
        ...trigger(cards[0].parentElement),
        stagger: 0.12,
        duration: 0.7,
      }
    );
  }

  /* -- Skills pills -- */
  const skillsEl = document.querySelector('[data-gsap="skills"]');
  if (skillsEl) {
    gsap.fromTo(skillsEl.querySelectorAll('.skill-pill'),
      { opacity: 0, scale: 0.7, y: 15 },
      { ...trigger(skillsEl), stagger: 0.05, duration: 0.4, ease: 'back.out(1.4)' }
    );
  }

  /* -- About teaser -- */
  const teaserEl = document.querySelector('[data-gsap="teaser"]');
  if (teaserEl) {
    gsap.fromTo(teaserEl, { opacity: 0, x: -40 }, trigger(teaserEl));
  }

  /* -- GitHub section -- */
  /* -- GitHub section -- */
  const githubEl = document.querySelector('.github-section');
  if (githubEl) {
    gsap.fromTo(githubEl, { opacity: 0, y: 30 }, trigger(githubEl));
  }

})();

/* =============================================
   TYPEWRITER EFFECT
   ============================================= */
(function () {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const phrases = [
    'Amasha.',
    'a Flask developer.',
    'a CS student.',
    'a builder.',
    'a problem solver.',
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const TYPE_SPEED = 80;
  const DELETE_SPEED = 40;
  const PAUSE_AFTER_TYPE = 1800;
  const PAUSE_AFTER_DELETE = 400;

  function tick() {
    const current = phrases[phraseIndex];

    if (!isDeleting) {
      // Typing forward
      charIndex++;
      el.textContent = current.slice(0, charIndex);

      if (charIndex === current.length) {
        // Finished typing — pause then start deleting
        isDeleting = true;
        setTimeout(tick, PAUSE_AFTER_TYPE);
        return;
      }
      setTimeout(tick, TYPE_SPEED);

    } else {
      // Deleting
      charIndex--;
      el.textContent = current.slice(0, charIndex);

      if (charIndex === 0) {
        // Finished deleting — move to next phrase
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(tick, PAUSE_AFTER_DELETE);
        return;
      }
      setTimeout(tick, DELETE_SPEED);
    }
  }

  // Start after hero entrance animation finishes
  setTimeout(tick, 900);
})();

/* =============================================
   3D TILT CARDS
   ============================================= */
(function () {
  function applyTilt(card) {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      card.style.transition = 'transform 0.08s ease';

      // Move the shine highlight with the mouse
      const shine = card.querySelector('.card-shine');
      if (shine) {
        shine.style.opacity = '1';
        shine.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(212,168,83,0.12), transparent 70%)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(600px) rotateX(0deg) rotateY(0deg) translateY(0)';
      card.style.transition = 'transform 0.5s ease';
      const shine = card.querySelector('.card-shine');
      if (shine) shine.style.opacity = '0';
    });
  }

  // Apply to all current cards
  document.querySelectorAll('.project-card').forEach(applyTilt);

  // Also apply to any cards added later (scroll-reveal)
  const observer = new MutationObserver(() => {
    document.querySelectorAll('.project-card:not([data-tilt])').forEach(card => {
      card.setAttribute('data-tilt', 'true');
      applyTilt(card);
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();

/* =============================================
   GITHUB CONTRIBUTION HEATMAP
   ============================================= */
(function () {
  const container = document.getElementById('github-heatmap');
  const totalEl = document.getElementById('github-total');
  if (!container) return;

  fetch('/api/github-stats')
    .then(r => r.json())
    .then(data => {
      const calendar = data.data.user.contributionsCollection.contributionCalendar;
      const weeks = calendar.weeks;
      const total = calendar.totalContributions;

      if (totalEl) totalEl.textContent = `${total} contributions in the last year`;

      // Build the grid
      const grid = document.createElement('div');
      grid.style.cssText = 'display:flex;gap:3px;flex-wrap:nowrap;overflow-x:auto;padding-bottom:0.5rem;';

      weeks.forEach(week => {
        const col = document.createElement('div');
        col.style.cssText = 'display:flex;flex-direction:column;gap:3px;';

        week.contributionDays.forEach(day => {
          const cell = document.createElement('div');
          cell.style.cssText = `width:12px;height:12px;border-radius:2px;`;
          cell.title = `${day.date}: ${day.contributionCount} contributions`;

          const n = day.contributionCount;
          let bg = '#1d212c';
          if (n > 9)      bg = '#6c8cff';
          else if (n > 6) bg = '#4a7ec7';
          else if (n > 3) bg = '#2d5f9e';
          else if (n > 0) bg = '#1e3a5f';
          cell.style.background = bg;

          col.appendChild(cell);
        });

        grid.appendChild(col);
      });

      container.appendChild(grid);
    })
    .catch(() => {
      if (container) container.innerHTML = '<p style="color:var(--text-secondary);font-size:0.85rem;">Could not load GitHub activity.</p>';
    });
})();

/* =============================================
   INTERACTIVE TERMINAL
   ============================================= */
(function () {
  const input = document.getElementById('terminal-input');
  const output = document.getElementById('terminal-output');
  if (!input || !output) return;

  const commands = {
    whoami: `Amasha — a third-year CS student based in China.\nI build full-stack web apps with Flask and Python,\nand I learn best by shipping real projects.`,

    skills: `Languages  : Python, JavaScript, Solidity\nFrameworks : Flask, SQLAlchemy, Three.js\nTools      : Git, VS Code, Chart.js, ReportLab\nDatabases  : SQLite`,

    projects: `1. EduTrack       — Full-stack Student Management System\n   Flask · SQLite · Chart.js · ReportLab\n\n2. ArtisanTrace   — Product authenticity via QR + blockchain\n   Flask · Solidity · Web3 · QR Codes`,

    education: `BSc Computer Science (3rd year)\nCurrently based in China\nResearching MSc programs in CS / AI`,

    contact: `GitHub   : github.com/your-username\nLinkedIn : linkedin.com/in/your-username\nEmail    : your@email.com`,

    clear: '__clear__',
  };

  function printLines(text) {
    text.split('\n').forEach(line => {
      const p = document.createElement('p');
      p.className = 't-response';
      p.textContent = line || ' ';
      output.appendChild(p);
    });
  }

  function handleCommand(raw) {
    const cmd = raw.trim().toLowerCase();

    // Echo what the user typed
    const echo = document.createElement('p');
    echo.className = 't-line';
    echo.innerHTML = `<span class="t-prompt">~$</span> <span class="t-cmd">${raw}</span>`;
    output.appendChild(echo);

    if (!cmd) return;

    if (cmd === 'clear') {
      output.innerHTML = '';
      return;
    }

    if (commands[cmd]) {
      printLines(commands[cmd]);
    } else {
      printLines(`command not found: ${cmd}\nType 'help' to see available commands.`);
    }

    // Auto scroll to bottom
    output.scrollTop = output.scrollHeight;
  }

  // Help command
  commands['help'] = `Available commands: whoami, skills, projects, education, contact, clear`;

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleCommand(input.value);
      input.value = '';
    }
  });

  // Click anywhere on terminal to focus input
  document.querySelector('.terminal-box')
    ?.addEventListener('click', () => input.focus());
})();

/* =============================================
   PARTICLE CURSOR TRAIL
   ============================================= */
(function () {
  const PARTICLE_COUNT = 1;   // particles per mouse move
  const LIFETIME = 800;        // ms before fade out
  const COLORS = ['#d4a853', '#b48c32', '#e8c67a'];

  function createParticle(x, y) {
    const p = document.createElement('div');
    p.className = 'cursor-particle';

    // Random size and color
    const size = Math.random() * 6 + 4;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];

    // Random spread direction
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 40 + 20;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;

    p.style.cssText = `
      left: ${x}px;
      top: ${y}px;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      --tx: ${tx}px;
      --ty: ${ty}px;
    `;

    document.body.appendChild(p);

    // Remove after animation completes
    setTimeout(() => p.remove(), LIFETIME);
  }

  let lastTime = 0;
  const THROTTLE = 30; // ms between particle bursts

  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastTime < THROTTLE) return;
    lastTime = now;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      createParticle(e.clientX, e.clientY);
    }
  });
})();

/* =============================================
   DRAG TO SCROLL — projects carousel
   ============================================= */
(function () {
  const container = document.querySelector('.projects-scroll-container');
  if (!container) return;

  let isDown = false;
  let startX;
  let scrollLeft;

  container.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  container.addEventListener('mouseleave', () => isDown = false);
  container.addEventListener('mouseup', () => isDown = false);

  container.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeft - walk;
  });
})();