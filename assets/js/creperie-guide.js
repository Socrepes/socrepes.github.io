/* So'Crêpes — guides de démarrage (tutoriel pas à pas).
   - « client » : proposé automatiquement à la création d'un compte, et toujours
     accessible depuis le menu ☰ → « Comment ça marche ? ».
   - « gestion » : proposé à la première ouverture de l'Espace gestion, réservé
     aux comptes gestion (ses étapes sont fournies par creperie-admin.js). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var C = {};
  try { C = JSON.parse(($('#cr-guide-cfg') || {}).textContent || '{}'); } catch (e) {}
  var euro = function (n) { return String(Number(n || 0).toFixed(2)).replace('.', ',').replace(',00', '') + ' €'; };
  var K = 'socrepes-guide-vu-';
  var guides = {};

  // ---- Guide client --------------------------------------------------------
  function clientSteps(prenom) {
    var L = C.limite_creneau || {}, F = C.fidelite || {};
    var liv = [];
    if (C.minimum_livraison) liv.push('minimum ' + euro(C.minimum_livraison));
    if (C.frais_livraison) liv.push('frais ' + euro(C.frais_livraison));
    var pay = [];
    if (C.paypal) pay.push('<b>en ligne</b> (carte bancaire via PayPal)');
    if (C.paiement_au_retrait || !C.paypal) pay.push('<b>sur place au retrait</b> (espèces, CB, Lydia)');
    return [
      { ic: '🥞', t: 'Bienvenue' + (prenom ? ' ' + esc(prenom) : '') + ' !',
        p: '<p>Ton compte So\'Crêpes est prêt. Voici en quelques étapes comment commander tes crêpes.</p>' +
           '<p class="cr-guide__soft">Tu peux passer ce guide à tout moment et le revoir plus tard depuis le menu <b>☰</b> → <b>Comment ça marche ?</b></p>' },
      { ic: '🛒', t: 'Choisis tes crêpes',
        p: '<ul><li>Parcours la carte par catégorie : sucrées, salées, boissons…</li>' +
           '<li>Appuie sur <b>« + Ajouter »</b> sous une crêpe pour la mettre dans ton panier.</li>' +
           '<li>Ouvre ton <b>panier</b> (bouton en bas de l\'écran sur téléphone) pour changer les quantités.</li></ul>' },
      { ic: '📅', t: 'Choisis le jour et l\'heure',
        p: '<ul><li>On commande <b>à l\'avance</b>' + (C.delai_minimum_jours ? ' : au moins ' + C.delai_minimum_jours + ' jour' + (C.delai_minimum_jours > 1 ? 's' : '') + ' avant' : '') + ', et jusqu\'à ' + (C.delai_maximum_jours || 30) + ' jours à l\'avance.</li>' +
           '<li>Choisis un <b>créneau</b> de retrait (ou de livraison).</li>' +
           (L.commandes || L.crepes ? '<li>Les places sont limitées par créneau : tu verras <b>« Plus que N places »</b> ou <b>« Complet »</b>. Dans ce cas, choisis un autre créneau.</li>' : '') + '</ul>' },
      { ic: '📍', t: 'Tes infos et le paiement',
        p: '<ul><li><b>À emporter</b> ou <b>en livraison</b>' + (liv.length ? ' (' + liv.join(', ') + ')' : '') + '.</li>' +
           '<li>Ton nom et ton téléphone sont <b>déjà remplis</b> grâce à ton compte.</li>' +
           '<li>Paiement ' + pay.join(' ou ') + '.</li></ul>' },
      { ic: '💬', t: 'Envoie ta commande',
        p: (C.whatsapp
          ? '<p>À la fin, <b>WhatsApp s\'ouvre tout seul</b> avec ta commande déjà écrite : appuie simplement sur <b>Envoyer</b>.</p><p><b>C\'est ce message qui nous transmet ta commande.</b> Tu n\'as pas WhatsApp ? Utilise le bouton <b>« Par e-mail »</b>.</p>'
          : '<p>À la fin, ton e-mail s\'ouvre avec ta commande déjà écrite : appuie simplement sur <b>Envoyer</b>.</p>') },
      { ic: '⭐', t: 'Ton compte',
        p: '<ul><li><b>Mes commandes</b> : retrouve toutes tes commandes.</li>' +
           '<li><b>Mon profil</b> : change ton nom, ton téléphone ou ton adresse.</li>' +
           (F.commandes_pour_cadeau ? '<li><b>Fidélité</b> : ' + esc(F.cadeau || 'une récompense') + ' toutes les ' + F.commandes_pour_cadeau + ' commandes 🎁</li>' : '') +
           '<li>📲 <b>Installe l\'appli</b> sur ton écran d\'accueil : menu ☰ → <b>Installer l\'application</b>.</li></ul>' +
           '<p class="cr-guide__soft">Bonne dégustation ! 🥞</p>' }
    ];
  }
  guides.client = { titre: 'Comment ça marche ?', steps: clientSteps };

  // ---- Fenêtre ------------------------------------------------------------
  var box, steps = [], i = 0, cur = '', lastFocus = null;
  function build() {
    if (box) return box;
    box = document.createElement('div');
    box.className = 'cr-guide';
    box.hidden = true;
    box.innerHTML =
      '<div class="cr-guide__bg" data-guide-close></div>' +
      '<div class="cr-guide__card" role="dialog" aria-modal="true" aria-labelledby="cr-guide-t">' +
        '<div class="cr-guide__top"><span class="cr-guide__name" data-guide-name></span>' +
          '<button type="button" class="cr-guide__x" data-guide-close aria-label="Fermer le guide">✕</button></div>' +
        '<div class="cr-guide__ic" data-guide-ic aria-hidden="true"></div>' +
        '<h2 class="cr-guide__t" id="cr-guide-t" data-guide-t tabindex="-1"></h2>' +
        '<div class="cr-guide__p" data-guide-p></div>' +
        '<div class="cr-guide__dots" data-guide-dots aria-hidden="true"></div>' +
        '<p class="cr-guide__count" data-guide-count></p>' +
        '<div class="cr-guide__btns">' +
          '<button type="button" class="cr-btn cr-btn--ghost" data-guide-prev>← Retour</button>' +
          '<button type="button" class="cr-btn cr-btn--primary" data-guide-next>Suivant →</button>' +
        '</div>' +
        '<button type="button" class="cr-linkbtn cr-guide__skip" data-guide-close>Passer le guide</button>' +
      '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-guide-close]')) close();
      else if (e.target.closest('[data-guide-prev]')) go(i - 1);
      else if (e.target.closest('[data-guide-next]')) { if (i < steps.length - 1) go(i + 1); else close(); }
    });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' && i < steps.length - 1) go(i + 1);
      if (e.key === 'ArrowLeft' && i > 0) go(i - 1);
    });
    // glisser du doigt pour changer d'étape
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) < 50) return;
      if (dx < 0 && i < steps.length - 1) go(i + 1);
      if (dx > 0 && i > 0) go(i - 1);
    });
    return box;
  }
  function go(n) {
    i = Math.max(0, Math.min(steps.length - 1, n));
    var s = steps[i];
    $('[data-guide-ic]', box).textContent = s.ic;
    $('[data-guide-t]', box).innerHTML = s.t;
    $('[data-guide-p]', box).innerHTML = s.p;
    $('[data-guide-dots]', box).innerHTML = steps.map(function (x, k) { return '<span class="' + (k === i ? 'is-on' : '') + '"></span>'; }).join('');
    $('[data-guide-count]', box).textContent = 'Étape ' + (i + 1) + ' sur ' + steps.length;
    $('[data-guide-prev]', box).hidden = !i;
    var last = i === steps.length - 1;
    $('[data-guide-next]', box).textContent = last ? 'C\'est parti ! 🎉' : 'Suivant →';
    $('.cr-guide__skip', box).style.visibility = last ? 'hidden' : 'visible';
    var card = $('.cr-guide__card', box);
    card.classList.remove('is-anim'); void card.offsetWidth; card.classList.add('is-anim');
    $('[data-guide-t]', box).focus({ preventScroll: true });
  }
  function open(name, opts) {
    var g = guides[name]; if (!g) return;
    opts = opts || {};
    build();
    cur = name;
    steps = typeof g.steps === 'function' ? g.steps(opts.prenom || '') : g.steps;
    $('[data-guide-name]', box).textContent = g.titre;
    lastFocus = document.activeElement;
    box.hidden = false;
    document.documentElement.classList.add('cr-guide-open');
    requestAnimationFrame(function () { box.classList.add('is-open'); });
    go(0);
    try { localStorage.setItem(K + name, '1'); } catch (e) {}
  }
  function close() {
    if (!box || box.hidden) return;
    box.classList.remove('is-open');
    document.documentElement.classList.remove('cr-guide-open');
    setTimeout(function () { box.hidden = true; }, 200);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  function seen(name) { try { return localStorage.getItem(K + name) === '1'; } catch (e) { return false; } }

  // bouton « Comment ça marche ? » (menu) et « ❓ Guide » (Espace gestion)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-guide-open]'); if (!b) return;
    e.preventDefault();
    var side = $('[data-side].is-open'); if (side) { var x = $('[data-side-close]', side); if (x) x.click(); }
    open(b.dataset.guideOpen);
  });

  window.CR_GUIDE = {
    add: function (name, g) { guides[name] = g; },
    open: open,
    close: close,
    seen: seen,
    // n'ouvre le guide que s'il n'a jamais été vu sur cet appareil
    once: function (name, opts) { if (!seen(name)) open(name, opts); }
  };
})();
