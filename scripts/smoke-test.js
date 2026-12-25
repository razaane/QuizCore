// Test HTTP de démonstration : lancer le serveur avant d'exécuter ce script.
const assert = require('node:assert/strict');
const base = process.env.BASE_URL || 'http://localhost:3001/api';
const suffix = Date.now().toString(36); // Données distinctes à chaque exécution.
const password = 'TestQuiz2026!';

async function call(method, path, body, token, expected = 200) {
  const response = await fetch(base + path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  assert.equal(response.status, expected, method + ' ' + path + ' ' + JSON.stringify(data));
  return data;
}

async function register(name, role) {
  const email = name + suffix + '@example.com';
  const user = await call('POST', '/auth/register', { name, email, password, role }, null, 201);
  assert(!('password' in user)); // Le hash ne doit jamais être exposé.
  return { ...user, email };
}

async function main() {
  await call('GET', '/health');
  const teacher = await register('teacher', 'formateur');
  const otherTeacher = await register('otherteacher', 'formateur');
  const learner = await register('learner', 'apprenant');
  const outsider = await register('outsider', 'apprenant');
  await call('POST', '/auth/register', { name: 'Duplicate', email: teacher.email.toUpperCase(), password, role: 'formateur' }, null, 409);
  await call('POST', '/auth/login', { email: teacher.email, password: 'incorrect' }, null, 401);
  const t = (await call('POST', '/auth/login', { email: teacher.email, password })).token;
  const ot = (await call('POST', '/auth/login', { email: otherTeacher.email, password })).token;
  const l = (await call('POST', '/auth/login', { email: learner.email, password })).token;
  const o = (await call('POST', '/auth/login', { email: outsider.email, password })).token;
  await call('GET', '/auth/me', null, null, 401);
  assert.equal((await call('GET', '/auth/me', null, t)).id, teacher.id);
  await call('POST', '/classes', { name: 'Class', code: 'SMOKE-' + suffix }, l, 403);
  const room = await call('POST', '/classes', { name: 'Class', code: 'SMOKE-' + suffix }, t, 201);
  await call('GET', '/classes/' + room.id, null, ot, 403);
  const invite = await call('POST', '/classes/' + room.id + '/invitations', { email: learner.email }, t, 201);
  await call('POST', '/classes/' + room.id + '/invitations', { email: learner.email }, t, 409);
  await call('PATCH', '/invitations/' + invite.id + '/accept', null, o, 404);
  await call('PATCH', '/invitations/' + invite.id + '/accept', null, l);
  await call('PATCH', '/invitations/' + invite.id + '/accept', null, l, 409);
  const refus = await call('POST', '/classes/' + room.id + '/invitations', { email: outsider.email }, t, 201);
  await call('PATCH', '/invitations/' + refus.id + '/refuse', null, o);
  await call('GET', '/classes/' + room.id, null, o, 403);
  const quiz = await call('POST', '/classes/' + room.id + '/quizzes', { title: 'Mixte' }, t, 201);
  const qid = quiz._id;
  await call('PATCH', '/quizzes/' + qid + '/publish', null, t, 400);
  await call('POST', '/quizzes/' + qid + '/questions', { type: 'qcm', text: 'Choix', points: 4,
    choiceMode: 'multiple', options: ['A', 'B', 'C'], correctAnswers: ['A', 'B'] }, t, 201);
  await call('POST', '/quizzes/' + qid + '/questions', { type: 'explain', text: 'Explique', points: 6,
    instructions: 'Privé' }, t, 201);
  await call('PATCH', '/quizzes/' + qid + '/publish', null, t);
  await call('PATCH', '/quizzes/' + qid, { title: 'Modifié' }, t, 409);
  const safe = await call('GET', '/quizzes/' + qid, null, l);
  assert(!('correctAnswers' in safe.questions[0]));
  assert(!('instructions' in safe.questions[1]));
  await call('GET', '/quizzes/' + qid, null, o, 403);
  const [qcm, explain] = safe.questions;
  await call('POST', '/quizzes/' + qid + '/attempts', { answers: [{ questionId: qcm.id, selectedOptions: ['A'] }] }, l, 400);
  const payload = { answers: [{ questionId: qcm.id, selectedOptions: ['B', 'A'] }, { questionId: explain.id, text: 'Réponse libre' }] };
  const attempt = await call('POST', '/quizzes/' + qid + '/attempts', payload, l, 201);
  assert.equal(attempt.status, 'en_attente_correction');
  assert(!('total' in attempt)); // Aucun résultat partiel retourné.
  await call('POST', '/quizzes/' + qid + '/attempts', payload, l, 409);
  await call('GET', '/attempts/' + attempt.id + '/result', null, l, 409);
  await call('GET', '/attempts/' + attempt.id + '/result', null, o, 403);
  await call('PATCH', '/attempts/' + attempt.id + '/answers/' + explain.id + '/grade', { score: 7 }, t, 400);
  await call('PATCH', '/attempts/' + attempt.id + '/answers/' + explain.id + '/grade', { score: 4 }, ot, 403);
  await call('PATCH', '/attempts/' + attempt.id + '/answers/' + explain.id + '/grade', { score: 4, comment: 'Bien' }, t);
  const result = await call('GET', '/attempts/' + attempt.id + '/result', null, l);
  assert.equal(result.total, 8);
  assert.equal(result.percentage, 80);
  assert.equal(result.status, 'finalisee');
  await call('PATCH', '/quizzes/' + qid + '/close', null, t);
  // Nouvelle adhésion après refus: la nouvelle invitation est autorisée.
  const newInvite = await call('POST', '/classes/' + room.id + '/invitations', { email: outsider.email }, t, 201);
  await call('PATCH', '/invitations/' + newInvite.id + '/accept', null, o);
  await call('POST', '/quizzes/' + qid + '/attempts', payload, o, 409);
  console.log('SUCCESS: parcours complet, accès, invitations, QCM, Explain, résultat, clôture.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
