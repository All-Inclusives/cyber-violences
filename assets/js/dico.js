/* Dictionnaire : nuage de mots, recherche insensible aux accents, filtres. */
(function () {
  "use strict";

  var nuage = document.getElementById("nuage");
  var liste = document.getElementById("liste-dico");
  if (!nuage || !liste) return;

  var champ = document.getElementById("recherche");
  var effacer = document.getElementById("effacer");
  var filtres = Array.prototype.slice.call(document.querySelectorAll(".filtre"));
  var compteur = document.getElementById("nb-resultats");
  var enteteResultats = document.getElementById("titre-resultats");
  var vide = document.getElementById("vide");
  var bulle = document.getElementById("infobulle");

  var donnees = [];
  var categorie = "tout";
  var requete = "";
  var VEDETTE = null; // mot mis en avant au centre du nuage, tiré au hasard à chaque visite

  function choisirVedette() {
    var dernier = null;
    try {
      dernier = window.sessionStorage.getItem("dico-vedette");
    } catch (e) {
      /* navigation privée : on tire au hasard sans mémoire */
    }
    var candidats = donnees.filter(function (e) {
      return e.id !== dernier;
    });
    if (!candidats.length) candidats = donnees;
    VEDETTE = candidats[Math.floor(Math.random() * candidats.length)].id;
    try {
      window.sessionStorage.setItem("dico-vedette", VEDETTE);
    } catch (e) {
      /* sans stockage, pas grave */
    }
  }

  // Termes mis en avant dans le nuage (poids visuel).
  var IMPORTANTS = {
    grooming: 1,
    sextorsion: 1,
    "revenge-porn": 1,
    deepfake: 1,
    vpn: 1,
    cloaking: 1,
    phishing: 1,
    fisha: 1,
    snapchat: 1,
    tiktok: 1,
    instagram: 1,
    "parental-control": 1,
    "cyberharcelement": 1,
    doxing: 1,
  };

  var COULEUR_FOND = {
    harcelement: "#f6dfe0",
    pratique: "#dfe1f8",
    plateforme: "#e9e1f6",
  };

  function normaliser(texte) {
    return (texte || "")
      .toString()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function echapper(texte) {
    return (texte || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ------------------------------------------------------------------ nuage */
  var toile = document.createElement("canvas").getContext("2d");
  var dernieres = [];

  function mesurer(mot, taille, famille) {
    toile.font = "700 " + taille + "px " + famille;
    return toile.measureText(mot).width;
  }

  function chevauche(a, b) {
    return !(
      a.x + a.w < b.x ||
      b.x + b.w < a.x ||
      a.y + a.h < b.y ||
      b.y + b.h < a.y
    );
  }

  function placerNuage() {
    if (!donnees.length) return;
    var largeur = nuage.clientWidth;
    var hauteur = nuage.clientHeight;
    if (!largeur || !hauteur) return;

    nuage.innerHTML = "";
    var anciens = document.querySelectorAll(".nuage__reste");
    for (var z = 0; z < anciens.length; z++) anciens[z].remove();
    dernieres = [];

    var plusLong = Math.max.apply(
      null,
      donnees.map(function (d) { return d.mot.length; })
    );
    var mini = Math.max(14, Math.min(largeur / 80, 16));
    var maxi = Math.max(28, Math.min(largeur / 20, hauteur / 11));

    var mots = donnees.slice().sort(function (a, b) {
      if (a.id === VEDETTE) return -1;
      if (b.id === VEDETTE) return 1;
      var pa = (IMPORTANTS[a.id] ? 1.3 : 1) / Math.max(a.mot.length, 4);
      var pb = (IMPORTANTS[b.id] ? 1.3 : 1) / Math.max(b.mot.length, 4);
      return pb - pa;
    });

    var rects = [];
    var nonPlaces = [];

    mots.forEach(function (entree) {
      var ratio = 1 - (entree.mot.length - 3) / Math.max(plusLong - 3, 1);
      var base = mini + (maxi - mini) * Math.pow(Math.max(ratio, 0), 0.8);
      if (IMPORTANTS[entree.id]) base *= 1.12;
      if (entree.id === VEDETTE) base *= 1.45;

      var el = document.createElement("a");
      el.className =
        "nuage__mot" + (entree.id === VEDETTE ? " nuage__mot--vedette" : "");
      el.href = "fiche.html?t=" + encodeURIComponent(entree.id);
      el.textContent = entree.mot;
      el.setAttribute("data-cat", entree.categorie);
      el.setAttribute("data-id", entree.id);

      var place = null;
      var taille = base;

      for (var essai = 0; essai < 8 && !place && taille >= 14; essai++) {
        el.style.fontSize = taille.toFixed(1) + "px";
        nuage.appendChild(el);
        var w = el.offsetWidth;
        var h = el.offsetHeight;
        el.remove();

        var marge = 4;
        var bord = Math.max(12, Math.round(largeur * 0.022));
        // Spirale d'Archimède aplatie pour occuper un cadre large.
        for (var i = 0; i < 2600; i++) {
          var t = i * 0.115;
          var rayon = 1.15 * t;
          var cx = largeur / 2 + Math.cos(t) * rayon * (largeur / hauteur) * 0.62;
          var cy = hauteur / 2 + Math.sin(t) * rayon * 0.62;

          var r = {
            x: cx - w / 2 - marge,
            y: cy - h / 2 - marge,
            w: w + marge * 2,
            h: h + marge * 2,
          };

          if (r.x < bord || r.y < bord || r.x + r.w > largeur - bord || r.y + r.h > hauteur - bord) {
            continue;
          }
          var collision = false;
          for (var j = 0; j < rects.length; j++) {
            if (chevauche(r, rects[j])) {
              collision = true;
              break;
            }
          }
          if (!collision) {
            place = { x: r.x, y: r.y, w: w, h: h, taille: taille };
            rects.push(r);
            break;
          }
        }
        if (!place) {
          // Balayage en grille : garantit qu'aucun espace libre n'est ignoré.
          for (var gy = bord; gy <= hauteur - h - bord && !place; gy += 12) {
            for (var gx = bord; gx <= largeur - w - bord; gx += 12) {
              var gr = { x: gx, y: gy, w: w + marge * 2, h: h + marge * 2 };
              var occupe = false;
              for (var j2 = 0; j2 < rects.length; j2++) {
                if (chevauche(gr, rects[j2])) {
                  occupe = true;
                  break;
                }
              }
              if (!occupe) {
                place = { x: gx, y: gy, w: w, h: h, taille: taille };
                rects.push(gr);
                break;
              }
            }
          }
        }
        if (!place) taille *= 0.82;
      }

      if (!place) {
        nonPlaces.push(entree);
        return;
      }

      el.style.fontSize = place.taille.toFixed(1) + "px";
      el.style.left = place.x + "px";
      el.style.top = place.y + "px";

      el.addEventListener("mouseenter", function () {
        if (!bulle) return;
        var texte = entree.trad || "";
        bulle.textContent = texte ? entree.mot + " — " + texte : entree.mot;
        bulle.classList.add("est-visible");
      });
      el.addEventListener("mousemove", function (e) {
        if (!bulle) return;
        bulle.style.left = e.clientX + "px";
        bulle.style.top = e.clientY + "px";
      });
      el.addEventListener("mouseleave", function () {
        if (bulle) bulle.classList.remove("est-visible");
      });
      el.addEventListener("focus", function () {
        if (!bulle) return;
        bulle.textContent = entree.mot + (entree.trad ? " — " + entree.trad : "");
        bulle.classList.add("est-visible");
        var boite = el.getBoundingClientRect();
        bulle.style.left = boite.left + boite.width / 2 + "px";
        bulle.style.top = boite.top + "px";
      });
      el.addEventListener("blur", function () {
        if (bulle) bulle.classList.remove("est-visible");
      });

      nuage.appendChild(el);
      dernieres.push(el);
    });

    // Filet de sécurité : aucun mot du dictionnaire ne doit disparaître du nuage.
    if (nonPlaces.length) {
      nuage.classList.add("nuage--complet");
      var reste = document.createElement("div");
      reste.className = "nuage__reste";
      reste.innerHTML =
        "<span>Également&nbsp;:</span> " +
        nonPlaces
          .map(function (e) {
            return (
              '<a class="nuage__mot-simple" data-cat="' +
              e.categorie +
              '" data-id="' +
              e.id +
              '" href="fiche.html?t=' +
              encodeURIComponent(e.id) +
              '">' +
              e.mot +
              "</a>"
            );
          })
          .join(" ");
      nuage.parentNode.insertBefore(reste, nuage.nextSibling);
      dernieres = dernieres.concat(
        Array.prototype.slice.call(reste.querySelectorAll(".nuage__mot-simple"))
      );
    }
  }

  /* --------------------------------------------------------------- résultats */
  function correspond(entree, tokens) {
    for (var i = 0; i < tokens.length; i++) {
      if (entree.recherche.indexOf(tokens[i]) === -1) return false;
    }
    return true;
  }

  function rendreListe() {
    var tokens = normaliser(requete).split(/\s+/).filter(Boolean);
    var resultats = donnees.filter(function (e) {
      if (categorie !== "tout" && e.categorie !== categorie) return false;
      return correspond(e, tokens);
    });

    liste.innerHTML = resultats
      .map(function (e) {
        var extrait = e.definition || e.atouts || "";
        return (
          '<a class="entree" data-cat="' +
          e.categorie +
          '" href="fiche.html?t=' +
          encodeURIComponent(e.id) +
          '">' +
          '<span class="entree__cat">' +
          echapper(libelleCategorie(e.categorie)) +
          "</span>" +
          "<h3>" +
          echapper(e.mot) +
          "</h3>" +
          (e.trad ? '<span class="entree__trad">' + echapper(e.trad) + "</span>" : "") +
          '<span class="entree__def">' +
          echapper(extrait) +
          "</span>" +
          '<span class="entree__fleche">Lire la fiche ' +
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "</span>" +
          "</a>"
        );
      })
      .join("");

    if (compteur) {
      compteur.textContent =
        resultats.length +
        (resultats.length > 1 ? " fiches" : " fiche") +
        (categorie === "tout" && !tokens.length ? " au total" : " correspondent");
    }
    if (enteteResultats) {
      enteteResultats.textContent = tokens.length
        ? "Résultats pour « " + requete + " »"
        : categorie === "tout"
        ? "Tous les mots"
        : libelleCategorie(categorie);
    }
    if (vide) {
      vide.hidden = resultats.length > 0;
      liste.hidden = resultats.length === 0;
    }

    // Mise en évidence dans le nuage
    var filtrageActif = categorie !== "tout" || tokens.length > 0;
    nuage.classList.toggle("est-filtre", filtrageActif);
    dernieres.forEach(function (el) {
      var id = el.getAttribute("data-id");
      var entree = donnees.filter(function (d) { return d.id === id; })[0];
      var ok = false;
      if (entree) {
        ok =
          (categorie === "tout" || entree.categorie === categorie) &&
          correspond(entree, tokens);
      }
      el.classList.toggle("est-actif", ok);
    });
  }

  function libelleCategorie(cat) {
    return (
      {
        harcelement: "Cyberharcèlement",
        pratique: "Pratiques numériques",
        plateforme: "Usages & plateformes",
      }[cat] || cat
    );
  }

  /* ---------------------------------------------------------------- contrôle */
  function maj() {
    rendreListe();
    if (effacer) effacer.classList.toggle("est-visible", !!requete);
    if (champ) {
      var url = new URL(window.location.href);
      if (requete) url.searchParams.set("q", requete);
      else url.searchParams.delete("q");
      history.replaceState(null, "", url);
    }
  }

  if (champ) {
    champ.addEventListener("input", function () {
      requete = champ.value;
      maj();
    });
  }
  if (effacer) {
    effacer.addEventListener("click", function () {
      requete = "";
      if (champ) {
        champ.value = "";
        champ.focus();
      }
      maj();
    });
  }

  filtres.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
      categorie = bouton.getAttribute("data-cat");
      filtres.forEach(function (b) {
        b.setAttribute("aria-pressed", b === bouton ? "true" : "false");
      });
      maj();
    });
  });

  var minuteur;
  window.addEventListener("resize", function () {
    clearTimeout(minuteur);
    minuteur = setTimeout(placerNuage, 180);
  });

  /* ------------------------------------------------------------------ init */
  fetch("data/dictionnaire.json")
    .then(function (r) { return r.json(); })
    .then(function (json) {
      donnees = json.entrees;

      // Compteurs des filtres, calculés depuis les données
      var totaux = { tout: donnees.length };
      donnees.forEach(function (e) {
        totaux[e.categorie] = (totaux[e.categorie] || 0) + 1;
      });
      Array.prototype.forEach.call(
        document.querySelectorAll("[data-compte]"),
        function (el) {
          var cle = el.getAttribute("data-compte");
          if (totaux[cle] != null) el.textContent = totaux[cle];
        }
      );

      choisirVedette();

      var params = new URLSearchParams(window.location.search);
      var q = params.get("q");
      if (q && champ) {
        requete = q;
        champ.value = q;
      }
      var cat = params.get("cat");
      if (cat) {
        categorie = cat;
        filtres.forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-cat") === cat ? "true" : "false");
        });
      }
      rendreListe();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(placerNuage);
      } else {
        placerNuage();
      }
      setTimeout(placerNuage, 400);
      if (effacer) effacer.classList.toggle("est-visible", !!requete);
    })
    .catch(function () {
      liste.innerHTML =
        '<p style="padding:24px;">Le dictionnaire n’a pas pu être chargé.</p>';
    });
})();



