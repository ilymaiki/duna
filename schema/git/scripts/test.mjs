// Test de dev-flow.mjs con Git real, un remoto local y un doble de GitHub CLI.
// Uso: node test.mjs
import assert from 'node:assert/strict';
import cp from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

// Dentro del subproceso del CLI: sustituye `gh` por un tablero guardado en un fichero JSON.
if (process.env.DEV_FLOW_TEST_BOARD) {
  const spawn = cp.spawnSync;
  cp.spawnSync = (command, args, options) => {
    if (command !== 'gh') return spawn(command, args, options);
    const file = process.env.DEV_FLOW_TEST_BOARD;
    const state = JSON.parse(readFileSync(file));
    const key = args.slice(0, 2).join(' ');
    const arg = name => args[args.indexOf(name) + 1];
    let out;
    switch (key) {
      case 'repo view': out = {nameWithOwner:'test/duna'}; break;
      case 'project list': out = {projects:[{id:'P', number:1, title:'issues', closed:false}]}; break;
      case 'api graphql':
        out = {data:{repository:{issue:{...state,
          labels:{nodes:state.label ? [{name:state.label}] : []},
          projectItems:{nodes:state.column ? [{project:{id:'P'}, status:{name:state.column}}] : []}}}}};
        break;
      case 'project field-list': out = {fields:[{name:'Status', id:'S', options:['Todo', 'In Progress', 'Done'].map(name => ({name, id:name}))}]}; break;
      case 'issue list': out = state.title ? [{...state, labels:[{name:state.label}]}] : []; break;
      case 'issue create':
        assert.equal(state.title, undefined);
        Object.assign(state, {number:1, state:'OPEN', title:arg('--title'), body:readFileSync(arg('--body-file'), 'utf8'),
          label:arg('--label'), assignee:arg('--assignee'), url:'https://example.test/duna/issues/1'});
        out = state.url; break;
      case 'project item-add': out = {id:'I'}; break;
      case 'project item-edit': state.column = arg('--single-select-option-id'); out = ''; break;
      case 'issue close': state.state = 'CLOSED'; out = ''; break;
      default: throw Error('Unexpected gh command: ' + key);
    }
    writeFileSync(file, JSON.stringify(state));
    return {status:0, stdout:typeof out === 'string' ? out : JSON.stringify(out), stderr:''};
  };
  syncBuiltinESMExports();
} else {
  const fixture = mkdtempSync(join(tmpdir(), 'duna-dev-flow-'));
  const board = join(fixture, 'board.json');
  const work = join(fixture, 'work'), home = join(fixture, 'home'), remote = join(fixture, 'remote.git');
  const cli = fileURLToPath(new URL('./dev-flow.mjs', import.meta.url));
  const env = {...process.env, GIT_AUTHOR_NAME:'Test', GIT_COMMITTER_NAME:'Test',
    GIT_AUTHOR_EMAIL:'test@example.test', GIT_COMMITTER_EMAIL:'test@example.test', GIT_CONFIG_NOSYSTEM:'1',
    GIT_CONFIG_GLOBAL:join(fixture, 'gitconfig'), DEV_FLOW_TEST_BOARD:board};
  const git = (cwd, ...args) => cp.execFileSync('git', args, {cwd, env, encoding:'utf8', stdio:['ignore', 'pipe', 'pipe']}).trim();
  function flow(cwd, args, {input = '', status = 0} = {}) {
    const r = cp.spawnSync(process.execPath, ['--import', import.meta.url, cli, ...args], {cwd, env, input, encoding:'utf8'});
    assert.equal(r.status, status, args.join(' ') + ': ' + r.stderr + ' ' + r.stdout);
    return (r.stdout + r.stderr).trim();
  }
  const state = () => JSON.parse(readFileSync(board));
  try {
    // Repositorio con main y develop.
    mkdirSync(work); writeFileSync(board, '{}');
    git(fixture, 'init', '--bare', remote); git(work, 'init', '-b', 'develop');
    writeFileSync(join(work, 'a.txt'), 'inicio\n');
    git(work, 'add', 'a.txt'); git(work, 'commit', '-m', 'Initial');
    git(work, 'branch', 'main');
    git(work, 'remote', 'add', 'origin', remote);
    git(work, 'push', 'origin', 'main', 'develop');

    // Fuera de develop se rechaza.
    git(work, 'checkout', '-q', 'main');
    assert.match(flow(work, ['commit'], {status:1}), /se lanza en develop/);
    git(work, 'checkout', '-q', 'develop');

    // Alta (repetible), con la etiqueta de GitHub, e inicio de la issue.
    flow(work, ['issue-create', 'Añadir gasto', 'Formulario']);
    flow(work, ['issue-create', 'Añadir gasto', 'Formulario']);
    assert.equal(state().assignee, '@me');
    assert.equal(state().label, 'enhancement');
    assert.match(flow(work, ['issue-start', '1']), /feat\(#1\)/);
    assert.equal(state().column, 'In Progress');

    // commit: commits agrupados y develop subido.
    writeFileSync(join(work, 'a.txt'), 'uno\n'); writeFileSync(join(work, 'b.txt'), 'dos\n');
    flow(work, ['commit'], {input:JSON.stringify([{message:'feat(#1):change a', files:['a.txt']}, {message:'feat(#1):add b', files:['b.txt']}])});
    assert.equal(git(work, 'rev-parse', 'HEAD'), git(remote, 'rev-parse', 'develop'));
    assert.equal(git(remote, 'log', '-1', '--format=%s', 'develop'), 'feat(#1):add b');

    // Desde otro equipo se sube a develop; update lo trae.
    git(fixture, 'clone', '-q', '-b', 'develop', remote, home);
    writeFileSync(join(home, 'c.txt'), 'tres\n');
    git(home, 'add', 'c.txt'); git(home, 'commit', '-qm', 'feat:add c'); git(home, 'push', '-q', 'origin', 'develop');
    assert.match(flow(work, ['update']), /origin\/develop/);
    assert.equal(git(work, 'rev-parse', 'HEAD'), git(remote, 'rev-parse', 'develop'));

    // Cambio que choca: commit se para en el conflicto sin tocar el remoto.
    writeFileSync(join(home, 'a.txt'), 'casa\n');
    git(home, 'commit', '-qam', 'feat:home a'); git(home, 'push', '-q', 'origin', 'develop');
    const before = git(remote, 'rev-parse', 'develop');
    writeFileSync(join(work, 'a.txt'), 'trabajo\n');
    assert.match(flow(work, ['commit'], {status:1, input:JSON.stringify([{message:'feat:work a', files:['a.txt']}])}), /Conflicto/);
    assert.equal(git(remote, 'rev-parse', 'develop'), before);
    assert.match(flow(work, ['commit'], {status:1}), /marcas de conflicto/);
    writeFileSync(join(work, 'a.txt'), 'ambos\n');

    // issue-finish: cierra el merge, sube develop y cierra la issue. main no se mueve.
    assert.match(flow(work, ['issue-finish', '1']), /main no se ha tocado/);
    assert.equal(git(work, 'rev-parse', 'HEAD'), git(remote, 'rev-parse', 'develop'));
    assert.equal(git(work, 'show', 'HEAD:a.txt'), 'ambos');
    assert.equal(git(work, 'status', '--porcelain'), '');
    assert.equal(state().column, 'Done');
    assert.equal(state().state, 'CLOSED');
    assert.notEqual(git(remote, 'rev-parse', 'main'), git(remote, 'rev-parse', 'develop'));

    // Solo publish pone main igual que develop.
    assert.match(flow(work, ['publish']), /Publicado/);
    assert.equal(git(remote, 'rev-parse', 'main'), git(remote, 'rev-parse', 'develop'));

    // Repetir no hace nada.
    assert.match(flow(work, ['issue-finish', '1']), /ya estaba terminada/);
    assert.match(flow(work, ['publish']), /ya está igual/);

    console.log('OK: solo develop, alta con etiqueta, commit agrupado, update desde otro equipo, conflicto, issue-finish, tablero y main solo con publish.');
  } finally { rmSync(fixture, {recursive:true, force:true}); }
}
