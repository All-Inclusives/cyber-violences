/* Diaporama : rendu des écrans, navigation clavier, plein écran, sommaire. */
(function () {
  "use strict";

  var scene = document.getElementById("scene");
  if (!scene) return;

  var ICONE = {
    droite:
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lien:
      '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.5 9.5a3.2 3.2 0 004.5 0l2-2a3.2 3.2 0 00-4.5-4.5l-1 1M9.5 6.5a3.2 3.2 0 00-4.5 0l-2 2a3.2 3.2 0 004.5 4.5l1-1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    externe:
      '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3h7v7M13 3L6.5 9.5M11 10v3H3V5h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  /* --------------------------------------------------------------- briques */

  function liensDe(carte) {
    if (!carte.liens || !carte.liens.length) return "";
    return (
      '<div class="carte-slide__liens">' +
      carte.liens
        .map(function (l) {
          return (
            '<a class="lien-pilule" href="' +
            l.url +
            '" target="_blank" rel="noopener">' +
            ICONE.lien +
            l.label +
            ICONE.externe +
            "</a>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function pyramide(p) {
    var etages = p.niveaux
      .map(function (n, i) {
        var largeur = 48 + i * 16;
        var fonds = ["#14143c", "#24246e", "#3d3d96", "#e2e2f8"];
        var clair = i === p.niveaux.length - 1 ? " pyramide__etage--clair" : "";
        return (
          '<div class="pyramide__etage' +
          clair +
          '" style="--w:' +
          largeur +
          "%;--bg:" +
          fonds[i] +
          '">' +
          "<small>" +
          n.niveau +
          "</small>" +
          "<strong>" +
          n.titre +
          "</strong>" +
          (n.detail ? "<span>" + n.detail + "</span>" : "") +
          "</div>"
        );
      })
      .join("");
    return (
      '<div class="couv-pyramide">' +
      '<p class="couv-pyramide__titre">' +
      p.titre +
      "</p>" +
      '<div class="pyramide">' +
      etages +
      "</div>" +
      "</div>"
    );
  }

  var SVG_COFFRE =
    '<svg class="coffre" viewBox="0 0 220 220" role="img" aria-label="Coffre-fort numérique">' +
    '<rect x="30" y="26" width="160" height="168" rx="18" fill="#1b1b47"/>' +
    '<rect x="44" y="40" width="132" height="140" rx="12" fill="#000091"/>' +
    '<rect x="44" y="40" width="132" height="140" rx="12" fill="url(#faisceau)" opacity=".35"/>' +
    '<circle cx="120" cy="110" r="33" fill="#14143c" stroke="#f9c846" stroke-width="4"/>' +
    '<circle cx="120" cy="110" r="15" fill="#f9c846"/>' +
    '<g stroke="#f9c846" stroke-width="4" stroke-linecap="round">' +
    '<path d="M120 77v10M120 133v10M87 110h10M143 110h10"/>' +
    "</g>" +
    '<circle cx="120" cy="165" r="7" fill="#f9c846"/>' +
    '<rect x="30" y="26" width="160" height="168" rx="18" fill="none" stroke="#0d0d2e" stroke-width="3"/>' +
    '<g transform="translate(150 44)">' +
    '<path d="M0 0l16 6v12c0 9-7 15-16 18C-9 33-16 27-16 18V6z" fill="#f9c846"/>' +
    '<path d="M-7 17l5 5 9-10" stroke="#14143c" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</g>" +
    '<defs><linearGradient id="faisceau" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#6f6fd0"/>' +
    "</linearGradient></defs>" +
    "</svg>";

  var TOUCHES = ["C", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+"];

  function calculatrice(depuis) {
    var touches = TOUCHES.map(function (t) {
      return '<span class="calc__touche">' + t + "</span>";
    }).join("");
    return (
      '<div class="calc">' +
      '<div class="calc__ecran">' +
      depuis +
      "</div>" +
      '<div class="calc__grille">' +
      touches +
      '<span class="calc__touche calc__touche--zero">0</span>' +
      '<span class="calc__touche">.</span>' +
      '<span class="calc__touche calc__touche--egal">=</span>' +
      "</div>" +
      "</div>"
    );
  }

  function telephone(contenu, classe) {
    return (
      '<div class="tel ' +
      (classe || "") +
      '">' +
      '<span class="tel__encoche"></span>' +
      '<div class="tel__ecran">' +
      contenu +
      "</div>" +
      "</div>"
    );
  }

  function panneauCache() {
    return (
      '<div class="cache-panneau">' +
      '<div class="cache-panneau__barre"><span>Instagram</span><span class="cache-panneau__fermer">×</span></div>' +
      '<div class="cache-panneau__stories">' +
      '<span class="story"></span><span class="story story--vu"></span><span class="story story--vu"></span>' +
      "</div>" +
      '<div class="cache-panneau__fil">' +
      '<span class="mini-bulle">tu es là ?</span>' +
      '<span class="mini-bulle mini-bulle--moi">oui, 5 min</span>' +
      '<span class="mini-bulle">ne dis rien à mes parents</span>' +
      "</div>" +
      "</div>"
    );
  }

  function apercuCapture(a) {
    var messages = a.messages
      .map(function (m) {
        return (
          '<div class="bulle-message bulle-message--' +
          (m.type || "neutre") +
          '">' +
          m.texte +
          "</div>"
        );
      })
      .join("");
    return (
      '<div class="apercu-capture">' +
      '<div class="tel tel--capture">' +
      '<span class="tel__encoche"></span>' +
      '<div class="tel__ecran">' +
      '<div class="tel__statut"><span>' +
      a.heure +
      "</span><span>" +
      a.date +
      "</span></div>" +
      '<div class="tel__entete"><span class="tel__avatar">K</span>' +
      "<span class=\"tel__identite\"><strong>" +
      a.contact +
      "</strong><small>vu à l’instant</small></span></div>" +
      '<div class="tel__fil">' +
      messages +
      "</div>" +
      "</div>" +
      "</div>" +
      '<span class="repere" style="--y:9%;--cote:gauche">1</span>' +
      '<span class="repere" style="--y:22%;--cote:gauche">2</span>' +
      '<span class="repere" style="--y:63%;--cote:gauche">3</span>' +
      "</div>"
    );
  }

  function glossaire(g) {
    if (!g || !g.length) return "";
    return (
      '<div class="bilan-glossaire"><span class="bilan-glossaire__titre">Mots techniques</span>' +
      g
        .map(function (t) {
          return "<span><b>" + t.terme + "</b> " + t.def + "</span>";
        })
        .join("") +
      "</div>"
    );
  }

  /* -------------------------------------------------------------- gabarits */

  var GABARITS = {
    cover: function (s) {
      var texte =
        '<div class="couv-texte">' +
        '<p class="slide__eyebrow">' +
        s.eyebrow +
        "</p>" +
        '<h1 class="slide__h1">' +
        s.titre +
        "</h1>" +
        '<p class="slide__sous">' +
        s.sousTitre +
        "</p>" +
        "</div>";
      if (!s.pyramide) {
        return (
          texte +
          (s.mentions
            ? '<div class="slide__mentions">' +
              s.mentions.map(function (m) { return "<span>" + m + "</span>"; }).join("") +
              "</div>"
            : "")
        );
      }
      return '<div class="slide__cover-grille">' + texte + pyramide(s.pyramide) + "</div>";
    },

    cards3: function (s) {
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<div class="slide__cartes slide__cartes--3">' +
        s.cards
          .map(function (c) {
            return (
              '<article class="carte-slide' + (c.centre ? " carte-slide--centre" : "") + '">' +
              '<span class="carte-slide__tag">' + c.tag + "</span>" +
              "<h3>" + c.titre + "</h3>" +
              "<p>" + c.texte + "</p>" +
              (c.liens ? liensDe(c) : "") +
              "</article>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    cards2: function (s) {
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<div class="slide__cartes slide__cartes--2" style="flex:1;align-content:center;">' +
        s.cards
          .map(function (c) {
            return (
              '<article class="carte-slide">' +
              '<span class="carte-slide__tag">' + c.tag + "</span>" +
              "<h3>" + c.titre + "</h3>" +
              (c.surtitre ? '<span class="carte-slide__surtitre">' + c.surtitre + "</span>" : "") +
              "<p>" + c.texte + "</p>" +
              (c.liens ? liensDe(c) : "") +
              "</article>"
            );
          })
          .join("") +
        "</div>" +
        (s.punchline ? '<p class="slide__punchline">' + s.punchline + "</p>" : "")
      );
    },

    statement: function (s) {
      var corps =
        '<div class="statement-texte">' +
        '<p class="slide__accroche">' + s.accroche + "</p>" +
        '<div class="slide__etiquettes">' +
        s.etiquettes.map(function (e) { return "<span>" + e + "</span>"; }).join("") +
        "</div>" +
        '<p class="slide__texte">' + s.texte + "</p>" +
        "</div>";
      var droit = s.illustration === "coffre" ? '<div class="statement-illu">' + SVG_COFFRE + "</div>" : "";
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<div class="slide__statement' + (droit ? " slide__statement--2" : "") + '">' +
        corps +
        droit +
        "</div>"
      );
    },

    compare: function (s) {
      var gauche = "";
      var droite = "";
      if (s.telephones) {
        gauche = telephone(calculatrice("0"), "tel--calc");
        droite = telephone(calculatrice("• • • •") + panneauCache(), "tel--calc tel--cache");
      }
      return (
        '<h2 class="slide__titre slide__titre--centre">' + s.titre + "</h2>" +
        '<div class="slide__compare">' +
        '<div class="compare-col">' + gauche +
        '<span class="compare-col__surtitre">' + s.gauche.surtitre + "</span>" +
        "<h3>" + s.gauche.titre + "</h3>" +
        "<p>" + s.gauche.texte + "</p></div>" +
        '<div class="compare-fleche">' + ICONE.droite.replace('width="16" height="16"', 'width="100%" height="100%"') + "</div>" +
        '<div class="compare-col compare-col--cache">' + droite +
        '<span class="compare-col__surtitre">' + s.droite.surtitre + "</span>" +
        "<h3>" + s.droite.titre + "</h3>" +
        "<p>" + s.droite.texte + "</p></div>" +
        "</div>" +
        '<p class="slide__legende">' + s.legende + "</p>"
      );
    },

    split: function (s) {
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<div class="slide__split">' +
        "<div><h3>" + s.gauche.titre + "</h3><ul>" +
        s.gauche.liste.map(function (li) { return "<li>" + li + "</li>"; }).join("") +
        "</ul></div>" +
        '<div class="bloc-defense"><h3>' + s.droite.titre + "</h3><p>" + s.droite.texte + "</p></div>" +
        "</div>" +
        '<p class="slide__punchline">' + s.punchline + "</p>"
      );
    },

    steps: function (s) {
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<p class="slide__alerte">' + s.alerte + "</p>" +
        '<div class="etapes">' +
        s.etapes
          .map(function (e) {
            return (
              '<article class="etape"><span class="etape__num">' + e.n + "</span>" +
              "<h3>" + e.titre + "</h3><p>" + e.texte + "</p></article>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    capture: function (s) {
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<div class="slide__capture">' +
        '<div class="capture-points">' +
        s.points
          .map(function (p) {
            return (
              '<div class="capture-point"><span class="capture-point__num">' + p.n + "</span>" +
              "<div><h3>" + p.titre + "</h3><p>" + p.texte + "</p></div></div>"
            );
          })
          .join("") +
        (s.astuce ? '<p class="astuce">' + s.astuce + "</p>" : "") +
        "</div>" +
        apercuCapture(s.apercu) +
        "</div>"
      );
    },

    levels: function (s) {
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<div class="niveaux">' +
        s.niveaux
          .map(function (n, i) {
            return (
              '<article class="niveau niveau--' + (i + 1) + '">' +
              '<span class="niveau__badge">' + (i + 1) + "</span>" +
              '<div><span class="niveau__sur">' + n.niveau + "</span>" +
              "<h3>" + n.titre + "</h3><p>" + n.texte + "</p></div></article>"
            );
          })
          .join("") +
        "</div>" +
        (s.astuce
          ? '<div class="astuce-bloc"><strong>' + s.astuce.titre + "</strong><p>" + s.astuce.texte + "</p></div>"
          : "")
      );
    },

    toolbox: function (s) {
      return (
        '<h2 class="slide__titre">' + s.titre + "</h2>" +
        '<div class="slide__outils">' +
        s.outils
          .map(function (o) {
            var interieur =
              '<span class="outil__label">' + o.label + "</span>" +
              '<span class="outil__valeur' + (o.valeur.length > 16 ? " outil__valeur--long" : "") + '">' + o.valeur + "</span>" +
              '<span class="outil__detail">' + o.detail + "</span>" +
              (o.lien ? '<span class="outil__action">' + (o.lienLabel || "Ouvrir") + " " + ICONE.droite + "</span>" : "");
            return o.lien
              ? '<a class="outil outil--lien" href="' + o.lien + '" target="_blank" rel="noopener">' + interieur + "</a>"
              : '<article class="outil">' + interieur + "</article>";
          })
          .join("") +
        "</div>" +
        '<p class="slide__punchline">' + s.punchline + "</p>"
      );
    },

    bilan: function (s) {
      return (
        '<div class="bilan-panneau">' +
        '<span class="bilan-panneau__tag">' + s.eyebrow + "</span>" +
        "<h2>" + s.titre + "</h2>" +
        '<p class="bilan-panneau__intro">' + s.intro + "</p>" +
        '<span class="bilan-panneau__chiffre">' + s.chiffre + "</span>" +
        '<span class="bilan-panneau__label">' + s.chiffreLabel + "</span>" +
        "</div>" +
        '<div class="bilan-droite"><div class="bilan-liste">' +
        s.items
          .map(function (it) {
            return (
              '<article class="bilan-item">' +
              '<span class="bilan-item__num">' + it.n + "</span>" +
              "<div><h3>" + it.titre + "</h3><p>" + it.texte + "</p></div>" +
              '<span class="bilan-item__tag">' + it.tag + "</span>" +
              "</article>"
            );
          })
          .join("") +
        "</div>" + glossaire(s.glossaire) + "</div>"
      );
    },

    final: function (s) {
      return (
        "<div><h2>" + s.titre + "</h2><h3>" + s.sousTitre + "</h3><p>" + s.texte + "</p></div>" +
        '<div class="qr"><img src="' + s.qr +
        '" alt="QR code vers le site : all-inclusives.github.io/cyber-violences" width="984" height="984">' +
        '<span class="qr__url">all-inclusives.github.io/cyber-violences</span></div>'
      );
    },
  };

  var CLASSE = {
    cover: "slide--cover",
    statement: "slide--statement",
    steps: "slide--steps",
    bilan: "slide--bilan",
    final: "slide--final",
  };

  var donnees = null;
  var index = 0;
  var diapos = [];

  var elCompteur = document.getElementById("cur");
  var elChapitre = document.getElementById("chap");
  var elJauge = document.getElementById("jauge");
  var btnPrev = document.getElementById("btn-prev");
  var btnNext = document.getElementById("btn-next");
  var btnVue = document.getElementById("btn-vue");
  var btnPlein = document.getElementById("btn-plein");
  var vue = document.getElementById("vue");
  var vueGrille = document.getElementById("vue-grille");

  function chapitreDe(slide) {
    var meta = donnees.meta.chapitres.filter(function (c) {
      return c.id === slide.chapitre;
    })[0];
    return meta ? meta.titre : "";
  }

  function rendre() {
    scene.innerHTML = donnees.slides
      .map(function (s) {
        var gabarit = GABARITS[s.type] || GABARITS.cards2;
        return (
          '<section class="slide ' + (CLASSE[s.type] || "") +
          '" id="ecran-' + s.n + '" aria-label="Écran ' + s.n + '" aria-hidden="true">' +
          gabarit(s) + "</section>"
        );
      })
      .join("");
    diapos = Array.prototype.slice.call(scene.querySelectorAll(".slide"));

    vueGrille.innerHTML = donnees.slides
      .map(function (s) {
        var titre = s.titre || (s.cards && s.cards[0] && s.cards[0].titre) || s.eyebrow || "Écran " + s.n;
        return (
          '<button class="vue-item" type="button" data-ecran="' + s.n + '">' +
          '<span class="vue-item__num">' + s.n + "</span>" +
          '<span class="vue-item__mini"><strong>' + titre + "</strong></span></button>"
        );
      })
      .join("");
  }

  function afficher(n, silencieux) {
    if (!diapos.length) return;
    n = Math.max(1, Math.min(diapos.length, n));
    index = n - 1;

    diapos.forEach(function (d, i) {
      var actif = i === index;
      d.classList.toggle("est-actif", actif);
      d.setAttribute("aria-hidden", actif ? "false" : "true");
    });

    var slide = donnees.slides[index];
    if (elCompteur) elCompteur.textContent = slide.n;
    if (elChapitre) elChapitre.textContent = chapitreDe(slide);
    if (elJauge) elJauge.style.width = ((index + 1) / diapos.length) * 100 + "%";
    if (btnPrev) btnPrev.disabled = index === 0;
    if (btnNext) btnNext.disabled = index === diapos.length - 1;

    if (!silencieux) {
      var cible = "#/" + slide.n;
      if (window.location.hash !== cible) history.replaceState(null, "", cible);
    }
    document.title = slide.n + " / " + diapos.length + " — Diaporama";
  }

  function depuisHash() {
    var m = window.location.hash.match(/#\/(\d+)/);
    return m ? parseInt(m[1], 10) : 1;
  }

  function ouvrirVue() {
    if (!vue) return;
    vue.classList.add("est-ouvert");
    var premier = vueGrille.querySelector(".vue-item");
    if (premier) premier.focus();
  }

  function fermerVue() {
    if (vue) vue.classList.remove("est-ouvert");
  }

  function basculerPleinEcran() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
        document.body.classList.add("mode-presentation");
      }
    } else {
      document.exitFullscreen();
      document.body.classList.remove("mode-presentation");
    }
  }

  document.addEventListener("fullscreenchange", function () {
    document.body.classList.toggle("mode-presentation", !!document.fullscreenElement);
  });

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (vue && vue.classList.contains("est-ouvert")) {
      if (k === "Escape" || k === "o" || k === "O") {
        fermerVue();
        e.preventDefault();
      }
      return;
    }
    if (k === "ArrowRight" || k === "PageDown" || k === " ") {
      afficher(index + 2);
      e.preventDefault();
    } else if (k === "ArrowLeft" || k === "PageUp") {
      afficher(index);
      e.preventDefault();
    } else if (k === "Home") {
      afficher(1);
      e.preventDefault();
    } else if (k === "End") {
      afficher(diapos.length);
      e.preventDefault();
    } else if (k === "f" || k === "F") {
      basculerPleinEcran();
      e.preventDefault();
    } else if (k === "o" || k === "O") {
      ouvrirVue();
      e.preventDefault();
    }
  });

  if (btnPrev) btnPrev.addEventListener("click", function () { afficher(index); });
  if (btnNext) btnNext.addEventListener("click", function () { afficher(index + 2); });
  if (btnPlein) btnPlein.addEventListener("click", basculerPleinEcran);
  if (btnVue) btnVue.addEventListener("click", ouvrirVue);

  if (vue) {
    vue.addEventListener("click", function (e) {
      var item = e.target.closest("[data-ecran]");
      if (item) {
        afficher(parseInt(item.getAttribute("data-ecran"), 10));
        fermerVue();
        return;
      }
      if (e.target === vue) fermerVue();
    });
  }

  var departX = null;
  scene.addEventListener("touchstart", function (e) {
    departX = e.changedTouches[0].clientX;
  }, { passive: true });
  scene.addEventListener("touchend", function (e) {
    if (departX === null) return;
    var dx = e.changedTouches[0].clientX - departX;
    if (Math.abs(dx) > 55) afficher(index + (dx < 0 ? 2 : 0));
    departX = null;
  }, { passive: true });

  window.addEventListener("hashchange", function () {
    var n = depuisHash();
    if (n - 1 !== index) afficher(n, true);
  });

  fetch("data/slides.json")
    .then(function (r) { return r.json(); })
    .then(function (json) {
      donnees = json;
      rendre();
      afficher(depuisHash(), true);
      if (/[?&]vue=sommaire/.test(window.location.search)) ouvrirVue();
    })
    .catch(function () {
      scene.innerHTML =
        '<p style="padding:40px;font-size:1rem;">Le diaporama n’a pas pu être chargé. ' +
        "Ouvrez cette page depuis un serveur web (GitHub Pages) et non par double-clic.</p>";
    });
})();
