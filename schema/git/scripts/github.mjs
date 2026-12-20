import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Tablero de issues de DUNA: el Project «issues» del dueño del repositorio, con las columnas Status
// Todo, In Progress y Done. Etiquetas de GitHub: bug y enhancement (en el flujo, «feature»).
const PROJECT_TITLE = 'issues';
export const LABELS = {feature:'enhancement', bug:'bug'};

export function github(run) {
  const gh = (...args) => run('gh', args);
  const json = (...args) => JSON.parse(gh(...args));
  const repo = json('repo', 'view', '--json', 'nameWithOwner').nameWithOwner;
  const [owner, name] = repo.split('/');
  const projects = json('project', 'list', '--owner', owner, '--format', 'json').projects
    .filter(p => !p.closed && p.title.toLowerCase() === PROJECT_TITLE);
  if (projects.length !== 1) throw Error('Se necesita un único Project abierto llamado «' + PROJECT_TITLE + '» en ' + owner + '.');
  const project = projects[0];
  const scope = [String(project.number), '--owner', owner];
  const fields = json('project', 'field-list', ...scope, '--format', 'json').fields;
  const field = fields.find(f => f.name === 'Status');
  function option(status) {
    const id = field?.options?.find(o => o.name === status)?.id;
    if (!id) throw Error('Falta el estado del tablero: ' + status);
    return id;
  }
  function issue(n) {
    const query = 'query($owner:String!,$name:String!,$n:Int!){repository(owner:$owner,name:$name){issue(number:$n){number title url state labels(first:100){nodes{name}} projectItems(first:100){nodes{project{id} status:fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}}}}';
    const i = json('api', 'graphql', '-f', 'query=' + query, '-f', 'owner=' + owner,
      '-f', 'name=' + name, '-F', 'n=' + n).data.repository.issue;
    if (!i) throw Error('No existe el issue #' + n);
    return {...i, labels:i.labels.nodes, projectItems:i.projectItems.nodes};
  }
  function card(i) {
    return i.projectItems.find(item => item.project.id === project.id);
  }
  function move(i, status, add = false) {
    const id = option(status);
    if (!add && !card(i)) throw Error('El issue debe estar en el Project «' + PROJECT_TITLE + '».');
    if (card(i)?.status?.name === status) return;
    const item = json('project', 'item-add', ...scope, '--url', i.url, '--format', 'json');
    gh('project', 'item-edit', '--id', item.id, '--project-id', project.id,
      '--field-id', field.id, '--single-select-option-id', id);
  }
  function create(title, body, kind) {
    const label = LABELS[kind];
    option('Todo');
    const matches = json('issue', 'list', '--repo', repo, '--state', 'open', '--search',
      title + ' in:title', '--json', 'number,title,body,labels').filter(i =>
      i.title === title && i.body === body && i.labels.some(l => l.name === label));
    if (matches.length > 1) throw Error('Hay varios issues abiertos con esos datos.');
    let number = matches[0]?.number;
    if (!number) {
      const dir = mkdtempSync(join(tmpdir(), 'git-flow-'));
      try {
        const path = join(dir, 'body.txt');
        writeFileSync(path, body);
        const url = gh('issue', 'create', '--repo', repo, '--title', title, '--body-file', path, '--label', label,
          '--assignee', '@me');
        number = Number(new URL(url).pathname.split('/').pop());
      } finally { rmSync(dir, {recursive:true, force:true}); }
    }
    const i = issue(String(number));
    if (!card(i)?.status?.name || card(i).status.name === 'Todo') move(i, 'Todo', true);
    else throw Error('El issue #' + number + ' ya está en ' + card(i).status.name);
    return number;
  }
  function close(i) {
    move(i, 'Done');
    if (i.state === 'OPEN') gh('issue', 'close', String(i.number), '--repo', repo);
  }
  return {issue, card, move, create, close, option};
}
