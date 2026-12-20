// Flujo de git de DUNA: una sola persona, siempre en develop. develop → main solo con publish.
// Uso, desde la raíz del repositorio: node <ruta>/dev-flow.mjs <subcomando> [argumentos]
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { github, LABELS } from './github.mjs';

const WORK = 'develop';

function run(program, args, cwd = process.cwd(), allowed = [0]) {
  const r = spawnSync(program, args, {cwd, encoding:'utf8', maxBuffer:32 * 1024 * 1024,
    env:{...process.env, GIT_TERMINAL_PROMPT:'0', GIT_LITERAL_PATHSPECS:'1', GH_PROMPT_DISABLED:'1'}});
  if (r.error) throw r.error;
  if (!allowed.includes(r.status)) throw Error(r.stderr.trim() || r.stdout.trim() || program + ' ha fallado');
  return r.stdout.trimEnd();
}
const git = (...a) => run('git', a);
const fail = msg => { throw Error(msg); };
const requireThat = (ok, msg) => { if (!ok) fail(msg); };
const sha = ref => git('rev-parse', '--verify', ref);
const history = range => git('log', '--oneline', range);
const ancestor = (a, b) => !git('rev-list', '-1', b + '..' + a);
const fetch = () => git('fetch', '--prune', 'origin');
const dirty = cwd => run('git', ['status', '--porcelain', '--untracked-files=all'], cwd);
const merging = () => existsSync(git('rev-parse', '--git-path', 'MERGE_HEAD'));
const remoteBranch = branch => git('branch', '-r', '--list', 'origin/' + branch);

function clean(cwd) {
  const files = dirty(cwd);
  requireThat(!files, 'Hay cambios sin commit en ' + cwd + '\n' + files);
}
function checkedOutElsewhere(branch) {
  return git('worktree', 'list', '--porcelain').split('\n').includes('branch refs/heads/' + branch);
}
function checkIssue(api, issue) {
  requireThat(issue.state === 'OPEN', 'La issue #' + issue.number + ' debe estar abierta.');
  const kinds = Object.keys(LABELS).filter(k => issue.labels.some(l => l.name === LABELS[k]));
  requireThat(kinds.length === 1, 'La issue necesita una sola etiqueta: feature o bug.');
  requireThat(api.card(issue), 'La issue debe estar en el Project.');
  return kinds[0];
}

// issue-start: la issue pasa a In Progress y develop se pone al día con el remoto.
function start(n, root) {
  clean(root);
  const api = github(run), issue = api.issue(n);
  const kind = checkIssue(api, issue);
  api.move(issue, 'In Progress');
  return 'Issue #' + n + ' (' + kind + '): ' + issue.title + '. En progreso.\n' +
    'Commits de esta issue: ' + (kind === 'bug' ? 'fix' : 'feat') + '(#' + n + '):título.\n' + update(root);
}

// update: trae a develop lo que haya en origin/develop (por ejemplo, subido desde otro equipo).
// Si hay conflicto, lo deja para resolverlo y repetir el mismo comando.
function update(root) {
  const brought = [];
  if (merging()) {
    requireThat(ancestor('MERGE_HEAD', 'origin/' + WORK), 'El merge pendiente no corresponde a origin/' + WORK + '.');
    const incoming = history('HEAD..MERGE_HEAD');
    const files = git('diff', '--name-only', '--diff-filter=U', '-z').split('\0').filter(Boolean);
    for (const file of files) {
      const path = join(root, file);
      requireThat(!existsSync(path) || !/^(<{7}|={7}|>{7})( |$)/m.test(readFileSync(path, 'utf8').replaceAll('\r', '')),
        'Quedan marcas de conflicto en ' + file);
    }
    if (files.length) git('add', '--', ...files);
    git('commit', '--no-edit');
    brought.push('Conflicto resuelto:\n' + incoming);
  }
  clean(root); fetch();
  const source = 'origin/' + WORK;
  if (remoteBranch(WORK) && !ancestor(source, 'HEAD')) {
    const incoming = history('HEAD..' + source);
    try { git('merge', '--no-edit', source); }
    catch (e) {
      if (!merging()) throw e;
      fail('Conflicto al traer ' + source + '. Resuelve los ficheros y repite el mismo comando:\n' +
        git('diff', '--name-only', '--diff-filter=U'));
    }
    brought.push('Traído de ' + source + ':\n' + incoming);
  }
  return brought.length ? brought.join('\n') : WORK + ' ya estaba al día.';
}

