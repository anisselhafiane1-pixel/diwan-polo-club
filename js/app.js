/* DIWAN POLO CLUB — logique du site (accueil, produit, merci) */
(function () {
  const S = window.STORE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const mad = (n) => n.toLocaleString("fr-FR").replace(/ /g, " ") + " " + S.devise;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const page = document.body.dataset.page;

  /* ---------- Tarif du jour : lancement ou prix normal ---------- */
  const L = S.lancement;
  const enLancement = !!L && L.active === true;
  const prixBase = L ? (enLancement ? L.prixLancement : L.prixNormal) : S.produit.prix;
  const dateFr = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  S.offres = [1, 2, 3].map((q) => {
    const prix = prixBase * q - (S.remisePack?.[q] || 0);
    const ancien = enLancement ? L.prixNormal * q : q > 1 ? prixBase * q : null;
    return {
      id: String(q), qte: q, prix, ancien,
      label: q === 1 ? "1 polo" : q === 2 ? "2 polos" : "3 polos",
      badge: q === 3 ? "Meilleure offre" : null,
      note: q === 1 ? (enLancement ? "Livraison offerte" : `+ ${S.fraisLivraison} MAD de livraison`) : `Soit ${Math.ceil(prix / q)} MAD le polo · vous économisez ${ancien - prix} MAD${enLancement ? "" : " + la livraison"}`,
    };
  });
  const fraisDuJour = (q) => (q === 1 && !enLancement ? S.fraisLivraison : 0);

  /* ---------- Visuel provisoire : le polo dessiné aux couleurs du coloris ---------- */
  let uid = 0;
  function poloSVG(c) {
    const p = c.principal, a = c.accent, id = "sh" + uid++;
    return `<svg class="polo-svg" viewBox="0 0 400 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Polo ${c.nom}">
      <defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient></defs>
      <path d="M130 52 L84 70 Q62 80 58 108 L28 372 L72 380 L104 176 L104 74 Z" fill="${a}"/>
      <path d="M270 52 L316 70 Q338 80 342 108 L372 372 L328 380 L296 176 L296 74 Z" fill="${a}"/>
      <path d="M31 346 L75 353 L72 380 L28 372 Z" fill="${p}"/><path d="M369 346 L325 353 L328 380 L372 372 Z" fill="${p}"/>
      <path d="M130 52 L270 52 L296 74 L298 402 Q200 414 102 402 L104 74 Z" fill="${p}"/>
      <rect x="103" y="206" width="194" height="74" fill="${a}"/>
      <text x="200" y="250" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="42" font-weight="600" letter-spacing="3" fill="${p}">DIWAN</text>
      <text x="200" y="270" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="13" font-weight="700" letter-spacing="2.5" fill="${p}">POLO CLUB</text>
      <rect x="191" y="76" width="18" height="76" fill="${a}"/>
      <circle cx="200" cy="98" r="3.6" fill="${a}" stroke="#0003"/><circle cx="200" cy="128" r="3.6" fill="${a}" stroke="#0003"/>
      <path d="M156 44 Q200 62 244 44 L272 54 L224 106 L200 78 L176 106 L128 54 Z" fill="${p}" stroke="#000" stroke-opacity=".35"/>
      <path d="M234 152 L234 124 Q234 108 246 100 Q258 108 258 124 L258 152 Z" fill="none" stroke="#c9a45c" stroke-width="2"/>
      <path d="M239 146 L253 114 M253 146 L239 114" stroke="#c9a45c" stroke-width="1.6"/>
      <path d="M130 52 L270 52 L296 74 L298 402 Q200 414 102 402 L104 74 Z" fill="url(#${id})"/>
      <path d="M102 390 Q200 402 298 390 L298 402 Q200 414 102 402 Z" fill="#000" opacity=".15"/>
    </svg>`;
  }
  // <img> qui se remplace par le dessin si la photo n'est pas encore déposée
  function visuel(src, c, alt) {
    const holder = document.createElement("div");
    holder.className = "visuel";
    holder.style.display = "contents";
    const img = new Image();
    img.alt = alt || `${S.marqueComplete} ${c.nom}`;
    img.decoding = "async";
    img.onerror = () => { holder.innerHTML = poloSVG(c); };
    img.src = src;
    holder.appendChild(img);
    return holder;
  }
  window.DIWAN_visuel = visuel;
  // Pastille de coloris : 80 % couleur du polo, 20 % beige (comme le polo lui-même)
  const pastille = (c) => `linear-gradient(135deg, ${c.principal} 80%, ${c.accent} 80%)`;

  /* ---------- Suivi : UTM + pixel Meta ---------- */
  (function utm() {
    const q = new URLSearchParams(location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid"];
    const found = {};
    keys.forEach((k) => q.get(k) && (found[k] = q.get(k)));
    if (Object.keys(found).length) store.set("diwan_utm", found);
  })();
  if (S.metaPixelId) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", S.metaPixelId);
    fbq("track", "PageView");
  }
  const track = (ev, data) => { try { window.fbq && fbq("track", ev, data); } catch {} };

  /* ---------- Compteur de visiteurs (anonyme : un identifiant au hasard, aucune donnée personnelle) ---------- */
  let signal = () => {};
  (function compterVisite() {
    if (!S.api || !["accueil", "produit", "epuise", "merci"].includes(page)) return;
    let vid = store.get("diwan_vid", "");
    if (!/^[a-z0-9]{8,40}$/.test(vid)) { vid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join(""); store.set("diwan_vid", vid); }
    const utm = store.get("diwan_utm", {});
    let source = utm.utm_source || (utm.fbclid ? "facebook" : "");
    if (!source && document.referrer) {
      try { const h = new URL(document.referrer).hostname; if (!h.endsWith("diwanclub.ma")) source = /instagram/.test(h) ? "instagram" : /facebook|fb\./.test(h) ? "facebook" : /google/.test(h) ? "google" : /tiktok/.test(h) ? "tiktok" : h; } catch {}
    }
    signal = (etape) => fetch(`${S.api.url}/rest/v1/rpc/diwan_visite`, { method: "POST", keepalive: true, headers: { apikey: S.api.cle, Authorization: `Bearer ${S.api.cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_visiteur: vid, p_page: etape, p_source: source }) }).catch(() => {});
    signal(page);
  })();

  /* ---------- Commun : en-tête, bandeau, WhatsApp, apparitions ---------- */
  const annonce = $(".annonce-piste");
  if (annonce) {
    const msgs = [
      "Paiement à la livraison",
      S.livraison,
      "Série limitée · quantités limitées",
      ...(enLancement ? [`${L.nom || "Profitez de l'offre"} −${Math.round((1 - L.prixLancement / L.prixNormal) * 100)} % · quantité limitée`] : []),
      S.offres.map((o) => `${o.label} ${mad(o.prix)}`).join(" · "),
      "100 % coton",
    ];
    annonce.innerHTML = [...msgs, ...msgs].map((m) => `<span>${m}</span>`).join("");
  }

  const entete = $(".entete");
  if (entete && entete.classList.contains("sur-video")) {
    const onScroll = () => {
      const solide = scrollY > innerHeight * 0.75;
      entete.classList.toggle("solide", solide);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const waLien = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent("Bonjour DIWAN, j'ai une question sur le Polo Club.")}`;
  $$(".wa, .lien-wa").forEach((a) => (a.href = waLien));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  const observer = () => $$(".revele:not(.vu)").forEach((el) => io.observe(el));

  $$("[data-annee]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ============================================================
     ACCUEIL
     ============================================================ */
  /* ---------- Avis clients (photos réelles) : partagés par la page produit et la page des avis ---------- */
  const carteAvis = (a, mode) => `
    <figure class="avis-carte${mode === "page" ? " revele" : ""}">${a.photo ? `<img class="avis-photo" src="${a.photo}" alt="${a.nom} porte le Polo Club ${a.coloris || ""}" loading="lazy">` : ""}<figcaption>${a.note ? `<div class="etoiles">${"★".repeat(a.note)}</div>` : ""}<p>« ${a.texte} »</p>${a.traduction ? `<p class="avis-traduction">${a.traduction}</p>` : ""}<small>${a.nom}${a.coloris ? " · " + a.coloris : ""}</small><span class="avis-verifie">✓ Client vérifié</span></figcaption></figure>`;
  // Les avis du coloris regardé d'abord, puis les autres (ordre d'origine conservé dans chaque groupe)
  const avisTries = (c) => {
    if (!c) return S.avis;
    const de = (a) => (a.coloris || "").toLowerCase().includes(c.court.toLowerCase());
    return [...S.avis.filter(de), ...S.avis.filter((a) => !de(a))];
  };
  // Défilement des avis vers la gauche, sans fin : tant que la bande est à l'écran elle tourne,
  // une carte toutes les 3,5 s ; elle ne s'arrête que pendant que le client la fait glisser au doigt.
  function defilerAvis(piste) {
    let touche = false, reprise = 0, visible = false;
    const poser = () => { touche = true; };
    const lever = () => { touche = false; reprise = Date.now() + 2000; };
    ["pointerdown", "touchstart"].forEach((ev) => piste.addEventListener(ev, poser, { passive: true }));
    ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((ev) => piste.addEventListener(ev, lever, { passive: true }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 }).observe(piste);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setInterval(() => {
      if (!visible || document.hidden || touche || Date.now() < reprise) return;
      const carte = piste.querySelector(".avis-carte");
      if (!carte) return;
      const pas = carte.getBoundingClientRect().width + (parseFloat(getComputedStyle(piste).columnGap) || 0);
      piste.scrollTo({ left: piste.scrollLeft + pas, behavior: "smooth" });
      // La carte sortie à gauche repasse en fin de bande : la boucle ne revient jamais en arrière
      setTimeout(() => {
        if (touche || piste.scrollLeft < pas - 4) return;
        piste.style.scrollSnapType = "none";
        piste.appendChild(piste.firstElementChild);
        piste.scrollLeft -= pas;
        piste.style.scrollSnapType = "";
      }, 900);
    }, 3500);
  }

  if (page === "accueil") {
    // Avis des clients, en bande qui tourne, juste après le choix du coloris
    if (S.avis.length && $("#avis-accueil")) {
      $("#avis-accueil").hidden = false;
      $("#avis-grille").innerHTML = S.avis.map((a) => carteAvis(a, "bande")).join("");
      $("#avis-tous").querySelector("span").textContent = `Voir les ${S.avis.length} avis et photos de nos clients`;
      defilerAvis($("#avis-grille"));
    }
    // Héros : vidéo si présente, sinon diaporama des photos portées
    const heros = $(".heros");
    const diapo = $(".heros-diapo");
    let timer;
    // Le diaporama ne sert que sans vidéo : sinon une photo s'affichait le temps que la vidéo charge
    function lancerDiapo() {
      S.coloris.forEach((c, i) => {
        const slide = document.createElement("div");
        slide.className = "diapo" + (i === 0 ? " actif" : "");
        const img = new Image();
        img.alt = `${S.marqueComplete} ${c.nom} porté`;
        img.onerror = () => { slide.classList.add("dessin"); slide.innerHTML = poloSVG(c); };
        img.src = c.photos[0];
        slide.appendChild(img);
        diapo.appendChild(slide);
      });
      let idx = 0;
      const slides = $$(".diapo", diapo);
      timer = setInterval(() => {
        slides[idx].classList.remove("actif");
        idx = (idx + 1) % slides.length;
        slides[idx].classList.add("actif");
      }, 5200);
    }

    // Vidéos enchaînées en fondu : chacune démarre quand la précédente se termine
    const sources = S.heroVideos || [];
    if (!sources.length) lancerDiapo();
    else if (S.heroPoster) diapo.style.backgroundImage = `url(${S.heroPoster})`;
    const vids = sources.map((src) => {
      // iPhone : muet et « inline » doivent être posés avant la source, sinon la lecture automatique est refusée
      const v = document.createElement("video");
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("webkit-playsinline", "");
      v.preload = "auto";
      v.loop = sources.length === 1;
      if (S.heroPoster) v.poster = S.heroPoster;
      if (src === sources[0]) { v.autoplay = true; v.setAttribute("autoplay", ""); }
      v.src = src;
      diapo.after(v);
      return v;
    });
    vids.forEach((v, i) => {
      v.addEventListener("ended", () => {
        const suivant = vids[(i + 1) % vids.length];
        suivant.currentTime = 0;
        suivant.play().catch(() => {});
        suivant.classList.add("pret");
        v.classList.remove("pret");
      });
    });
    if (vids[0]) {
      const v0 = vids[0];
      // La vidéo n'apparaît que lorsqu'elle joue vraiment ; si le téléphone la bloque (mode économie d'énergie), l'image d'attente reste
      v0.addEventListener("playing", () => { v0.classList.add("pret"); clearInterval(timer); }, { once: true });
      const lancer = () => v0.play().catch(() => {});
      v0.addEventListener("canplay", lancer, { once: true });
      lancer();
      // Certains navigateurs refusent la lecture tant que la page n'a pas été touchée : on relance au premier geste
      ["touchstart", "scroll", "click"].forEach((ev) => addEventListener(ev, () => { if (v0.paused) lancer(); }, { once: true, passive: true }));
      vids[0].addEventListener("error", () => { vids.forEach((v) => v.remove()); lancerDiapo(); }, { once: true });
    }

    // Collection : les 3 coloris
    const grille = $("#collection");
    S.coloris.forEach((c, i) => {
      const a = document.createElement("a");
      a.className = `carte revele d${i + 1}`;
      a.href = `produit.html?coloris=${c.id}`;
      a.innerHTML = `
        <div class="carte-visuel">
          <span class="carte-tag">Quantités limitées</span>
          <span class="carte-voir">Découvrir</span>
        </div>
        <div class="carte-info">
          <div><h3>${c.nom}</h3><small>${c.phrase}</small></div>
          <span class="carte-prix">${enLancement ? `<s>${mad(L.prixNormal)}</s> ` : ""}${mad(prixBase)}${enLancement ? `<em class="pct">−${Math.round((1 - L.prixLancement / L.prixNormal) * 100)} %</em>` : ""}</span>
        </div>`;
      const v = $(".carte-visuel", a);
      v.appendChild(visuel(c.photos[0], c));
      const porte = c.photos[1];
      if (porte) {
        const survol = new Image();
        survol.className = "survol";
        survol.alt = "";
        survol.loading = "lazy";
        survol.onerror = () => survol.remove();
        survol.src = porte;
        v.appendChild(survol);
      }
      grille.appendChild(a);
    });

    // Autres modèles épuisés : présentés, sans commande ; bouton pour être prévenu du retour
    const autres = $("#autres-modeles");
    if (autres) (S.autresModeles || []).forEach((m) => {
      const bloc = document.createElement("div");
      bloc.className = "autre-modele";
      bloc.innerHTML = `<div class="titre-section revele"><p class="eyebrow">${m.epuise ? "Épuisé" : "Nouveau"}</p><h2>${m.nom}</h2></div><div class="collection"></div>`;
      const g = $(".collection", bloc);
      m.coloris.forEach((c, i) => {
        const a = document.createElement("a");
        a.className = `carte revele d${i + 1}` + (m.epuise ? " epuise" : "");
        a.href = `epuise.html?modele=${m.slug}&coloris=${c.id}`;
        a.innerHTML = `
          <div class="carte-visuel">
            ${m.epuise ? `<span class="voile-epuise"><b>Épuisé</b><small>Bientôt de retour</small></span>` : ""}
            <span class="carte-voir">${m.epuise ? "Être prévenu du retour" : "Découvrir"}</span>
          </div>
          <div class="carte-info">
            <div><h3>${c.nom}</h3><small>${m.epuise ? "Rupture de stock" : ""}</small></div>
            <span class="carte-prix">${mad(m.prix)}</span>
          </div>`;
        const v = $(".carte-visuel", a);
        const img = new Image(); img.alt = `${m.nom} ${c.nom}`; img.loading = "lazy"; img.src = c.face; v.insertBefore(img, v.firstChild);
        if (c.porte) { const s2 = new Image(); s2.className = "survol"; s2.alt = ""; s2.loading = "lazy"; s2.src = c.porte; v.insertBefore(s2, img.nextSibling); }
        g.appendChild(a);
      });
      autres.appendChild(bloc);
    });

    // Bandeau photos portées
    const porte = $("#portes");
    if (porte) S.coloris.forEach((c) => {
      const f = document.createElement("figure");
      f.className = "revele";
      f.appendChild(visuel(c.photos[0], c, `${c.nom} porté`));
      f.insertAdjacentHTML("beforeend", `<figcaption>${c.nom}</figcaption>`);
      porte.appendChild(f);
    });

    observer();
  }

  /* ============================================================
     PAGE MODÈLE ÉPUISÉ : galerie + « prévenez-moi du retour »
     ============================================================ */
  if (page === "epuise") {
    const q = new URLSearchParams(location.search);
    const m = (S.autresModeles || []).find((x) => x.slug === q.get("modele")) || (S.autresModeles || [])[0];
    if (!m) { location.href = "index.html"; return; }
    let c = m.coloris.find((x) => x.id === q.get("coloris")) || m.coloris[0];
    document.title = `${m.nom} · DIWAN POLO CLUB`;
    $$("[data-nom]").forEach((el) => (el.textContent = m.nom));
    $("[data-sous-titre]").textContent = m.sousTitre || "";
    $("[data-prix]").textContent = mad(m.prix);
    const principal = $(".visuel-principal"), vignettes = $(".vignettes");
    function rendre() {
      $("#nom-coloris").textContent = c.nom;
      history.replaceState(null, "", `?modele=${m.slug}&coloris=${c.id}`);
      vignettes.innerHTML = "";
      const vues = [c.face, c.porte, c.dos].filter(Boolean);
      const montrer = (src) => { $$(".visuel-principal > :not(.badge-epuise)").forEach((n) => n.remove()); principal.appendChild(visuel(src, c)); };
      vues.forEach((src, i) => {
        const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Voir la photo ${i + 1}`);
        b.appendChild(visuel(src, c));
        b.onclick = () => { $$("button", vignettes).forEach((x) => x.classList.remove("actif")); b.classList.add("actif"); montrer(src); };
        if (!i) { b.classList.add("actif"); montrer(src); }
        vignettes.appendChild(b);
      });
      const p = $("#coloris"); p.innerHTML = "";
      m.coloris.forEach((x) => {
        const b = document.createElement("button"); b.type = "button"; b.title = x.nom; b.setAttribute("aria-label", x.nom);
        b.style.background = pastille(x); if (x === c) b.classList.add("actif");
        b.onclick = () => { c = x; rendre(); }; p.appendChild(b);
      });
    }
    rendre();

    const f = $("#alerte"), champ = $("#contact"), msg = $("#alerte-msg");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = champ.value.trim();
      const email = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v);
      const tel = /^0[5-7]\d{8}$/.test("0" + v.replace(/\D/g, "").replace(/^(00212|212)/, "").replace(/^0/, ""));
      if (!email && !tel) { msg.textContent = "Indiquez un e-mail valide ou un numéro marocain (ex : 06 12 34 56 78)."; msg.className = "alerte-msg erreur"; champ.focus(); return; }
      const btn = $("button[type=submit]", f); btn.disabled = true;
      try {
        const r = await fetch(`${S.api.url}/rest/v1/rpc/diwan_alerte_retour`, {
          method: "POST", headers: { apikey: S.api.cle, Authorization: `Bearer ${S.api.cle}`, "Content-Type": "application/json" },
          body: JSON.stringify({ p_modele: m.nom, p_coloris: c.nom, p_contact: v }),
        });
        if (!r.ok) throw new Error();
        f.hidden = true;
        msg.textContent = `C'est noté. Nous vous prévenons dès le retour du ${m.nom} ${c.nom}, avant tout le monde.`;
        msg.className = "alerte-msg ok";
        track("Lead", { content_name: `${m.nom} ${c.nom}` });
      } catch {
        msg.textContent = "L'envoi n'a pas abouti. Réessayez, ou écrivez-nous sur WhatsApp."; msg.className = "alerte-msg erreur";
      } finally { btn.disabled = false; }
    });
    observer();
  }

  /* ============================================================
     PAGE AVIS : toutes les photos de nos clients
     ============================================================ */
  if (page === "avis") {
    const q = new URLSearchParams(location.search);
    const c = S.coloris.find((x) => x.id === q.get("coloris"));
    $("#avis-nombre").textContent = S.avis.length;
    $("#avis-page").innerHTML = avisTries(c).map((a) => carteAvis(a, "page")).join("");
    $$("[data-vers-produit]").forEach((a) => { a.href = `produit.html${c ? "?coloris=" + c.id : ""}`; });
    observer();
  }

  /* ============================================================
     PAGE PRODUIT
     ============================================================ */
  if (page === "produit") {
    const P = S.produit;
    const q = new URLSearchParams(location.search);
    // Qui vient d'une pub retrouve ce qu'il a cliqué : la couleur de la pub, et la photo portée en premier
    const utmVu = store.get("diwan_utm", {});
    const viaPub = !!(q.get("utm_content") || q.get("fbclid") || utmVu.utm_content || utmVu.fbclid);
    const coulPub = (S.pubs || {})[q.get("utm_content") || utmVu.utm_content];
    let coloris = S.coloris.find((c) => c.id === q.get("coloris")) || S.coloris.find((c) => c.id === coulPub) || S.coloris[1];
    let offre = S.offres[0]; // 1 polo présélectionné : le client voit d'abord le prix d'un polo
    let lignes = []; // [{coloris, taille}]

    track("ViewContent", { content_name: P.nom, value: P.prix, currency: "MAD" });
    const vus = {};
    addEventListener("scroll", () => {
      const f = (scrollY + innerHeight) / document.documentElement.scrollHeight;
      if (f > 0.5 && !vus.m) { vus.m = 1; signal("descend_50"); }
      if (f > 0.9 && !vus.f) { vus.f = 1; signal("descend_fin"); }
    }, { passive: true });

    // Textes dynamiques
    $$("[data-prix]").forEach((el) => (el.textContent = mad(prixBase)));
    if (enLancement) {
      $$("[data-prix-normal]").forEach((el) => { el.textContent = mad(L.prixNormal); el.hidden = false; });
      $("#lancement").hidden = false;
      $("[data-lancement-pct]").textContent = "−" + Math.round((1 - L.prixLancement / L.prixNormal) * 100) + " %";
      const haut = $("#offre-haut");
      // Premier écran pour quelqu'un qui ne connaît pas la marque : ce que c'est, pourquoi il est mieux, le prix, sans risque
      haut.innerHTML = `<strong class="titre-haut">Le polo manches longues brodé, en coton épais</strong><span class="prix-haut">${L.nom ? L.nom + " : " : ""}<b>${mad(L.prixLancement)}</b> au lieu de <s>${mad(L.prixNormal)}</s> · <b>−${Math.round((1 - L.prixLancement / L.prixNormal) * 100)} %</b></span><small>Vous payez à la livraison · Livraison offerte<br>Repris sous ${S.echangeHeures} h s'il ne vous plaît pas</small>`;
      haut.hidden = false;
    }
    $$("[data-serie]").forEach((el) => (el.textContent = S.serieParColoris));
    $("#details-liste").innerHTML = P.details.map((d) => `<li>${d}</li>`).join("");

    // Preuve sur la première photo : un vrai avis, qui mène à tous les avis
    if (S.preuveHaut && S.avis.length) {
      const pr = $("#preuve-haut");
      pr.innerHTML = `<span>« ${S.preuveHaut.texte} »</span><small>${S.preuveHaut.nom}, client · Voir les ${S.avis.length} avis avec photos ›</small>`;
      pr.hidden = false;
    }

    // Preuve sous le titre : les vrais clients qui ont envoyé leur photo
    const pc = $("#preuve-clients");
    if (pc && S.avis.length) {
      const avecPhoto = S.avis.filter((a) => a.photo);
      pc.innerHTML = `<span class="avatars">${avecPhoto.slice(0, 3).map((a) => `<img src="${a.photo}" alt="" loading="lazy">`).join("")}</span><span>${avecPhoto.length} clients ont envoyé leur photo <u>Voir</u></span>`;
      pc.hidden = false;
    }

    // Galerie
    const principal = $(".visuel-principal");
    const vignettes = $(".vignettes");
    function rendreGalerie() {
      $$(".visuel-principal > :not(.badge-serie):not(.preuve-haut)").forEach((n) => n.remove());
      if (document.body.classList.contains("sobre")) {
        // Page sobre : toutes les photos du coloris, en grille (ordinateur) ou en carrousel (téléphone)
        vignettes.innerHTML = "";
        coloris.photos.forEach((src, i) => {
          const f = document.createElement("figure");
          f.className = "photo";
          f.appendChild(visuel(src, coloris));
          const n = document.createElement("span");
          n.className = "photo-num";
          n.textContent = `${i + 1} / ${coloris.photos.length}`;
          f.appendChild(n);
          principal.appendChild(f);
        });
        principal.scrollLeft = 0;
        return;
      }
      vignettes.innerHTML = "";
      const sources = [];
      const ordre = coloris.photos; // la photo portée en studio passe toujours en premier
      ordre.forEach((src) => sources.push({ src, c: coloris }));
      sources.forEach((s, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `Voir ${s.c.nom}`);
        b.appendChild(visuel(s.src, s.c));
        b.onclick = () => {
          $$("button", vignettes).forEach((x) => x.classList.remove("actif"));
          b.classList.add("actif");
          $$(".visuel-principal > :not(.badge-serie):not(.preuve-haut)").forEach((n) => n.remove());
          principal.appendChild(visuel(s.src, s.c));
        };
        if (i === 0) { b.classList.add("actif"); principal.appendChild(visuel(s.src, s.c)); }
        vignettes.appendChild(b);
      });
    }

    function rendreAvis() {
      const piste = $("#avis-grille");
      if (!piste || !S.avis.length) return;
      piste.innerHTML = avisTries(coloris).map((a) => carteAvis(a, "bande")).join("");
      piste.scrollLeft = 0;
      const lien = $("#avis-tous");
      if (lien) { lien.href = `avis.html?coloris=${coloris.id}`; lien.querySelector("span").textContent = `Voir les ${S.avis.length} avis et photos de nos clients`; }
    }

    // Choix du coloris (galerie)
    const pastilles = $("#coloris");
    function rendreColoris() {
      pastilles.innerHTML = "";
      S.coloris.forEach((c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.title = c.nom;
        b.setAttribute("aria-label", c.nom);
        b.style.background = pastille(c);
        if (c === coloris) b.classList.add("actif");
        b.onclick = () => {
          coloris = c;
          history.replaceState(null, "", `?coloris=${c.id}`);
          rendreColoris();
          rendreGalerie();
          rendreAvis();
          if (lignes[0]) { lignes[0].coloris = c.id; rendreLignes(); }
        };
        pastilles.appendChild(b);
      });
      $("#nom-coloris").textContent = coloris.nom;
      $("#phrase-coloris").textContent = coloris.phrase;
    }

    // Offres
    const blocOffres = $("#offres");
    function rendreOffres() {
      blocOffres.innerHTML = "";
      S.offres.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "offre" + (o === offre ? " actif" : "");
        b.innerHTML = `
          ${o.badge ? `<span class="ruban">${o.badge}</span>` : ""}
          <span class="radio"></span>
          <span><b>${o.label}</b><small>${o.note}</small></span>
          <span class="p">${o.ancien ? `<s>${mad(o.ancien)}</s>` : ""}${mad(o.prix)}</span>`;
        b.onclick = () => { offre = o; rendreOffres(); ajusterLignes(); };
        blocOffres.appendChild(b);
      });
    }

    // Une ligne coloris + taille par polo du pack
    // Une ligne coloris + taille par polo. Quand le nombre de polos change,
    // chaque polo reçoit automatiquement un coloris différent (tailles conservées).
    function ajusterLignes() {
      const ordre = [coloris.id, ...S.coloris.map((c) => c.id).filter((id) => id !== coloris.id)];
      const tailles = lignes.map((l) => l.taille);
      lignes = Array.from({ length: offre.qte }, (_, i) => ({ coloris: ordre[i % ordre.length], taille: tailles[i] ?? tailles[0] ?? "" }));
      lignes.forEach((l) => { if (epuise(l.coloris, l.taille)) l.taille = ""; });
      rendreLignes();
      majTotal();
    }
    // Retirer un polo du pack : l'offre passe automatiquement à la quantité inférieure
    function retirerPolo(i) {
      if (lignes.length <= 1) return;
      lignes.splice(i, 1);
      offre = S.offres.find((o) => o.qte === lignes.length);
      rendreOffres();
      rendreLignes();
      majTotal();
    }
    const blocLignes = $("#lignes");
    // Stock : une taille à 0 n'est plus commandable ; en dessous de 6, on affiche ce qu'il reste
    let stockBas = [];
    const reste = (coloris, taille) => stockBas.find((x) => x.coloris === coloris && x.taille === taille)?.reste;
    const epuise = (coloris, taille) => reste(coloris, taille) === 0;
    if (S.api) fetch(`${S.api.url}/rest/v1/rpc/diwan_stock_public`, { method: "POST", headers: { apikey: S.api.cle, Authorization: `Bearer ${S.api.cle}`, "Content-Type": "application/json" }, body: "{}" })
      .then((r) => (r.ok ? r.json() : []))
      .then((liste) => { stockBas = Array.isArray(liste) ? liste : []; lignes.forEach((l) => { if (epuise(l.coloris, l.taille)) l.taille = ""; }); rendreLignes(); })
      .catch(() => {});

    function rendreLignes() {
      blocLignes.innerHTML = "";
      lignes.forEach((l, i) => {
        const div = document.createElement("div");
        div.className = "ligne-article" + (!l.taille && !$("#err-taille").hidden ? " manque" : "");
        const r = l.taille ? reste(l.coloris, l.taille) : undefined;
        div.innerHTML = `
          <div class="num"><span>${offre.qte > 1 ? "Polo " + (i + 1) : "Votre polo"} · <b>${S.coloris.find((c) => c.id === l.coloris).court}</b>${l.taille ? " · " + l.taille : ""}${r > 0 ? `<em class="reste">Plus que ${r}</em>` : ""}</span>${!l.voirCouleurs ? `<button type="button" class="retirer" data-couleurs>Changer</button>` : ""}${lignes.length > 1 ? `<button type="button" class="retirer" data-retirer aria-label="Retirer le polo ${i + 1}">Retirer</button>` : ""}</div>
          <div class="mini-coloris"${l.voirCouleurs ? "" : " hidden"}>${S.coloris.map((c) => `<button type="button" data-c="${c.id}" title="${c.nom}" aria-label="${c.nom}" class="${l.coloris === c.id ? "actif" : ""}" style="background:${pastille(c)}"></button>`).join("")}</div>
          <div class="mini-tailles">${S.tailles.map((t) => `<button type="button" data-t="${t}" class="${l.taille === t ? "actif" : ""}" ${epuise(l.coloris, t) ? 'disabled title="Épuisé"' : ""}>${t}</button>`).join("")}</div>`;
        $$("[data-c]", div).forEach((b) => (b.onclick = () => { l.coloris = b.dataset.c; if (epuise(l.coloris, l.taille)) l.taille = ""; rendreLignes(); }));
        const vc = $("[data-couleurs]", div);
        if (vc) vc.onclick = () => { l.voirCouleurs = true; rendreLignes(); };
        const r2 = $("[data-retirer]", div);
        if (r2) r2.onclick = () => retirerPolo(i);
        $$("[data-t]", div).forEach((b) => (b.onclick = () => { l.taille = b.dataset.t; if (i === 0) lignes.forEach((x) => !x.taille && !epuise(x.coloris, b.dataset.t) && (x.taille = b.dataset.t)); rendreLignes(); if (lignes.every((x) => x.taille)) $("#err-taille").hidden = true; }));
        blocLignes.appendChild(div);
      });
    }

    // Remise du Club DIWAN : connue dès que le client a tapé son numéro (calculée aussi côté serveur)
    let remiseClub = 0;
    function total() { return Math.round((offre.prix + fraisDuJour(offre.qte)) * (1 - remiseClub / 100)); }
    function majTotal() {
      $("#total").textContent = mad(total());
      const livraison = fraisDuJour(offre.qte) ? `dont ${S.fraisLivraison} MAD de livraison` : "Livraison offerte";
      $("#total-detail").textContent = remiseClub ? `Membre du Club : −${remiseClub} % appliqués · ${livraison}` : livraison;
      $$("[data-cta-prix]").forEach((el) => (el.textContent = mad(total())));
      $$("[data-cta-verbe]").forEach((el) => (el.textContent = "Commander maintenant"));
      $$("[data-prix-barre]").forEach((el) => (el.textContent = offre.ancien ? mad(offre.ancien) : ""));
      $("#barre-offre").textContent = offre.label;
    }

    // Villes

    // Formulaire & leads
    const form = $("#commande");
    const leadId = "D" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
    // Au moins deux lettres (latines ou arabes) : refuse les guillemets ou les chiffres seuls
    const aDesLettres = (v, min) => v.trim().length >= min && (v.match(/\p{L}/gu) || []).length >= 2;
    // Numéro ramené à 10 chiffres « 06… » : accepte +212 06…, 00212…, 212…, les espaces, et les chiffres arabes (٠٦… ou ۰۶…).
    // Un client refusé sur ce champ le 09/12/2026 après 25 minutes sur le formulaire.
    const chiffresLatins = (t) => String(t).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    const telNorm = (t) => "0" + chiffresLatins(t).replace(/\D/g, "").replace(/^00212|^212/, "").replace(/^0+/, "");
    const telOk = (t) => /^0[5-7]\d{8}$/.test(telNorm(t));
    // Message adapté : vide, chiffres manquants, en trop, ou mauvais début
    function messageTel(t) {
      if (!chiffresLatins(t).replace(/\D/g, "")) return "Indiquez votre numéro de téléphone.";
      const local = telNorm(t);
      if (!/^0[5-7]/.test(local)) return "Le numéro doit commencer par 05, 06 ou 07.";
      if (local.length < 10) { const n = 10 - local.length; return `Numéro incomplet : il manque ${n} chiffre${n > 1 ? "s" : ""} (10 chiffres, ex : 06 12 34 56 78).`; }
      if (local.length > 10) return "Numéro trop long : il doit faire 10 chiffres (ex : 06 12 34 56 78).";
      return "Numéro invalide (ex : 06 12 34 56 78).";
    }
    // Les erreurs disparaissent dès que le client corrige
    ["nom", "telephone", "ville", "adresse"].forEach((n) => form[n].addEventListener("input", () => {
      const c = form[n].closest(".champ");
      if (!c.classList.contains("erreur")) return;
      const ok = n === "telephone" ? telOk(form[n].value) : n === "nom" ? aDesLettres(form[n].value, 3) : n === "adresse" ? aDesLettres(form[n].value, 5) : aDesLettres(form[n].value, 2);
      if (n === "telephone" && !ok) $(".msg", c).textContent = messageTel(form[n].value);
      c.classList.toggle("erreur", !ok);
    }));

    // Client déjà livré : sa remise de fidélité s'affiche et s'applique toute seule
    let telVerifie = "";
    async function verifierRemise() {
      const t = telNorm(form.telephone.value);
      if (!S.api || !telOk(form.telephone.value) || t === telVerifie) return;
      telVerifie = t;
      try {
        const r = await fetch(`${S.api.url}/rest/v1/rpc/diwan_remise`, {
          method: "POST",
          headers: { apikey: S.api.cle, Authorization: `Bearer ${S.api.cle}`, "Content-Type": "application/json" },
          body: JSON.stringify({ p_telephone: t }),
        });
        const pct = r.ok ? Number(await r.json()) || 0 : 0;
        if (pct !== remiseClub) { remiseClub = pct; majTotal(); }
        $("#remise-club").hidden = !pct;
        if (pct) $("#remise-club").textContent = `Bon retour au club ! Votre remise de −${pct} % est appliquée automatiquement.`;
      } catch { /* sans réseau, le prix normal reste affiché ; l'équipe applique la remise à l'appel */ }
    }
    form.telephone.addEventListener("input", verifierRemise);
    form.telephone.addEventListener("blur", verifierRemise);

    function donnees(statut) {
      return {
        id: leadId,
        date: new Date().toLocaleString("fr-FR"),
        statut,
        nom: form.nom.value.trim(),
        telephone: telNorm(form.telephone.value),
        ville: form.ville.value.trim(),
        adresse: form.adresse.value.trim(),
        offre: offre.label,
        quantite: offre.qte,
        articles: lignes.map((l) => `${S.coloris.find((c) => c.id === l.coloris).court} / ${l.taille || "taille à confirmer à l'appel"}`).join(" + "),
        liste: lignes.map((l) => ({ coloris: l.coloris, taille: l.taille })),
        total: total(),
        club: form.club.checked ? "oui" : "non",
        source: Object.entries(store.get("diwan_utm", {})).map(([k, v]) => `${k}=${v}`).join("&"),
        page: location.href,
      };
    }
    // Envoie la commande à la base. Renvoie true si elle est bien enregistrée.
    async function envoyer(d) {
      if (!S.api) { console.info("[DIWAN] Commande (mode test) :", d); return true; }
      try {
        const r = await fetch(`${S.api.url}/rest/v1/rpc/diwan_commander`, {
          method: "POST",
          headers: { apikey: S.api.cle, Authorization: `Bearer ${S.api.cle}`, "Content-Type": "application/json" },
          body: JSON.stringify({ p: { id: d.id, statut: d.statut, nom: d.nom, telephone: d.telephone, ville: d.ville, adresse: d.adresse, offre: d.offre, quantite: d.quantite, articles: d.liste, club: d.club === "oui", source: d.source } }),
        });
        if (!r.ok) return false;
        // La commande validée revient avec son code de suivi, montré sur la page de remerciement
        const j = await r.json().catch(() => null);
        if (j?.suivi) d.suivi = j.suivi;
        return true;
      } catch { return false; }
    }

    // Lead partiel : dès qu'un numéro valide est saisi (relance des commandes abandonnées)
    let partielEnvoye = false, commence = false;
    form.addEventListener("input", () => signal("form_debut"), { once: true });
    // Commander par WhatsApp : message prêt avec le choix du client
    const lienWa = $("#commande-whatsapp");
    if (lienWa) lienWa.addEventListener("click", () => {
      const art = lignes.map((l) => `polo ${S.coloris.find((c) => c.id === l.coloris).court.toLowerCase()}${l.taille ? " taille " + l.taille : ""}`).join(", ");
      lienWa.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`Bonjour DIWAN, je souhaite commander : ${offre.label} (${art}), ${mad(total())}.`)}`;
      signal("commande_whatsapp");
      track("Contact", { content_name: "commande_whatsapp" });
    });
    form.telephone.addEventListener("blur", () => {
      if (!partielEnvoye && telOk(form.telephone.value)) { partielEnvoye = true; envoyer(donnees("partiel")); }
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let ok = true;
      const erreur = (name, cond) => { const c = form[name].closest(".champ"); c.classList.toggle("erreur", !cond); if (!cond) ok = false; };
      erreur("nom", aDesLettres(form.nom.value, 3));
      erreur("telephone", telOk(form.telephone.value));
      if (!telOk(form.telephone.value)) $(".msg", form.telephone.closest(".champ")).textContent = messageTel(form.telephone.value);
      erreur("ville", aDesLettres(form.ville.value, 2));
      // Adresse et taille facultatives : l'équipe les confirme à l'appel (un client refusé deux fois dessus le 03/12/2026)
      form.adresse.closest(".champ").classList.remove("erreur");
      const taillesOk = true;
      const manquants = lignes.map((l, i) => (l.taille ? null : i + 1)).filter(Boolean);
      $("#err-taille").textContent = lignes.length > 1
        ? `Choisissez la taille du polo ${manquants.join(" et du polo ")}.`
        : "Choisissez votre taille.";
      $("#err-taille").hidden = taillesOk;
      $$(".ligne-article").forEach((el) => el.classList.toggle("manque", false));
      if (!taillesOk) ok = false;
      if (!ok) {
        ["nom", "telephone", "ville", "adresse"].forEach((n) => { if (form[n].closest(".champ").classList.contains("erreur")) signal("form_err_" + n); });
        if (!taillesOk) signal("form_err_taille");
        const premier = !taillesOk ? $(".ligne-article.manque") || $("#lignes") : $(".champ.erreur");
        premier && premier.scrollIntoView({ behavior: "smooth", block: "center" });
        if (premier && premier.querySelector("input, select")) premier.querySelector("input, select").focus();
        return;
      }
      const btn = $("#btn-commander");
      btn.disabled = true;
      $(".btn-txt", btn).textContent = "Envoi en cours…";
      const d = donnees("nouvelle");
      if (!(await envoyer(d))) {
        // La commande n'est pas partie : on propose WhatsApp plutôt que de la perdre
        btn.disabled = false;
        $(".btn-txt", btn).textContent = "Réessayer · " + mad(total());
        const msg = `Bonjour DIWAN, je souhaite commander : ${d.articles}, ${mad(d.total)}. ${d.nom}, ${d.ville}, ${d.adresse}. Tél : ${d.telephone}`;
        signal("envoi_echec");
        const e = $("#err-envoi");
        e.hidden = false;
        $("a", e).href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
        return;
      }
      track("Purchase", { value: d.total, currency: "MAD", num_items: d.quantite, content_ids: d.liste.map((l) => l.coloris), content_type: "product" });
      try { sessionStorage.setItem("diwan_derniere", JSON.stringify(d)); } catch {}
      location.href = "merci.html";
    });

    // Guide des tailles
    const g = S.guideTailles;
    $("#tableau-tailles").innerHTML = `<thead><tr>${g.colonnes.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${g.lignes.map((l) => `<tr>${l.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody>`;
    const dlg = $("#dlg-tailles");
    $$("[data-guide]").forEach((b) => (b.onclick = () => dlg.showModal()));
    $(".fermer", dlg).onclick = () => dlg.close();
    dlg.addEventListener("click", (e) => e.target === dlg && dlg.close());

    // Avis réels uniquement, en bande qui défile : ceux du coloris choisi d'abord
    if (S.avis.length) {
      $("#avis").hidden = false;
      defilerAvis($("#avis-grille"));
      rendreAvis();
    }

    // Boutons « Commander » → remontent au formulaire
    // La commande se passe dans une fenêtre : offre et tailles déjà choisies, il reste les coordonnées
    const dlgC = $("#dlg-commande");
    $$("[data-vers-commande]").forEach((b) => (b.onclick = (e) => {
      e.preventDefault();
      dlgC.showModal();
      dlgC.scrollTop = 0;
      signal("ouvre_commande");
      track("InitiateCheckout", { value: total(), currency: "MAD" });
    }));
    $(".fermer", dlgC).onclick = () => dlgC.close();
    dlgC.addEventListener("click", (e) => e.target === dlgC && dlgC.close());

    // Barre d'achat : toujours en bas de l'écran, sur téléphone comme sur ordinateur
    $(".barre-collante").classList.add("visible");

    rendreColoris();
    rendreGalerie();
    rendreOffres();
    ajusterLignes();
    observer();
  }

  /* ============================================================
     MERCI
     ============================================================ */
  if (page === "merci") {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem("diwan_derniere")); } catch {}
    if (d) {
      $("#prenom").textContent = d.nom.split(" ")[0];
      $("#recap").innerHTML = [
        ["Commande", d.id], ["Articles", d.articles], ["Livraison", d.adresse ? `${d.ville} · ${d.adresse}` : `${d.ville} · adresse à confirmer à l'appel`], ["Téléphone", d.telephone], ["À payer à la livraison", mad(d.total)],
        ...(d.suivi ? [["Code de suivi", `<a href="suivi.html?code=${encodeURIComponent(d.suivi)}" style="text-decoration:underline">${d.suivi}</a>`]] : []),
      ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("");
      if (d.club === "oui") $("#club-merci").hidden = false;
      // Message détaillé : chaque polo, total, adresse (sans lien)
      const polos = (d.liste || []).map((l) => `• ${S.produit.nom}, ${S.coloris.find((c) => c.id === l.coloris)?.court || l.coloris}, ${l.taille ? "taille " + l.taille : "taille à confirmer"}`);
      const msg = [
        `Bonjour DIWAN, je confirme ma commande n° ${d.id} :`, "",
        ...(polos.length ? polos : [`• ${d.articles}`]), "",
        `Total : ${mad(d.total)}, payé à la livraison`,
        `Nom : ${d.nom}`, `Téléphone : ${d.telephone}`, `Adresse : ${[d.adresse, d.ville].filter(Boolean).join(", ")}`,
        ...(d.suivi ? [`Code de suivi : ${d.suivi}`] : []),
        ...(d.club === "oui" ? ["Membre du Club DIWAN"] : []),
      ].join("\n");
      $("#wa-confirmer").href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
      $("#wa-confirmer").addEventListener("click", () => signal("wa_merci"), { once: true });
    } else {
      $("#recap").remove();
      $("#prenom-v").remove();
    }
  }
})();
