'use strict';
// Présentation au premier lancement, par Yuzu
const ETAPES = [
  ['content', 'Bienvenue, moi c’est Yuzu', 'Je garde le fil de tes séries, de tes films et de tes animés, pour que tu saches toujours où tu en es.'],
  ['', 'Coche, je retiens', 'Touche le rond quand un épisode est vu. Tu peux aussi reprendre une série à l’épisode que tu veux.'],
  ['vf', 'Les voix françaises aussi', 'Sur chaque fiche, l’acteur d’un côté et sa voix française de l’autre. Touche-la pour voir tous ses rôles.'],
  ['cache', 'Zéro spoil', 'Les avis qui révèlent l’histoire restent cachés. C’est toi qui décides de les ouvrir.'],
  ['dort', 'Je te préviens', Natif ? 'Dors tranquille : le jour où un épisode sort, je t’envoie un rappel.' : 'L’Agenda te montre les prochaines sorties. Avec l’appli Android, je t’envoie aussi un rappel le jour J.']
];
let etT = 0;
function tuto() {
  let z = $('#tuto'); if (!z) { z = document.createElement('div'); z.id = 'tuto'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true'); z.setAttribute('aria-label', 'Présentation'); document.body.append(z); let x0 = 0; z.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); z.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) A.tutova({ v: d < 0 ? 1 : -1 }); }); }
  const [h, t, x] = ETAPES[etT], der = etT === ETAPES.length - 1, rappel = der && Natif && !Natif.notifOk();
  z.innerHTML = `<div class="tuh">${der ? '' : '<button data-a="fintuto">Passer</button>'}</div><div class="tuc">${h === 'vf' ? `<div class="tvf"><span class="tete">VO</span><i></i><span class="tete b">VF</span></div>` : `<img src="yuzu${h ? '-' + h : ''}.svg" alt="" width="200" height="219">`}<h1>${t}</h1><p>${x}</p></div>
  <div class="tub"><div class="pts" aria-label="Étape ${etT + 1} sur ${ETAPES.length}">${ETAPES.map((_, i) => `<i class="${i === etT ? 'on' : ''}"></i>`).join('')}</div>${rappel ? '<button class="btn large" data-a="tutonotif">Activer les rappels</button>' : ''}<button class="btn plein large" data-a="${der ? 'debut' : 'tutova'}" data-v="1">${der ? (lib.size ? 'C’est parti' : 'Choisir ma première série') : 'Suivant'}</button>${etT === 0 && !lib.size ? '<button class="btn nu2 large" data-a="tutocode">J’ai déjà un code de sauvegarde</button>' : ''}</div>`;
}
function finTuto() { const z = $('#tuto'); if (z) z.remove(); regler('tuto', 1); }
Object.assign(A, {
  tutova: d => { etT = Math.max(0, Math.min(ETAPES.length - 1, etT + +d.v)); tuto(); }, fintuto: finTuto, debut: () => { finTuto(); va(lib.size ? 'accueil' : 'explorer'); },
  tutonotif: () => { Natif.demanderNotif(); regler('notifDemande', 1); setTimeout(() => $('#tuto') && tuto(), 1500); },
  tutocode: () => { finTuto(); va('reglages'); setTimeout(A.jaicode, 300); }, revoirtuto: () => { etT = 0; tuto(); },
  adultes: async () => { await regler('adultes', !regl.adultes); catAct = persAct = null; rendre(true); }
});
