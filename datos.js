// Guarda el marcador en Firestore, dentro de una «sala» cuya clave viaja solo en el enlace (#clave).
// La clave nunca se escribe en este repositorio: quien la tiene puede ver y anotar.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, collection, setDoc, updateDoc, deleteDoc, onSnapshot }
  from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';
import { config } from './config.js';

const fs = initializeFirestore(initializeApp(config), { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

// Sin conexión, Firestore deja la escritura en cola y la promesa no termina: no hacer esperar a la página.
const enCola = p => Promise.race([p, new Promise(r => setTimeout(r, 3000))]);

export function abrirSala(clave) {
  const base = 'salas/' + clave + '/';
  const ref = r => ({
    id: r.id,
    set: d => enCola(setDoc(r, d)),
    update: d => enCola(updateDoc(r, d)),
    delete: () => enCola(deleteDoc(r)),
    onSnapshot: (ok, mal) => onSnapshot(r, { includeMetadataChanges: true }, ok, mal),
  });
  return {
    doc: p => ref(doc(fs, base + p)),
    collection: c => ({
      doc: () => ref(doc(collection(fs, base + c))),
      onSnapshot: (ok, mal) => onSnapshot(collection(fs, base + c), { includeMetadataChanges: true }, ok, mal),
    }),
  };
}
