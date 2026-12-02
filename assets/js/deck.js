/* Diaporama : rendu des écrans, navigation clavier, plein écran, sommaire. */
(function () {
  "use strict";

  var scene = document.getElementById("scene");
  if (!scene) return;

  var ICONE = {
    fleche:
      '<svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gauche:
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H4M7.5 4l-4 4 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    droite:
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    grille:
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/><rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/><rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/><rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/></svg>',
    plein:
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 2H2v4M10 2h4v4M14 10v4h-4M2 10v4h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  var GABARITS = {
    cover: function (s) {
      return (
        '<p class="slide__eyebrow">' +
        s.eyebrow +
        "</p>" +
        '<h1 class="slide__h1">' +
        s.titre +
        "</h1>" +
        '<p class="slide__sous">' +
        s.sousTitre +
        "</p>" +
        '<div class="slide__mentions">' +
        (s.mentions || []).map(function (m) {
          return "<span>" + m + "</span>";
        }).join("") +
        "</div>"
      );
    },

    cards3: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<div class="slide__cartes slide__cartes--3">' +
        s.cards
          .map(function (c) {
            return (
              '<article class="carte-slide' +
              (c.centre ? " carte-slide--centre" : "") +
              '">' +
              '<span class="carte-slide__tag">' +
              c.tag +
              "</span>" +
              "<h3>" +
              c.titre +
              "</h3>" +
              "<p>" +
              c.texte +
              "</p>" +
              "</article>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    cards2: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<div class="slide__cartes slide__cartes--2" style="flex:1;align-content:center;">' +
        s.cards
          .map(function (c) {
            return (
              '<article class="carte-slide">' +
              '<span class="carte-slide__tag">' +
              c.tag +
              "</span>" +
              "<h3>" +
              c.titre +
              "</h3>" +
              (c.surtitre
                ? '<span class="carte-slide__surtitre">' + c.surtitre + "</span>"
                : "") +
              "<p>" +
              c.texte +
              "</p>" +
              "</article>"
            );
          })
          .join("") +
        "</div>" +
        (s.punchline
          ? '<p class="slide__punchline">' + s.punchline + "</p>"
          : "")
      );
    },

    statement: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<p class="slide__accroche">' +
        s.accroche +
        "</p>" +
        '<div class="slide__etiquettes">' +
        s.etiquettes
          .map(function (e) {
            return "<span>" + e + "</span>";
          })
          .join("") +
        "</div>" +
        '<p class="slide__texte">' +
        s.texte +
        "</p>"
      );
    },

    compare: function (s) {
      return (
        '<h2 class="slide__titre slide__titre--centre">' +
        s.titre +
        "</h2>" +
        '<div class="slide__compare">' +
        '<div class="compare-col">' +
        '<span class="compare-col__surtitre">' +
        s.gauche.surtitre +
        "</span>" +
        "<h3>" +
        s.gauche.titre +
        "</h3>" +
        "<p>" +
        s.gauche.texte +
        "</p>" +
        "</div>" +
        '<div class="compare-fleche">' +
        ICONE.droite.replace('width="16" height="16"', 'width="100%" height="100%"') +
        "</div>" +
        '<div class="compare-col compare-col--cache">' +
        '<span class="compare-col__surtitre">' +
        s.droite.surtitre +
        "</span>" +
        "<h3>" +
        s.droite.titre +
        "</h3>" +
        "<p>" +
        s.droite.texte +
        "</p>" +
        "</div>" +
        "</div>" +
        '<p class="slide__legende">' +
        s.legende +
        "</p>"
      );
    },

    split: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<div class="slide__split">' +
        "<div>" +
        "<h3>" +
        s.gauche.titre +
        "</h3>" +
        "<ul>" +
        s.gauche.liste
          .map(function (li) {
            return "<li>" + li + "</li>";
          })
          .join("") +
        "</ul>" +
        "</div>" +
        '<div class="bloc-defense">' +
        "<h3>" +
        s.droite.titre +
        "</h3>" +
        "<p>" +
        s.droite.texte +
        "</p>" +
        "</div>" +
        "</div>" +
        '<p class="slide__punchline">' +
        s.punchline +
        "</p>"
      );
    },

    steps: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<p class="slide__alerte">' +
        s.alerte +
        "</p>" +
        '<div class="etapes">' +
        s.etapes
          .map(function (e) {
            return (
              '<article class="etape">' +
              '<span class="etape__num">' +
              e.n +
              "</span>" +
              "<h3>" +
              e.titre +
              "</h3>" +
              "<p>" +
              e.texte +
              "</p>" +
              "</article>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    capture: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<div class="slide__capture">' +
        '<div class="capture-points">' +
        s.points
          .map(function (p) {
            return (
              '<div class="capture-point">' +
              '<span class="capture-point__num">' +
              p.n +
              "</span>" +
              "<div><h3>" +
              p.titre +
              "</h3><p>" +
              p.texte +
              "</p></div>" +
              "</div>"
            );
          })
          .join("") +
        "</div>" +
        '<div class="apercu-tel">' +
        '<div class="apercu-tel__barre">' +
        s.apercu.titre +
        "</div>" +
        s.apercu.messages
          .map(function (m, i) {
            return '<div class="bulle' + (i === 1 ? " bulle--moi" : "") + '">' + m + "</div>";
          })
          .join("") +
        '<p class="astuce">' +
        s.astuce +
        "</p>" +
        "</div>" +
        "</div>"
      );
    },

    levels: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<div class="niveaux">' +
        s.niveaux
          .map(function (n, i) {
            return (
              '<article class="niveau niveau--' +
              (i + 1) +
              '">' +
              '<span class="niveau__badge">' +
              (i + 1) +
              "</span>" +
              '<div><span class="niveau__sur">' +
              n.niveau +
              "</span>" +
              "<h3>" +
              n.titre +
              "</h3>" +
              "<p>" +
              n.texte +
              "</p></div>" +
              "</article>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    toolbox: function (s) {
      return (
        '<h2 class="slide__titre">' +
        s.titre +
        "</h2>" +
        '<div class="slide__outils">' +
        s.outils
          .map(function (o) {
            return (
              '<article class="outil">' +
              '<span class="outil__label">' +
              o.label +
              "</span>" +
              '<span class="outil__valeur' +
              (o.valeur.length > 16 ? " outil__valeur--long" : "") +
              '">' +
              o.valeur +
              "</span>" +
              '<span class="outil__detail">' +
              o.detail +
              "</span>" +
              "</article>"
            );
          })
          .join("") +
        "</div>" +
        '<p class="slide__punchline">' +
        s.punchline +
        "</p>"
      );
    },

    bilan: function (s) {
      return (
        '<div class="bilan-panneau">' +
        '<span class="bilan-panneau__tag">' +
        s.eyebrow +
        "</span>" +
        "<h2>" +
        s.titre +
        "</h2>" +
        '<p class="bilan-panneau__intro">' +
        s.intro +
        "</p>" +
        '<span class="bilan-panneau__chiffre">' +
        s.chiffre +
        "</span>" +
        '<span class="bilan-panneau__label">' +
        s.chiffreLabel +
        "</span>" +
        "</div>" +
        '<div class="bilan-liste">' +
        s.items
          .map(function (it) {
            return (
              '<article class="bilan-item">' +
              '<span class="bilan-item__num">' +
              it.n +
              "</span>" +
              "<div><h3>" +
              it.titre +
              "</h3><p>" +
              it.texte +
              "</p></div>" +
              '<span class="bilan-item__tag">' +
              it.tag +
              "</span>" +
              "</article>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    final: function (s) {
      return (
        "<div>" +
        "<h2>" +
        s.titre +
        "</h2>" +
        "<h3>" +
        s.sousTitre +
        "</h3>" +
        "<p>" +
        s.texte +
        "</p>" +
        "</div>" +
        '<div class="qr"><img src="' +
        s.qr +
        '" alt="QR code vers le site : all-inclusives.github.io/cyber-violences" width="984" height="984">' +
        '<span class="qr__url">all-inclusives.github.io/cyber-violences</span>' +
        "</div>"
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
          '<section class="slide ' +
          (CLASSE[s.type] || "") +
          '" id="ecran-' +
          s.n +
          '" aria-label="Écran ' +
          s.n +
          '" aria-hidden="true">' +
          gabarit(s) +
          "</section>"
        );
      })
      .join("");
    diapos = Array.prototype.slice.call(scene.querySelectorAll(".slide"));

    // Sommaire
    vueGrille.innerHTML = donnees.slides
      .map(function (s) {
        var titre =
          s.titre ||
          (s.cards && s.cards[0] && s.cards[0].titre) ||
          s.eyebrow ||
          "Écran " + s.n;
        return (
          '<button class="vue-item" type="button" data-ecran="' +
          s.n +
          '">' +
          '<span class="vue-item__num">' +
          s.n +
          "</span>" +
          '<span class="vue-item__mini"><strong>' +
          titre +
          "</strong></span>" +
          "</button>"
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
      if (window.location.hash !== cible) {
        history.replaceState(null, "", cible);
      }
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

  // Balayage tactile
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
        'Ouvrez cette page depuis un serveur web (GitHub Pages) et non par double-clic.</p>';
    });
})();