// commit: hace los commits agrupados del JSON de la entrada estándar (si hay cambios), trae origin/develop
// con update y sube develop. Lo usan commit e issue-finish.
function commit(root) {
  if (!merging() && dirty(root)) {
    const groups = JSON.parse(readFileSync(0, 'utf8').replace(/^﻿/, ''));
    requireThat(Array.isArray(groups) && groups.length, 'Se necesitan grupos de cambios.');
    const seen = new Set();
    for (const {message, files} of groups) {
      requireThat(typeof message === 'string' && message.trim() && Array.isArray(files) && files.length, 'Grupo de commit inválido.');
      for (const f of files) {
        requireThat(typeof f === 'string' && f && !seen.has(f) && git('status', '--porcelain', '--', f) &&
          !lstatSync(join(root, f), {throwIfNoEntry:false})?.isDirectory(), 'Ruta duplicada, directorio o fichero sin cambios: ' + f);
        seen.add(f);
      }
    }
    for (const g of groups) {
      git('add', '--', ...g.files);
      git('commit', '--only', '-m', g.message, '--', ...g.files);
    }
    requireThat(!dirty(root), 'Quedan cambios por agrupar. Repite el comando.');
  }
  const updated = update(root);
  if (!remoteBranch(WORK) || sha('HEAD') !== sha('origin/' + WORK)) git('push', '-u', 'origin', WORK);
  const ahead = remoteBranch('main') ? history('origin/main..HEAD') : '';
  return updated + '\n' + (ahead ? 'develop lleva por delante de main:\n' + ahead : 'develop está igual que main.');
}

// issue-finish: hace lo de commit y cierra la issue (columna Done). No toca main.
function finish(n, root) {
  fetch();
  const api = github(run), issue = api.issue(n);
  if (issue.state === 'CLOSED' && api.card(issue)?.status?.name === 'Done') return 'La issue #' + n + ' ya estaba terminada.';
  checkIssue(api, issue);
  const result = commit(root);
  clean(root);
  requireThat(sha('HEAD') === sha('origin/' + WORK), 'develop no se ha podido subir. Repite issue-finish.');
  api.close(issue);
  return 'Issue #' + n + ' terminada: ' + issue.title + '.\n' + result + '\nmain no se ha tocado: usa flow-publish cuando quieras publicar.';
}

// publish: main avanza hasta el develop remoto. Es lo único que cambia main.
function publish() {
  fetch();
  requireThat(ancestor('origin/main', 'origin/' + WORK), 'main contiene commits exclusivos:\n' + history('origin/' + WORK + '..origin/main'));
  const tip = sha('origin/' + WORK);
  const incoming = history('origin/main..origin/' + WORK);
  const local = git('branch', '--list', 'main');
  if (local && sha('main') !== tip) {
    requireThat(!checkedOutElsewhere('main'), 'main está abierta en un worktree.');
    requireThat(ancestor('main', 'origin/' + WORK), 'main local contiene commits exclusivos.');
  }
  if (incoming) git('push', 'origin', tip + ':refs/heads/main');
  if (local && sha('main') !== tip) git('update-ref', 'refs/heads/main', tip, sha('main'));
  return incoming ? 'Publicado: main = develop (' + tip.slice(0, 8) + ').' : 'main ya está igual que develop.';
}

function execute([cmd, ...args]) {
  const root = resolve(git('rev-parse', '--show-toplevel'));
  process.chdir(root);
  const branch = git('branch', '--show-current');
  if (cmd === 'issue-create') {
    const [title, body, kind = 'feature'] = args;
    requireThat(args.length <= 3 && title?.trim() && body?.trim(), 'Uso: dev-flow issue-create "título" "descripción" [feature|bug]');
    requireThat(Object.keys(LABELS).includes(kind), 'La etiqueta tiene que ser feature o bug.');
    return 'Issue #' + github(run).create(title, body, kind) + ' creada: ' + title + '. En el tablero, en Todo.';
  }
  if (cmd === 'publish') { requireThat(!args.length, 'Sobran argumentos.'); return publish(); }
  requireThat(['issue-start', 'update', 'commit', 'issue-finish'].includes(cmd),
    'Usa issue-create, issue-start, update, commit, issue-finish o publish.');
  requireThat(branch === WORK, cmd + ' se lanza en ' + WORK + '. Rama actual: ' + (branch || '(ninguna)'));
  if (['issue-start', 'issue-finish'].includes(cmd)) {
    requireThat(args.length === 1 && /^[1-9]\d*$/.test(args[0]), 'Uso: dev-flow ' + cmd + ' N');
    return cmd === 'issue-start' ? start(args[0], root) : finish(args[0], root);
  }
  requireThat(!args.length, 'Sobran argumentos.');
  return cmd === 'update' ? update(root) : commit(root);
}

try { console.log(execute(process.argv.slice(2))); }
catch (error) { console.error(error.message); process.exitCode = 1; }
