#!/usr/bin/env python3
"""Apoyo de /do-plan y /do-plan-apply: encuentra el último plan y su cadena.

Solo necesita python3, sin dependencias. Uso:

    python3 .claude/skills/do-plan/plans.py leaves [carpeta]
    python3 .claude/skills/do-plan/plans.py chain <ruta-del-plan>
    python3 .claude/skills/do-plan/plans.py folders
    python3 .claude/skills/do-plan/plans.py new <slug>

La carpeta de los planes es la entrada «plans» del agents.config.json de la raíz
del repositorio, y la de la wiki, la entrada «wiki». Las dos son obligatorias.
Estructura que entiende (ver SKILL.md de /do-plan):

    <plans>/DDMM-slug/               <- carpeta del proyecto
    ├── especificacion.md            <- un plan por fichero, con cabecera YAML
    ├── diseno.md                       (description y, si parte de algo, sources)
    ├── diseno/
    │   └── diseno-api.md            <- anexo: nunca es candidato a último plan
    ├── tareas.md
    ├── tareas-001.md                <- partes de tareas.md: tampoco son planes
    └── tareas-002.md

Un .md directamente en la carpeta del proyecto es un plan, salvo que se llame
como otro plan seguido de un guion y tres cifras (tareas-001.md con tareas.md al lado): eso
es una parte de ese plan. Uno en una subcarpeta es un anexo. No hace falta
nada en la cabecera para distinguirlos.

- leaves: lista los planes que ningún otro nombra en su sources (las hojas),
  del modificado más recientemente al más antiguo. Una línea por hoja, con los
  campos separados por tabuladores: ruta, fecha de modificación, título (el
  primer «# » del cuerpo o, si no hay, el nombre del fichero) y description. La carpeta (por defecto <plans>) puede ser la de todos los
  proyectos o la de uno solo.
- chain: lista el plan y todos sus antecesores siguiendo sources, del
  primero de la cadena al pedido, con el mismo formato. Tras cada plan salen
  sus partes (plan-001.md, plan-002.md...), en orden. Las rutas de sources
  que no existen se avisan por stderr y salen con «FALTA» en la fecha.
- folders: escribe las carpetas de los planes y de la wiki, relativas a la
  raíz del repositorio, separadas por un tabulador.
- new: escribe la ruta, relativa a la raíz del repositorio, de la carpeta de
  un proyecto nuevo: <plans>/DDMM-slug, con el día y el mes de hoy. Si ya
  hay un proyecto de hoy con ese mismo slug, <plans>/DDMM-1-slug (o -2-, -3-...).

Las carpetas de formato anterior, AAAAMMDD-HHMMSS-slug y AAAA-MM-DD-slug,
se siguen reconociendo.

sources es una lista YAML con un `resource` por entrada. Un resource sin «/»
inicial es relativo a la carpeta del fichero que lo contiene; con «/» inicial,
a la raíz del repositorio; con esquema (https:...) es una URL y no se sigue.

    sources:
      - resource: analisis.md
      - resource: /wiki/features/expense/index.md
"""
import json
import os
import re
import sys
from datetime import datetime

# Nombre de la carpeta de un proyecto: DDMM-slug (o los antiguos AAAAMMDD-HHMMSS-slug y AAAA-MM-DD-slug).
PROJECT_FOLDER = r"(\d{4}|\d{8}-\d{6}|\d{4}-\d{2}-\d{2})-[a-z0-9]+(-[a-z0-9]+)*"
PROJECT = re.compile("^" + PROJECT_FOLDER + "$")
RESOURCE = re.compile(r"^\s*(?:-\s*)?resource\s*:\s*(.*)$")
URL = re.compile(r"^[A-Za-z][A-Za-z0-9+.-]*:")


def unquote(value):
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1]
    return value


def front_matter(path):
    """Devuelve el diccionario de la cabecera YAML: las claves simples y, en
    «sources», la lista de los resource de sus entradas."""
    try:
        with open(path, encoding="utf-8") as f:
            lines = f.read().splitlines()
    except OSError:
        lines = []
    data = {"sources": []}
    if not lines or lines[0].strip() != "---":
        return data
    key = None
    for line in lines[1:]:
        if line.strip() == "---":
            break
        m = re.match(r"^([A-Za-z_][\w-]*)\s*:\s*(.*)$", line)
        if m:
            key = m.group(1)
            if key != "sources":
                data[key] = unquote(m.group(2))
        elif key == "sources":
            m = RESOURCE.match(line)
            if m and unquote(m.group(1)):
                data["sources"].append(unquote(m.group(1)))
    return data


CONFIG = "agents.config.json"


def repository_root(start=None):
    """La raíz del repositorio: la primera carpeta, subiendo desde «start» (por
    defecto la actual), que tiene agents.config.json o .git. Si no hay ninguna,
    la carpeta actual."""
    current = os.path.abspath(start or os.getcwd())
    while True:
        if os.path.isfile(os.path.join(current, CONFIG)) or os.path.exists(os.path.join(current, ".git")):
            return current
        if current == os.path.dirname(current):
            return os.getcwd()
        current = os.path.dirname(current)


