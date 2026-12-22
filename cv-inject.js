/* ═══════════════════════════════════════════════════
   cv-inject.js — Injecte cv-data.js dans le DOM du site
   Met à jour automatiquement toutes les sections affichées
   quand cv-data.js est modifié.
═══════════════════════════════════════════════════ */
(function () {
  'use strict';

  function run() {
    const CV = window.ABILAN_CV;
    if (!CV) return;
    const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[char]);

    /* ── 1. HERO : Nom + Titre ─────────────────────── */
    const heroName = document.getElementById('hero-name-h1');
    if (heroName && CV.nom) {
      const parts = CV.nom.split(' ');
      const last  = parts.pop();
      heroName.textContent = parts.join(' ') + ' ' + last;
    }

    const heroRole = document.querySelector('.hero-role');
    if (heroRole && CV.titre) heroRole.textContent = CV.titre;

    /* ── 2. INTRO ──────────────────────────────────── */
    const tagline = document.querySelector('.intro-tagline');
    if (tagline && CV.accroche) tagline.textContent = CV.accroche;
    const presentation = document.querySelector('.intro-body');
    if (presentation && CV.presentation) {
      presentation.innerHTML = escapeHTML(CV.presentation).replace(/\n/g, '<br>');
    }

    /* ── 3. SERVICES : Génération complète ─────────── */
    const svcGrid = document.querySelector('.svc-grid');
    if (svcGrid && CV.services && CV.services.length) {
      svcGrid.innerHTML = CV.services.map(s => `
        <article class="bc" itemscope itemtype="https://schema.org/Service">
          <div class="bc-glow" aria-hidden="true"></div>
          <div class="bc-body svc-card">
            <div class="svc-icon-wrap" aria-hidden="true">
              <i class="fa-solid ${escapeHTML(s.icon || 'fa-star')}" style="color:var(--bs)"></i>
            </div>
            <h3 class="svc-name" itemprop="name">${escapeHTML(s.nom)}</h3>
            <p class="svc-desc" itemprop="description">${escapeHTML(s.desc)}</p>
            ${s.chips && s.chips.length ? `
            <div class="svc-chips" aria-label="Outils & compétences">
              ${s.chips.map(c => `<span class="svc-chip">${escapeHTML(c)}</span>`).join('')}
            </div>` : ''}
          </div>
        </article>
      `).join('');
    }

    /* ── 4. FOOTER : Email & réseaux ──────────────── */
    // Email dans le footer (lien mailto)
    document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
      if (CV.email) {
        a.href = 'mailto:' + CV.email;
      }
    });

    // Liens réseaux sociaux dans le footer
    const socialMap = {
      'instagram.com': CV.instagram,
      'youtube.com':   CV.youtube,
      'behance.net':   CV.behance,
      'linkedin.com':  CV.linkedin,
      'linktr.ee':     CV.linktree,
    };
    document.querySelectorAll('.tp-social-btn, a[href*="instagram"], a[href*="youtube.com/@"], a[href*="behance.net"], a[href*="linkedin.com/in"], a[href*="linktr.ee"]').forEach(a => {
      const href = a.getAttribute('href') || '';
      for (const [domain, newHref] of Object.entries(socialMap)) {
        if (href.includes(domain) && newHref) {
          a.href = newHref;
          break;
        }
      }
    });

    /* ── 5. META itemprop ──────────────────────────── */
    document.querySelectorAll('[itemprop="name"]').forEach(el => {
      if (el.tagName === 'META' && CV.nom) el.setAttribute('content', CV.nom);
    });
    document.querySelectorAll('[itemprop="jobTitle"]').forEach(el => {
      if (el.tagName === 'META' && CV.titre) el.setAttribute('content', CV.titre);
    });

    /* ── 6. JSON-LD : mise à jour dynamique ───────── */
    document.querySelectorAll('script[type="application/ld+json"]').forEach(s => {
      try {
        const d = JSON.parse(s.textContent);
        if (d['@type'] === 'Person' && CV.nom) {
          d.name  = CV.nom;
          d.email = CV.email;
          d.telephone = CV.telephone;
          d.jobTitle = CV.titre;
          d.description = CV.presentation;
          s.textContent = JSON.stringify(d, null, 2);
        }
      } catch(e) {}
    });
  }

  // Lancer après chargement du DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

})();
