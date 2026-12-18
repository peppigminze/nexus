// Emulator-Test für firestore.rules – Start: npm install && npm test (braucht Java)
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, orderBy, limit, getDocs,
         serverTimestamp, Timestamp, writeBatch } from 'firebase/firestore';

let env;
const A = 'alice', B = 'bob';
const db = uid => env.authenticatedContext(uid).firestore();
const anon = () => env.unauthenticatedContext().firestore();
const entry = (uid, extra = {}) => ({ uid, name: uid, updatedAt: serverTimestamp(), ...extra });
const bo = uid => doc(db(uid), 'apps/blackout/public', uid);

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-peppigminze',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8089 }
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c => {
    const f = c.firestore();
    for (const u of [A, B]) {
      await setDoc(doc(f, 'profiles', u), { handle: u, displayName: u.toUpperCase() });
      await setDoc(doc(f, 'handles', u), { uid: u });
    }
    await setDoc(doc(f, 'admins', 'boss'), { role: 'owner' });
  });
});
// Eintrag mit alter Zeit anlegen, damit die 5-s-Sperre nicht greift
const seed = (path, data) => env.withSecurityRulesDisabled(c =>
  setDoc(doc(c.firestore(), path), { updatedAt: Timestamp.fromMillis(Date.now() - 60000), ...data }));

// ---------- Bestenliste: anlegen ----------
test('eigener Eintrag mit Benutzername und Serverzeit geht', () =>
  assertSucceeds(setDoc(bo(A), entry(A, { overall: 17872, w1: 9213, w3: 17872 }))));
test('nicht eingetragene App (pmaim) mit Punkten: nein', () =>
  assertFails(setDoc(doc(db(A), 'apps/pmaim/public', A), entry(A, { score: 42 }))));
test('ohne Anmeldung: nein', () =>
  assertFails(setDoc(doc(anon(), 'apps/blackout/public', A), entry(A, { overall: 1 }))));
test('fremde Dokument-ID: nein', () =>
  assertFails(setDoc(doc(db(A), 'apps/blackout/public', B), entry(B, { overall: 1 }))));
