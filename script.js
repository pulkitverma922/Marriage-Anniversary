(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const welcome = $('#welcomeScreen');
  const main = $('#mainContent');
  const openBtn = $('#openLetterBtn');
  const music = $('#anniversaryMusic');
  const musicToggle = $('#musicToggle');
  const musicLabel = $('#musicLabel');

  function syncMusicButton() {
    const playing = !music.paused;
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicToggle.setAttribute('aria-label', playing ? 'Pause our song' : 'Play our song');
    musicLabel.textContent = playing ? 'Pause our song' : 'Play our song';
  }
  music.addEventListener('play', syncMusicButton);
  music.addEventListener('pause', syncMusicButton);
  musicToggle.addEventListener('click', async () => {
    if (music.paused) {
      try { await music.play(); } catch { musicLabel.textContent = 'Song unavailable'; }
    } else {
      music.pause();
    }
  });

  // A handful of soft sparkles in the background, with no external library.
  const sparkleField = $('#sparkleField');
  for (let i = 0; i < 24; i++) {
    const sparkle = document.createElement('span');
    sparkle.className = 'sparkle';
    sparkle.textContent = i % 3 === 0 ? '✦' : '·';
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${Math.random() * 4}s`;
    sparkle.style.fontSize = `${8 + Math.random() * 12}px`;
    sparkleField.appendChild(sparkle);
  }

  function openExperience() {
    welcome.classList.add('leaving');
    main.classList.remove('hidden');
    document.body.style.overflow = 'auto';
    window.setTimeout(() => { welcome.style.display = 'none'; }, 950);
    observeReveals();
    music.play().catch(() => { /* The header button remains available if playback is blocked. */ });
  }
  openBtn.addEventListener('click', openExperience);
  $('#skipToSurprise').addEventListener('click', () => {
    if (!welcome.classList.contains('leaving')) openExperience();
    window.setTimeout(() => $('#surprises').scrollIntoView({ behavior: 'smooth' }), 150);
  });

  // Reveal sections as they enter the viewport.
  let revealObserver;
  function observeReveals() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(el => revealObserver.observe(el));
  }

  // Expandable reasons.
  $$('.reason-row').forEach(row => row.addEventListener('click', () => {
    const wasOpen = row.classList.contains('open');
    $$('.reason-row').forEach(other => {
      other.classList.remove('open');
      $('i', other).textContent = '＋';
    });
    if (!wasOpen) {
      row.classList.add('open');
      $('i', row).textContent = '×';
    }
  }));

  // Add selected photos locally. Nothing is uploaded to a server.
  const picker = $('#photoPicker');
  const photoGrid = $('#photoGrid');
  const photoNames = [
    'WhatsApp%20Image%202026-12-03%20at%207.02.47%20PM%20%281%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.47%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.48%20PM%20%281%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.48%20PM%20%282%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.48%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.50%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.52%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.53%20PM%20%281%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.53%20PM%20%282%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.53%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.54%20PM%20%281%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.54%20PM%20%282%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.54%20PM%20%283%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.54%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.55%20PM%20%281%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.55%20PM%20%282%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.55%20PM%20%283%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.55%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.02.56%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.03.01%20PM%20%281%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.03.01%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.03.02%20PM%20%281%29.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.03.02%20PM.jpeg',
    'WhatsApp%20Image%202026-12-03%20at%207.03.03%20PM.jpeg'
  ];
  const photoCards = photoNames.map((fileName, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `photo-card${index % 7 === 0 ? ' photo-tall' : ''}${index % 5 === 1 ? ' photo-wide' : ''}`;
    card.dataset.slot = String(index);
    card.dataset.photo = `assets/photos/${fileName}`;
    card.setAttribute('aria-label', `Choose a replacement for memory ${index + 1}`);
    const image = document.createElement('img');
    image.src = card.dataset.photo;
    image.alt = `A memory of Srishti and Pulkit, photo ${index + 1}`;
    image.loading = index < 6 ? 'eager' : 'lazy';
    image.decoding = 'async';
    const caption = document.createElement('span');
    caption.className = 'photo-caption';
    caption.textContent = `Srishti & Pulkit · memory ${String(index + 1).padStart(2, '0')}`;
    card.append(image, caption);
    photoGrid.appendChild(card);
    return card;
  });
  let activeSlot = null;
  photoCards.forEach(card => card.addEventListener('click', () => {
    activeSlot = Number(card.dataset.slot);
    picker.click();
  }));
  picker.addEventListener('change', () => {
    const files = [...picker.files].filter(file => file.type.startsWith('image/')).slice(0, photoCards.length);
    if (!files.length) return;
    const start = activeSlot === null ? 0 : activeSlot;
    files.forEach((file, i) => {
      const card = photoCards[(start + i) % photoCards.length];
      const url = URL.createObjectURL(file);
      const image = $('img', card);
      image.src = url;
      image.alt = `A memory selected from ${file.name}`;
      card.setAttribute('aria-label', `Photo added: ${file.name}`);
    });
    picker.value = '';
    activeSlot = null;
  });

  const gifts = [
    {
      eyebrow: 'SURPRISE 01 · A NOTE FROM MY HEART',
      title: 'A thing I never want you to forget',
      body: 'You do not have to do anything extra to be loved by me. Not on your best days, not on your messy days, not when life is loud or when you need quiet. You are loved in the ordinary moments, in the in-between, and in every version of you. Always.'
    },
    {
      eyebrow: 'SURPRISE 02 · MY PROMISE',
      title: 'One promise for all our tomorrows',
      body: 'I promise to keep dating you, even after all the anniversaries. To listen when you need to be heard, to laugh with you whenever we can, to apologise when I get it wrong, and to never let the busy parts of life make us forget the beautiful part: we are on the same team.'
    },
    {
      eyebrow: 'SURPRISE 03 · A VOUCHER FOR YOU',
      title: 'Officially redeemable. No expiry.',
      body: 'This little voucher is good for one completely interruption-free cuddle, one favourite treat, and one evening where you pick the plan and I happily say yes. Actually, it is also good for a hug whenever you ask. No voucher required for that.',
      voucher: 'ONE BIG HUG · YOUR CHOICE · ANYTIME'
    }
  ];
  const modal = $('#giftModal');
  const modalTitle = $('#modalTitle');
  const modalEyebrow = $('#modalEyebrow');
  const modalBody = $('#modalBody');
  function showGift(index) {
    const gift = gifts[index];
    modalEyebrow.textContent = gift.eyebrow;
    modalTitle.textContent = gift.title;
    modalBody.textContent = gift.body;
    if (gift.voucher) {
      const voucher = document.createElement('div');
      voucher.className = 'voucher';
      voucher.textContent = gift.voucher;
      modalBody.appendChild(voucher);
    }
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#closeModal').focus();
  }
  function closeGift() {
    modal.hidden = true;
    document.body.style.overflow = 'auto';
  }
  $$('.gift-card').forEach(card => card.addEventListener('click', () => showGift(Number(card.dataset.gift))));
  $('#closeModal').addEventListener('click', closeGift);
  $('#modalDone').addEventListener('click', closeGift);
  modal.addEventListener('click', event => { if (event.target === modal) closeGift(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeGift(); });

  // Pick a fresh little date idea each time, without repeating the last one.
  const dateIdeas = [
    'A sunset walk, then chai together.',
    'Cook something new and make a cozy evening of it.',
    'A movie night with all our favourite snacks.',
    'Dress up for a dinner date, just the two of us.',
    'A no-phones evening and a long, unhurried chat.',
    'Explore somewhere nearby we have never been together.'
  ];
  let previousDateIdea = -1;
  const dateIdea = $('#dateIdea');
  $('#dateIdeaBtn').addEventListener('click', () => {
    const options = dateIdeas.map((_, index) => index).filter(index => index !== previousDateIdea);
    const choice = options[Math.floor(Math.random() * options.length)];
    previousDateIdea = choice;
    dateIdea.classList.remove('chosen');
    dateIdea.textContent = dateIdeas[choice];
    requestAnimationFrame(() => dateIdea.classList.add('chosen'));
    $('#dateIdeaBtn').innerHTML = 'Pick another idea <span>✦</span>';
  });

  // Final hug button: a little burst of hearts.
  $('#hugBtn').addEventListener('click', () => {
    $('#hugResponse').textContent = 'Incoming… 3… 2… 1… BIGGEST HUG IN THE WHOLE WORLD. ♥';
    for (let i = 0; i < 34; i++) {
      const heart = document.createElement('span');
      heart.textContent = i % 4 === 0 ? '✦' : '♥';
      heart.style.position = 'fixed';
      heart.style.left = `${8 + Math.random() * 84}%`;
      heart.style.bottom = '-25px';
      heart.style.zIndex = '40';
      heart.style.pointerEvents = 'none';
      heart.style.color = ['#b86c82', '#d5a0a0', '#c5a16b', '#8f5e78'][i % 4];
      heart.style.fontSize = `${12 + Math.random() * 18}px`;
      heart.style.transition = `transform ${1.6 + Math.random() * 1.2}s ease-out, opacity 2.5s ease`;
      document.body.appendChild(heart);
      requestAnimationFrame(() => {
        heart.style.transform = `translate(${(Math.random() - .5) * 170}px, -${window.innerHeight * (.55 + Math.random() * .35)}px) rotate(${Math.random() * 220 - 110}deg)`;
        heart.style.opacity = '0';
      });
      window.setTimeout(() => heart.remove(), 3000);
    }
  });

  // Keep the entry screen still until the visitor opens it.
  document.body.style.overflow = 'hidden';
})();
