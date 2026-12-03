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
    })
    .catch(function () {
      grille.innerHTML =
        '<p style="padding:24px;">Le dictionnaire n’a pas pu être chargé.</p>';
    });
})();
