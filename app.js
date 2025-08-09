(() => {
  const root = document.documentElement; // para tema claro/oscuro
  const avatar = document.getElementById('avatar');
  const mouth  = document.getElementById('mouth');
  const pupilL = document.getElementById('pupil-left');
  const pupilR = document.getElementById('pupil-right');
  const lidL   = document.getElementById('lid-left');
  const lidR   = document.getElementById('lid-right');
  const handBtn= document.getElementById('wave');
  const reset  = document.getElementById('reset');
  const theme  = document.getElementById('toggle-theme');
  const speech = document.getElementById('speech');

  // ----- Tema -----
  let light = false;
  theme.addEventListener('click', () => {
    light = !light;
    document.body.classList.toggle('light', light);
  });

  // ----- Estados de ánimo -----
  const stateButtons = document.querySelectorAll('.btn.state');
  const states = {
    happy:   { mouth: 'happy',   text: '¡Qué alegría verte! 😄' },
    thinking:{ mouth: 'neutral', text: 'Mmm… pensando en ello. 🤔', className:'thinking' },
    surprised:{mouth: 'o',       text: '¡Wow, qué sorpresa! 😮', className:'surprised' },
    sleepy:  { mouth: 'sad',     text: 'Tengo sueñito… 😴', className:'sleepy' },
  };

  function setMouth(shape){
    // Alternamos clases exclusivas en la boca usando las clases definidas en CSS
    mouth.classList.remove('neutral','happy','sad','o');
    mouth.classList.add(shape);
  }

  function clearStateClasses(){
    avatar.classList.remove('thinking','surprised','sleepy');
  }

  stateButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.state;
      const s = states[key];
      if(!s) return;

      clearStateClasses();
      if(s.className) avatar.classList.add(s.className);
      setMouth(s.mouth);
      say(s.text);

      // Micro-parpadeo al cambiar estado
      blinkOnce();
    });
  });

  reset.addEventListener('click', () => {
    clearStateClasses();
    setMouth('neutral');
    say('Hola 👋');
  });

  // ----- Habla / texto -----
  function say(text){
    speech.textContent = text;
  }

  // ----- PUPILAS SIGUEN AL CURSOR -----
  const eyeCenters = { L:{x:85, y:95}, R:{x:135, y:95} };
  const maxOffset = 6; // límites del movimiento

  function movePupil(pupil, center, mouseX, mouseY){
    const pt = avatar.createSVGPoint();
    pt.x = mouseX; pt.y = mouseY;
    // Convertimos coords del cursor al sistema del SVG
    const svgP = pt.matrixTransform(avatar.getScreenCTM().inverse());

    const dx = svgP.x - center.x;
    const dy = svgP.y - center.y;
    const dist = Math.hypot(dx, dy) || 1;
    const k = Math.min(maxOffset, dist) / dist;

    pupil.setAttribute('cx', (center.x + dx * k).toFixed(2));
    pupil.setAttribute('cy', (center.y + dy * k).toFixed(2));
  }

  window.addEventListener('mousemove', (e) => {
    movePupil(pupilL, eyeCenters.L, e.clientX, e.clientY);
    movePupil(pupilR, eyeCenters.R, e.clientX, e.clientY);
  });

  // ----- PARPADEO -----
  let blinking = false;
  function blinkOnce(){
    if (blinking) return;
    blinking = true;
    avatar.classList.add('blinking');
    setTimeout(() => {
      avatar.classList.remove('blinking');
      blinking = false;
    }, 180);
  }

  // Parpadeo aleatorio
  setInterval(() => {
    // probabilidad baja cada ~3.5s
    if (Math.random() < 0.4) blinkOnce();
  }, 3500);

  // Estado "sleepy" mantiene ojos semicerrados
  const observer = new MutationObserver(() => {
    const sleepy = avatar.classList.contains('sleepy');
    if (sleepy){
      lidL.setAttribute('height', 18);
      lidR.setAttribute('height', 18);
      lidL.setAttribute('y', 86);
      lidR.setAttribute('y', 86);
    } else {
      lidL.setAttribute('height', 0);
      lidR.setAttribute('height', 0);
      lidL.setAttribute('y', 82);
      lidR.setAttribute('y', 82);
    }
  });
  observer.observe(avatar, { attributes:true, attributeFilter:['class'] });

  // ----- SALUDO -----
  handBtn.addEventListener('click', () => {
    avatar.classList.add('wave');
    say('¡Hola, hola! 👋');
    setTimeout(() => avatar.classList.remove('wave'), 1200);
  });

  // Accesibilidad con teclado: pulsa "b" para parpadear, "w" para saludar
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'b') blinkOnce();
    if (e.key.toLowerCase() === 'w') handBtn.click();
  });

  // Inicio “neutro”
  setMouth('neutral');
})();