def config(key, root):
    """El valor de texto de «key» en el agents.config.json de «root». Si el
    fichero o la clave no existen, para con un error."""
    try:
        with open(os.path.join(root, CONFIG), encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        data = {}
    value = data.get(key) if isinstance(data, dict) else None
    value = value.strip().strip("/") if isinstance(value, str) else ""
    if not value:
        sys.exit(f"Falta la entrada «{key}» en {os.path.join(root, CONFIG)}")
    return value


def sources(path, root):
    """Rutas absolutas de los ficheros que nombra el sources de un fichero."""
    paths = []
    for ref in front_matter(path).get("sources", []):
        if URL.match(ref):
            continue
        base = root if ref.startswith("/") else os.path.dirname(os.path.abspath(path))
        paths.append(os.path.normpath(os.path.join(base, ref.lstrip("/"))))
    return paths


def project_folder(path):
    """La carpeta DDMM-slug (o de formato anterior) que contiene el fichero (o su carpeta)."""
    d = os.path.dirname(os.path.abspath(path))
    current = d
    while current != os.path.dirname(current):
        if PROJECT.match(os.path.basename(current)):
            return current
        current = os.path.dirname(current)
    return d


PART = re.compile(r"^(.+)-\d{3}\.md$")


def is_part(path):
    """Si el fichero es una parte de un plan: se llama como un plan de su misma
    carpeta seguido de un guion y tres cifras (tareas-001.md junto a tareas.md)."""
    m = PART.match(os.path.basename(path))
    return bool(m) and os.path.isfile(os.path.join(os.path.dirname(path), m.group(1) + ".md"))


def parts(path):
    """Las partes de un plan (plan-001.md, plan-002.md...), en orden."""
    folder = os.path.dirname(os.path.abspath(path))
    base = os.path.splitext(os.path.basename(path))[0]
    pattern = re.compile(re.escape(base) + r"-\d{3}\.md$")
    return [os.path.join(folder, n) for n in sorted(os.listdir(folder))
            if pattern.match(n) and os.path.isfile(os.path.join(folder, n))]


def root_plans(project):
    """Los planes del proyecto: los .md de su raíz que no son partes de otro
    (los de las subcarpetas son anexos)."""
    return [p for p in (os.path.join(project, n) for n in sorted(os.listdir(project)))
            if p.endswith(".md") and os.path.isfile(p) and not is_part(p)]


def title(path):
    """El primer encabezado «# » del cuerpo (tras la cabecera YAML) o, si no
    hay, el nombre del fichero sin .md."""
    try:
        with open(path, encoding="utf-8") as f:
            lines = f.read().splitlines()
    except OSError:
        lines = []
    start = 0
    if lines and lines[0].strip() == "---":
        for i, l in enumerate(lines[1:], 1):
            if l.strip() == "---":
                start = i + 1
                break
    for l in lines[start:]:
        m = re.match(r"^#\s+(.*?)\s*#*\s*$", l)
        if m and m.group(1):
            return m.group(1)
    return os.path.splitext(os.path.basename(path))[0]


def referenced(project):
    """Rutas absolutas que nombra algún sources del proyecto (planes y anexos)."""
    used = set()
    for folder, _, files in os.walk(project):
        for n in files:
            if n.endswith(".md"):
                used.update(sources(os.path.join(folder, n), repository_root(project)))
    return used


def line(path, date=None):
    if date is not None:
        return "\t".join([os.path.relpath(path), date, "", ""])
    date = datetime.fromtimestamp(os.path.getmtime(path)).strftime("%Y-%m-%d %H:%M")
    return "\t".join([os.path.relpath(path), date,
                      title(path), front_matter(path).get("description", "")])


def leaves(folder):
    folder = os.path.abspath(folder)
    if not os.path.isdir(folder):
        sys.exit(f"No existe la carpeta {folder}")
    if PROJECT.match(os.path.basename(folder)):
        projects = [folder]
    else:
        projects = [os.path.join(folder, n) for n in os.listdir(folder)
                    if os.path.isdir(os.path.join(folder, n))]
    result = []
    for p in projects:
        used = referenced(p)
        result += [r for r in root_plans(p) if os.path.normpath(r) not in used]
    result.sort(key=os.path.getmtime, reverse=True)
    for r in result:
        print(line(r))


def chain(path):
    if not os.path.isfile(path):
        sys.exit(f"No existe el plan {path}")
    root = repository_root(project_folder(path))
    order, seen = [], set()

    def visit(p):
        p = os.path.normpath(os.path.abspath(p))
        if p in seen:
            return
        seen.add(p)
        if not os.path.isfile(p):
            print(f"Aviso: sources apunta a {os.path.relpath(p)}, que no existe",
                  file=sys.stderr)
            order.append((p, "FALTA"))
            return
        for ref in sources(p, root):
            visit(ref)
        order.append((p, None))
        if not is_part(p):
            for part in parts(p):
                if os.path.normpath(part) not in seen:
                    seen.add(os.path.normpath(part))
                    order.append((part, None))

    visit(path)
    for p, date in order:
        print(line(p, date))


def new(slug):
    """DDMM-slug; si ya hay otro proyecto de hoy con ese slug, DDMM-1-slug,
    DDMM-2-slug... (el primero libre)."""
    root = repository_root()
    plans = config("plans", root)
    day = f"{datetime.now():%d%m}"
    folder = os.path.join(root, plans)
    taken = set(os.listdir(folder)) if os.path.isdir(folder) else set()
    name = f"{day}-{slug}"
    n = 0
    while name in taken:
        n += 1
        name = f"{day}-{n}-{slug}"
    if not PROJECT.match(name):
        sys.exit(f"Slug no válido: {slug} (minúsculas, cifras y guiones, sin tildes)")
    print(plans + "/" + name)


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "leaves" and len(sys.argv) <= 3:
        root = repository_root()
        leaves(sys.argv[2] if len(sys.argv) == 3 else os.path.join(root, config("plans", root)))
    elif len(sys.argv) == 3 and sys.argv[1] == "chain":
        chain(sys.argv[2])
    elif len(sys.argv) == 2 and sys.argv[1] == "folders":
        root = repository_root()
        print(config("plans", root) + "\t" + config("wiki", root))
    elif len(sys.argv) == 3 and sys.argv[1] == "new":
        new(sys.argv[2])
    else:
        sys.exit(__doc__)