test('uid-Feld fremd: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { uid: B, overall: 1 }))));
test('falscher Name (nicht der Benutzername): nein', () =>
  assertFails(setDoc(bo(A), entry(A, { name: 'bob', overall: 1 }))));
test('Name mit HTML: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { name: '<img src=x onerror=alert(1)>', overall: 1 }))));
test('ohne Profil: nein', async () => {
  await env.withSecurityRulesDisabled(c => deleteDoc(doc(c.firestore(), 'profiles', A)));
  await assertFails(setDoc(bo(A), entry(A, { overall: 1 })));
});
test('Zeit vom Gerät statt Serverzeit: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { overall: 1, updatedAt: Timestamp.now() }))));
test('fremdes Feld: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { overall: 1, admin: true }))));
test('Feld einer anderen App (score bei blackout): nein', () =>
  assertFails(setDoc(bo(A), entry(A, { score: 1 }))));

// ---------- weitere Spiele: RAILBREAKER, LUMEN (score + wave), Lampenfieber, Stille Wasser (score) ----------
const pub = (app, uid) => doc(db(uid), `apps/${app}/public`, uid);
for (const app of ['railbreaker', 'lumen'])
  test(`${app}: Punkte und Welle: ja`, () => assertSucceeds(setDoc(pub(app, A), entry(A, { score: 123456, wave: 17 }))));
for (const app of ['lampenfieber', 'stillewasser']) {
  test(`${app}: Punkte: ja`, () => assertSucceeds(setDoc(pub(app, A), entry(A, { score: 98765 }))));
  test(`${app}: Welle (gehört nicht dazu): nein`, () => assertFails(setDoc(pub(app, A), entry(A, { score: 1, wave: 3 }))));
}
test('railbreaker: Felder von BLACKOUT: nein', () =>
  assertFails(setDoc(pub('railbreaker', A), entry(A, { overall: 5 }))));
test('lumen: Welle über 10 000: nein', () =>
  assertFails(setDoc(pub('lumen', A), entry(A, { score: 1, wave: 10001 }))));
test('lumen: Punkte über 1 Mrd.: nein', () =>
  assertFails(setDoc(pub('lumen', A), entry(A, { score: 1000000001 }))));
test('railbreaker: Welle senken: nein, Punkte erhöhen mit gleicher Welle: ja', async () => {
  await seed('apps/railbreaker/public/' + A, { uid: A, name: A, score: 1000, wave: 9 });
  await assertFails(setDoc(pub('railbreaker', A), entry(A, { score: 2000, wave: 8 })));
  await assertSucceeds(setDoc(pub('railbreaker', A), { uid: A, name: A, updatedAt: serverTimestamp(), score: 2000 }, { merge: true }));
});
test('stillewasser: Top 20 lesen ohne Anmeldung: ja', () =>
  assertSucceeds(getDocs(query(collection(anon(), 'apps/stillewasser/public'), orderBy('score', 'desc'), limit(20)))));
test('Pflichtfeld fehlt: nein', () =>
  assertFails(setDoc(bo(A), { uid: A, overall: 1, updatedAt: serverTimestamp() })));
test('Punkte als Text: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { overall: '99999' }))));
test('Punkte mit Komma: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { overall: 1.5 }))));
test('negative Punkte: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { w2: -1 }))));
test('über der Obergrenze (250 000): nein', () =>
  assertFails(setDoc(bo(A), entry(A, { overall: 250001 }))));
test('genau die Obergrenze: ja', () =>
  assertSucceeds(setDoc(bo(A), entry(A, { overall: 250000 }))));
test('Riesentext im Namen: nein', () =>
  assertFails(setDoc(bo(A), entry(A, { name: 'x'.repeat(100000), overall: 1 }))));
test('ungültige App-ID: nein', () =>
  assertFails(setDoc(doc(db(A), 'apps/Black_Out/public', A), entry(A, { score: 1 }))));

// ---------- Bestenliste: ändern ----------
test('Bestwert erhöhen (set mit merge wie BLACKOUT): ja', async () => {
  await seed(`apps/blackout/public/${A}`, { uid: A, name: A, overall: 100, w1: 100 });
  await assertSucceeds(setDoc(bo(A), entry(A, { overall: 200, w2: 50 }), { merge: true }));
});
test('Bestwert senken: nein', async () => {
  await seed(`apps/blackout/public/${A}`, { uid: A, name: A, overall: 100, w1: 100 });
  await assertFails(setDoc(bo(A), entry(A, { overall: 99 }), { merge: true }));
});
test('Punkte-Feld löschen (ganz überschreiben): nein', async () => {
  await seed(`apps/blackout/public/${A}`, { uid: A, name: A, overall: 100, w1: 100 });
  await assertFails(setDoc(bo(A), entry(A, { overall: 100 })));
});
test('zweimal innert 5 s: nein', async () => {
  await assertSucceeds(setDoc(bo(A), entry(A, { overall: 1 })));
  await assertFails(setDoc(bo(A), entry(A, { overall: 2 }), { merge: true }));
});
test('fremden Eintrag ändern: nein', async () => {
  await seed(`apps/blackout/public/${B}`, { uid: B, name: B, overall: 100 });
  await assertFails(updateDoc(doc(db(A), 'apps/blackout/public', B), { overall: 200, updatedAt: serverTimestamp() }));
});
test('Eintrag einem anderen Konto zuschieben: nein', async () => {
  await seed(`apps/blackout/public/${A}`, { uid: A, name: A, overall: 100 });
  await assertFails(updateDoc(bo(A), { uid: B, updatedAt: serverTimestamp() }));
});

// ---------- Bestenliste: lesen und löschen ----------
test('Top 20 lesen ohne Anmeldung: ja', () =>
  assertSucceeds(getDocs(query(collection(anon(), 'apps/blackout/public'), orderBy('overall', 'desc'), limit(20)))));
test('Liste ohne limit: nein', () =>
  assertFails(getDocs(collection(anon(), 'apps/blackout/public'))));
test('Liste mit limit 101: nein', () =>
  assertFails(getDocs(query(collection(anon(), 'apps/blackout/public'), limit(101)))));
test('einzelnen Eintrag lesen: ja', () =>
  assertSucceeds(getDoc(doc(anon(), 'apps/blackout/public', A))));
test('eigenen Eintrag löschen: ja', async () => {
  await seed(`apps/blackout/public/${A}`, { uid: A, name: A, overall: 1 });
  await assertSucceeds(deleteDoc(bo(A)));
});
test('fremden Eintrag löschen: nein', async () => {
  await seed(`apps/blackout/public/${B}`, { uid: B, name: B, overall: 1 });
  await assertFails(deleteDoc(doc(db(A), 'apps/blackout/public', B)));
});
test('Admin löscht fremden Eintrag: ja', async () => {
  await seed(`apps/blackout/public/${B}`, { uid: B, name: B, overall: 1 });
  await assertSucceeds(deleteDoc(doc(db('boss'), 'apps/blackout/public', B)));
});
test('Admin ändert fremden Eintrag: nein', async () => {
  await seed(`apps/blackout/public/${B}`, { uid: B, name: B, overall: 1 });
  await assertFails(updateDoc(doc(db('boss'), 'apps/blackout/public', B), { overall: 9, updatedAt: serverTimestamp() }));
});
test('grosse Liste: 1500 Einträge, Top 100 sortiert lesen', async () => {
  await env.withSecurityRulesDisabled(async c => {
    const f = c.firestore();
    for (let i = 0; i < 1500; i += 500) {
      const b = writeBatch(f);
      for (let j = i; j < i + 500; j++) b.set(doc(f, 'apps/blackout/public', 'u' + j), { uid: 'u' + j, name: 'u' + j, overall: j * 7 % 250001, updatedAt: Timestamp.now() });
      await b.commit();
    }
  });
  const qs = await assertSucceeds(getDocs(query(collection(anon(), 'apps/blackout/public'), orderBy('overall', 'desc'), limit(100))));
  if (qs.size !== 100) throw new Error('erwartet 100, bekommen ' + qs.size);
});

// ---------- GAINFORGE: Altbestand users/{uid} nur lesen, neuer Bereich apps/gainforge ----------
const seedLegacy = () => env.withSecurityRulesDisabled(async c => {
  const f = c.firestore();
  await setDoc(doc(f, 'users', A), { xp: 5, email: 'a@x.ch' });
  for (const s of ['workouts', 'weights', 'calendar']) await setDoc(doc(f, `users/${A}/${s}/x`), { v: 1 });
});
test('GAINFORGE alt: eigene Daten unter users/{uid} lesen geht', async () => {
  await seedLegacy();
  await assertSucceeds(getDoc(doc(db(A), 'users', A)));
  for (const s of ['workouts', 'weights', 'calendar']) await assertSucceeds(getDocs(collection(db(A), `users/${A}/${s}`)));
});
test('GAINFORGE alt: fremde Daten lesen: nein', async () => {
  await seedLegacy();
  await assertFails(getDoc(doc(db(B), 'users', A)));
  await assertFails(getDocs(collection(db(B), `users/${A}/workouts`)));
});
test('GAINFORGE alt: Schreiben und Löschen unter users/{uid}: nein (eingefroren)', async () => {
  await seedLegacy();
  await assertFails(setDoc(doc(db(A), 'users', A), { xp: 6 }));
  await assertFails(updateDoc(doc(db(A), 'users', A), { xp: 6 }));
  await assertFails(deleteDoc(doc(db(A), 'users', A)));
  for (const s of ['workouts', 'weights', 'calendar']) {
    await assertFails(setDoc(doc(db(A), `users/${A}/${s}/y`), { v: 1 }));
    await assertFails(deleteDoc(doc(db(A), `users/${A}/${s}/x`)));
  }
});
test('GAINFORGE alt: andere Unterliste: nein', () =>
  assertFails(getDoc(doc(db(A), `users/${A}/secret/x`))));
test('GAINFORGE alt: Admin darf lesen', async () => {
  await seedLegacy();
  await assertSucceeds(getDoc(doc(db('boss'), 'users', A)));
});
test('GAINFORGE neu: Umzug nach apps/gainforge/users/{uid} im Batch geht', async () => {
  const f = db(A), b = writeBatch(f);
  for (const s of ['workouts', 'weights', 'calendar']) b.set(doc(f, `apps/gainforge/users/${A}/${s}/x`), { v: 1 });
  b.set(doc(f, `apps/gainforge/users/${A}/state/main`), { xp: 5, _migratedFrom: `users/${A}`, _migratedAt: serverTimestamp() });
  await assertSucceeds(b.commit());
  await assertSucceeds(updateDoc(doc(f, `apps/gainforge/users/${A}/state/main`), { xp: 6 }));
  await assertSucceeds(deleteDoc(doc(f, `apps/gainforge/users/${A}/workouts/x`)));
});
test('GAINFORGE neu: fremder Bereich lesen/schreiben: nein', async () => {
  await assertFails(getDoc(doc(db(B), `apps/gainforge/users/${A}/state/main`)));
  await assertFails(setDoc(doc(db(B), `apps/gainforge/users/${A}/workouts/x`), { v: 1 }));
  await assertFails(getDoc(doc(anon(), `apps/gainforge/users/${A}/state/main`)));
});
test('private App-Daten: eigene ja, fremde nein', async () => {
  await assertSucceeds(setDoc(doc(db(A), `apps/nexus/users/${A}/nets/n1`), { name: 'x' }));
  await assertFails(getDoc(doc(db(B), `apps/nexus/users/${A}/nets/n1`)));
});
test('Profil + Benutzername im selben Schritt: ja', async () => {
  const f = db('carol'), b = writeBatch(f);
  b.set(doc(f, 'handles', 'carol'), { uid: 'carol' });
  b.set(doc(f, 'profiles', 'carol'), { handle: 'carol', displayName: 'Carol', createdAt: Date.now() });
  await assertSucceeds(b.commit());
});
test('Benutzername ändern im Profil: nein', () =>
  assertFails(updateDoc(doc(db(A), 'profiles', A), { handle: 'bob' })));
test('alles andere ist zu', () =>
  assertFails(setDoc(doc(db(A), 'irgendwas/x'), { v: 1 })));
