/* Dictionnaire des emojis détournés : rendu, recherche, filtres. */
(function () {
  "use strict";

  var grille = document.getElementById("emoji-grille");
  if (!grille) return;

  var champ = document.getElementById("recherche-emoji");
  var effacer = document.getElementById("effacer-emoji");
  var compteur = document.getElementById("nb-emojis");
  var titre = document.getElementById("titre-emojis");
  var vide = document.getElementById("emoji-vide");
  var zoneThemes = document.getElementById("filtres-theme");
  var zoneRegions = document.getElementById("filtres-region");

  var donnees = [];
  var meta = {};
  var theme = "tout";
  var region = "tout";
  var requete = "";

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

  function carte(e) {
    var usages = e.usages
      .map(function (u) {
        return (
          '<li class="emoji__usage">' +
          "<p>" +
          echapper(u.sens) +
          "</p>" +
          '<span class="emoji__region" data-region="' +
          u.regionCle +
          '">' +
          echapper(u.region) +
          "</span>" +
          "</li>"
        );
      })
      .join("");

    var portee =
      e.portee === "global"
        ? '<span class="emoji__portee emoji__portee--global" title="Usage répandu dans plusieurs aires culturelles">Usage global</span>'
        : '<span class="emoji__portee" title="Usage limité à une aire culturelle ou linguistique">Usage régional</span>';

    return (
      '<article class="emoji" data-id="' +
      e.id +
      '">' +
      '<header class="emoji__tete">' +
      '<span class="emoji__glyphe" aria-hidden="true">' +
      e.glyphe +
      "</span>" +
      '<div class="emoji__titres">' +
      "<h3>" +
      echapper(e.nom) +
      "</h3>" +
      '<span class="emoji__initial">' +
      echapper(e.initial) +
      "</span>" +
      "</div>" +
      portee +
      "</header>" +
      '<ul class="emoji__usages">' +
      usages +
      "</ul>" +
      "</article>"
    );
  }

  function correspond(e, tokens) {
    var cible = e.recherche + " " + e.glyphe;
    for (var i = 0; i < tokens.length; i++) {
      if (cible.indexOf(tokens[i]) === -1) return false;
    }
    return true;
  }

  function filtrer() {
    var tokens = normaliser(requete).split(/\s+/).filter(Boolean);
    var resultats = donnees.filter(function (e) {
      if (theme !== "tout" && e.themes.indexOf(theme) === -1) return false;
      if (
        region !== "tout" &&
        !e.usages.some(function (u) {
          return u.regionCle === region;
        })
      ) {
        return false;
      }
      return correspond(e, tokens);
    });

    grille.innerHTML = resultats.map(carte).join("");
    grille.hidden = resultats.length === 0;
    if (vide) vide.hidden = resultats.length > 0;

    if (compteur) {
      compteur.textContent =
        resultats.length + (resultats.length > 1 ? " symboles" : " symbole");
    }
    if (titre) {
      if (tokens.length) titre.textContent = "Résultats pour « " + requete + " »";
      else if (theme !== "tout") titre.textContent = meta.themes[theme];
      else if (region !== "tout") titre.textContent = meta.regions[region];
      else titre.textContent = "Tous les emojis";
    }
    if (effacer) effacer.classList.toggle("est-visible", !!requete);
  }

  function pastilleFiltre(valeur, libelle, actif, nombre) {
    return (
      '<button class="filtre" type="button" data-valeur="' +
      valeur +
      '" aria-pressed="' +
      (actif ? "true" : "false") +
      '">' +
      echapper(libelle) +
      (nombre != null ? ' <span class="filtre__n">' + nombre + "</span>" : "") +
      "</button>"
    );
  }

  function construireFiltres() {
    var comptesThemes = {};
    var comptesRegions = {};
    donnees.forEach(function (e) {
      e.themes.forEach(function (t) {
        comptesThemes[t] = (comptesThemes[t] || 0) + 1;
      });
      var vues = {};
      e.usages.forEach(function (u) {
        if (vues[u.regionCle]) return;
        vues[u.regionCle] = true;
        comptesRegions[u.regionCle] = (comptesRegions[u.regionCle] || 0) + 1;
      });
    });

    var htmlThemes = pastilleFiltre("tout", "Tout", true, donnees.length);
    Object.keys(meta.themes).forEach(function (cle) {
      htmlThemes += pastilleFiltre(cle, meta.themes[cle], false, comptesThemes[cle]);
    });
    zoneThemes.innerHTML = htmlThemes;

    var htmlRegions = pastilleFiltre("tout", "Toutes", true, null);
    Object.keys(meta.regions).forEach(function (cle) {
      htmlRegions += pastilleFiltre(cle, meta.regions[cle], false, comptesRegions[cle]);
    });
    zoneRegions.innerHTML = htmlRegions;
  }

  function urlFiltres() {
    var url = new URL(window.location.href);
    if (theme !== "tout") url.searchParams.set("theme", theme);
    else url.searchParams.delete("theme");
    if (region !== "tout") url.searchParams.set("region", region);
    else url.searchParams.delete("region");
    history.replaceState(null, "", url);
  }

  function etatPastilles(zone, valeur) {
    Array.prototype.forEach.call(zone.querySelectorAll(".filtre"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-valeur") === valeur ? "true" : "false");
    });
  }

  function brancher(zone, setter) {
    zone.addEventListener("click", function (ev) {
      var bouton = ev.target.closest(".filtre");
      if (!bouton) return;
      setter(bouton.getAttribute("data-valeur"));
      etatPastilles(zone, bouton.getAttribute("data-valeur"));
      filtrer();
      urlFiltres();
    });
  }

  if (champ) {
    champ.addEventListener("input", function () {
      requete = champ.value;
      filtrer();
    });
  }
  if (effacer) {
    effacer.addEventListener("click", function () {
      requete = "";
      if (champ) {
        champ.value = "";
        champ.focus();
      }
      filtrer();
    });
  }

  /* ----------------------------------------------------------- nuage d'emojis */

  var nuage = document.getElementById("emoji-nuage");
  var boutonBrasser = document.getElementById("brasser");

  function chevauche(a, b) {
    return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
  }

  function melanger(liste) {
    var copie = liste.slice();
    for (var i = copie.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tampon = copie[i];
      copie[i] = copie[j];
      copie[j] = tampon;
    }
    return copie;
  }

  function placerNuage() {
    if (!nuage || !donnees.length) return;
    var largeur = nuage.clientWidth;
    var hauteur = nuage.clientHeight;
    if (!largeur || !hauteur) return;

    nuage.innerHTML = "";
    var rects = [];

    // Les symboles qui ont le plus de sens sont placés en premier, donc au centre.
    var ordre = melanger(donnees).sort(function (a, b) {
      return b.usages.length - a.usages.length;
    });

    ordre.forEach(function (e) {
      var base =
        32 + 9 * (Math.min(e.usages.length, 3) - 1) + (e.portee === "global" ? 9 : 0);
      var place = null;
      var taille = base;
      var w = 0;
      var h = 0;

      for (var essai = 0; essai < 6 && !place; essai++) {
        w = taille * 1.15;
        h = taille * 1.15;
        for (var k = 0; k < 2400; k++) {
          var t = k * 0.11;
          var rayon = 1.05 * t;
          var cx = largeur / 2 + Math.cos(t) * rayon * (largeur / hauteur) * 0.62;
          var cy = hauteur / 2 + Math.sin(t) * rayon * 0.62;
          var r = { x: cx - w / 2 - 2, y: cy - h / 2 - 2, w: w + 4, h: h + 4 };
          if (r.x < 6 || r.y < 6 || r.x + r.w > largeur - 6 || r.y + r.h > hauteur - 6) {
            continue;
          }
          var collision = false;
          for (var m = 0; m < rects.length; m++) {
            if (chevauche(r, rects[m])) {
              collision = true;
              break;
            }
          }
          if (!collision) {
            place = { x: r.x, y: r.y };
            rects.push(r);
            break;
          }
        }
        if (!place) {
          taille *= 0.86;
        }
      }

      if (!place) return;

      var bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "emoji-nuage__mot";
      bouton.style.left = place.x + "px";
      bouton.style.top = place.y + "px";
      bouton.style.fontSize = taille.toFixed(1) + "px";
      bouton.textContent = e.glyphe;
      bouton.setAttribute("aria-label", e.nom + " — voir sa fiche");
      bouton.setAttribute("data-id", e.id);
      nuage.appendChild(bouton);
    });
  }

  function allerCarte(id) {
    var carte = grille.querySelector('.emoji[data-id="' + id + '"]');
    if (!carte) {
      theme = "tout";
      region = "tout";
      requete = "";
      if (champ) champ.value = "";
      etatPastilles(zoneThemes, "tout");
      etatPastilles(zoneRegions, "tout");
      filtrer();
      carte = grille.querySelector('.emoji[data-id="' + id + '"]');
    }
    if (!carte) return;
    carte.scrollIntoView({ behavior: "smooth", block: "center" });
    carte.classList.add("est-flash");
    setTimeout(function () {
      carte.classList.remove("est-flash");
    }, 2000);
  }

  if (nuage) {
    nuage.addEventListener("click", function (ev) {
      var bouton = ev.target.closest(".emoji-nuage__mot");
      if (bouton) allerCarte(bouton.getAttribute("data-id"));
    });
  }

  if (boutonBrasser) {
    boutonBrasser.addEventListener("click", placerNuage);
  }

  var minuteurNuage;
  window.addEventListener("resize", function () {
    clearTimeout(minuteurNuage);
    minuteurNuage = setTimeout(placerNuage, 180);
  });

  fetch("data/emojis.json")
    .then(function (r) {
      return r.json();
    })
    .then(function (json) {
      donnees = json.emojis;
      meta = json.meta;
      construireFiltres();
      brancher(zoneThemes, function (v) {
        theme = v;
      });
      brancher(zoneRegions, function (v) {
        region = v;
      });

      // Liens profonds : algospeak.html?theme=religion ou ?region=asie
      var params = new URLSearchParams(window.location.search);
      var t = params.get("theme");
      var r = params.get("region");
      if (t && meta.themes[t]) {
        theme = t;
        etatPastilles(zoneThemes, t);
      }
      if (r && meta.regions[r]) {
        region = r;
        etatPastilles(zoneRegions, r);
      }

      filtrer();
      placerNuage();
      setTimeout(placerNuage, 350);
    })
    .catch(function () {
      grille.innerHTML =
        '<p style="padding:24px;">Le dictionnaire n’a pas pu être chargé.</p>';
    });
})();
