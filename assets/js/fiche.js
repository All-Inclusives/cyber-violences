/* Fiche du dictionnaire : rendu depuis l'identifiant présent dans l'URL. */
(function () {
  "use strict";

  var corps = document.getElementById("fiche-corps");
  if (!corps) return;

  var COULEUR = {
    harcelement: "#b3141c",
    pratique: "#000091",
    plateforme: "#63419b",
  };
  var LIBELLE = {
    harcelement: "Cyberharcèlement",
    pratique: "Pratiques numériques",
    plateforme: "Usages & plateformes",
  };

  function echapper(texte) {
    return (texte || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function bloc(titre, texte, classe) {
    if (!texte) return "";
    return (
      '<div class="bloc-fiche' +
      (classe ? " " + classe : "") +
      '"><h2>' +
      titre +
      "</h2><p>" +
      echapper(texte) +
      "</p></div>"
    );
  }

  function encart(titre, texte, variante) {
    if (!texte) return "";
    return (
      '<div class="encart encart--' +
      variante +
      '"><h3>' +
      titre +
      "</h3><p>" +
      echapper(texte) +
      "</p></div>"
    );
  }

  fetch("data/dictionnaire.json")
    .then(function (r) { return r.json(); })
    .then(function (json) {
      var entrees = json.entrees;
      var params = new URLSearchParams(window.location.search);
      var id = params.get("t");
      var i = -1;

      for (var k = 0; k < entrees.length; k++) {
        if (entrees[k].id === id) { i = k; break; }
      }

      if (i < 0) {
        corps.innerHTML =
          '<div class="vide" style="grid-column:1/-1;">' +
          "<strong>Cette fiche n’existe pas</strong>" +
          'Le mot recherché est introuvable. <a href="dictionnaire.html">Revenir au dictionnaire</a>.' +
          "</div>";
        return;
      }

      var e = entrees[i];
      var couleur = COULEUR[e.categorie] || "#000091";
      document.documentElement.style.setProperty("--c", couleur);

      // --- en-tête
      var heros = document.getElementById("fiche-heros");
      var badge =
        '<span class="pastille" style="background:' +
        couleur +
        '14;color:' +
        couleur +
        ";border-color:" +
        couleur +
        '2a;">' +
        LIBELLE[e.categorie] +
        "</span>";

      heros.innerHTML =
        '<div class="enveloppe">' +
        '<nav class="fil" aria-label="Fil d’Ariane">' +
        '<a href="index.html">Accueil</a><span aria-hidden="true">/</span>' +
        '<a href="dictionnaire.html">Dictionnaire</a><span aria-hidden="true">/</span>' +
        "<span>" + echapper(e.mot) + "</span>" +
        "</nav>" +
        '<p class="surtitre" style="color:' + couleur + ';">Mot-clé</p>' +
        "<h1>" + echapper(e.terme) + "</h1>" +
        (e.trad ? '<p class="fiche-heros__trad">' + echapper(e.trad) + "</p>" : "") +
        '<div class="fiche-meta">' + badge +
        (e.termeSource && e.termeSource !== e.terme
          ? '<span style="font-size:.82rem;color:#66666e;">' + echapper(e.termeSource) + "</span>"
          : "") +
        "</div>" +
        '<div class="actions-fiche no-print">' +
        '<button class="btn btn--fantome btn--petit" type="button" id="imprimer">Imprimer cette fiche</button>' +
        '<button class="btn btn--fantome btn--petit" type="button" id="partager">Copier le lien</button>' +
        '<a class="btn btn--fantome btn--petit" href="dictionnaire.html">Retour au dictionnaire</a>' +
        "</div>" +
        "</div>";

      document.title = e.terme + " — Dictionnaire du cyberharcèlement";

      // --- corps
      var principal = "";

      if (e.categorie === "plateforme") {
        principal += bloc("Usage réel", e.definition);
        principal +=
          '<div class="bloc-duo" style="margin-bottom:26px;">' +
          encart("Ce qui fonctionne bien", e.atouts, "atouts") +
          encart("Points de vigilance", e.vigilance, "vigilance") +
          "</div>";
        principal += bloc("Le chiffre", e.chiffre, "bloc-fiche--suite");
        principal += bloc("Le bon réglage, et comment en parler", e.conseils);
      } else {
        principal += bloc("Définition", e.definition);
        principal += bloc("Concrètement", e.exemple);
        if (e.note) {
          principal +=
            '<div class="bloc-fiche bloc-fiche--suite"><h2>À savoir</h2><p>' +
            echapper(e.note) +
            "</p></div>";
        }
        principal +=
          '<div class="bloc-duo">' +
          encart("Pour les parents", e.conseils, "parents") +
          encart("Réflexes pour les ados", e.reflexes, "ados") +
          "</div>";
      }

      var precedent = i > 0 ? entrees[i - 1] : null;
      var suivant = i < entrees.length - 1 ? entrees[i + 1] : null;

      principal +=
        '<nav class="fiche-nav no-print" aria-label="Navigation entre les fiches">' +
        (precedent
          ? '<a href="fiche.html?t=' + encodeURIComponent(precedent.id) + '">' +
            '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H4M7.5 4l-4 4 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            "<span><small>Fiche précédente</small>" + echapper(precedent.mot) + "</span></a>"
          : "<span></span>") +
        (suivant
          ? '<a href="fiche.html?t=' + encodeURIComponent(suivant.id) + '">' +
            "<span><small>Fiche suivante</small>" + echapper(suivant.mot) + "</span>" +
            '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>'
          : "<span></span>") +
        "</nav>";

      var cote =
        '<aside class="fiche-cote">' +
        '<div class="carte-urgence">' +
        "<h3>Besoin d’aide maintenant&nbsp;?</h3>" +
        "<p>Le 3018 est gratuit, anonyme et confidentiel. L’application permet de sécuriser les preuves avant qu’elles ne disparaissent.</p>" +
        '<div class="carte-urgence__num"><strong>3018</strong><span>7j/7, 9 h – 23 h</span></div>' +
        '<a class="btn" href="tel:3018">Appeler le 3018</a>' +
        "</div>" +
        '<div class="carte" style="padding:20px;">' +
        '<h3 style="font-size:.95rem;margin-bottom:8px;">Signaler un contenu</h3>' +
        '<p style="font-size:.85rem;color:#55555f;">Contenu illicite&nbsp;: Pharos. Contenu sur une plateforme&nbsp;: bouton « Signaler » de l’application, puis 3018 si rien ne bouge.</p>' +
        '<p style="margin-top:12px;"><a href="ressources.html" style="font-size:.85rem;font-weight:700;">Tous les contacts →</a></p>' +
        "</div>" +
        "</aside>";

      corps.innerHTML = '<div>' + principal + "</div>" + cote;

      // --- actions
      var btnImp = document.getElementById("imprimer");
      if (btnImp) btnImp.addEventListener("click", function () { window.print(); });

      var btnPart = document.getElementById("partager");
      if (btnPart) {
        btnPart.addEventListener("click", function () {
          var lien = window.location.href;
          var retour = function () {
            btnPart.textContent = "Lien copié";
            setTimeout(function () { btnPart.textContent = "Copier le lien"; }, 1800);
          };
          if (navigator.share) {
            navigator.share({ title: e.terme, url: lien }).catch(function () {});
          } else if (navigator.clipboard) {
            navigator.clipboard.writeText(lien).then(retour).catch(function () {});
          }
        });
      }
    })
    .catch(function () {
      corps.innerHTML =
        '<div class="vide" style="grid-column:1/-1;"><strong>Chargement impossible</strong>Vérifiez que la page est ouverte depuis un serveur web.</div>';
    });
})();
