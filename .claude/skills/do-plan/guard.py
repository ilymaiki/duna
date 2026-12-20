#!/usr/bin/env python3
"""Hook PreToolUse de la skill /do-plan: impide modificar nada mientras se planifica.

Lo lanza Claude Code solo, desde el frontmatter de SKILL.md, mientras la skill
está activa. Recibe por stdin el JSON de la llamada a la herramienta. Sale con
código 2 (y el motivo en stderr) para denegarla y con 0 para dejarla pasar.
Solo necesita python3, sin dependencias.

- Edit, Write: solo sobre los planes de un proyecto
  (<plans>/DDMM-slug/*.md) y sus anexos
  (<plans>/DDMM-slug/<plan>/...). <plans> es la entrada «plans» del
  agents.config.json de la raíz del repositorio.
- NotebookEdit: siempre denegado.
- Bash: deniega las órdenes que modifican ficheros o git y las que casen con
  alguna expresión regular de $CLAUDE_PROJECT_DIR/.claude/do-plan-forbidden.txt
  (una por línea; las líneas vacías y las que empiezan por # se ignoran). Ahí
  pone cada proyecto lo suyo, como los métodos de una API que escriben.
"""
import json
import os
import re
import sys

from plans import PROJECT_FOLDER, config, repository_root

PLAN = re.compile(PROJECT_FOLDER + r"/"
                  r"([A-Za-z0-9-]+\.md|[a-z0-9-]+/[^\0]+)$")

FORBIDDEN_BASH = [
    (r"(^|[\s;&|(`])(rm|rmdir|mv|cp|touch|mkdir|ln|chmod|chown|truncate|dd|install|rsync|shred|unlink|patch)\s",
     "orden que crea, borra o modifica ficheros"),
    (r"\b(sed|perl)\s+(-[a-zA-Z]*\s+)*-[a-zA-Z]*i", "edición in situ (-i)"),
    (r"(^|[\s;&|(`])tee\s", "tee escribe en ficheros"),
    (r"\bgit\s+(-C\s+\S+\s+)?(add|commit|push|pull|reset|checkout|switch|restore|stash|rebase|merge|"
     r"cherry-pick|revert|clean|rm|mv|tag|branch\s+-[dDmM]|init|clone|worktree|apply|am|config)\b",
     "orden de git que modifica el repositorio"),
    (r"\b(npm|pnpm|yarn|pip|pip3|uv|apt|apt-get|cargo|gem)\s+(install|add|remove|uninstall|update|upgrade)\b",
     "instalación o desinstalación de paquetes"),
]

REDIRECTION = re.compile(r"(?<![<>=-])\d*(>>?|>\|)\s*(&?[^\s;|&)]*)")


ROOT = repository_root(os.environ.get("CLAUDE_PROJECT_DIR") or None)
PLANS = config("plans", ROOT)


def is_plan(path):
    """Si la ruta (absoluta o relativa a la raíz) es un plan o un anexo de <plans>."""
    if not path:
        return False
    unified = path.replace("\\", "/")
    if "/../" in unified or unified.endswith("/.."):
        return False
    try:
        relative = os.path.relpath(os.path.normpath(os.path.join(ROOT, path)), ROOT)
    except ValueError:  # Windows: otra unidad que la del repositorio
        return False
    relative = relative.replace(os.sep, "/")
    prefix = PLANS + "/"
    return relative.startswith(prefix) and bool(PLAN.fullmatch(relative[len(prefix):]))


def deny(reason):
    print(f"/do-plan está en modo solo lectura: {reason}. "
          "No se modifica nada hasta que el usuario lo diga; "
          f"lo único que se puede escribir son los planes de {PLANS}/DDMM-slug/ "
          "(<plan>.md y sus anexos en <plan>/), "
          "cuando el usuario haya aceptado guardarlo.", file=sys.stderr)
    sys.exit(2)


def project_forbidden():
    path = os.path.join(os.environ.get("CLAUDE_PROJECT_DIR", "."), ".claude", "do-plan-forbidden.txt")
    try:
        with open(path, encoding="utf-8") as f:
            lines = [l.strip() for l in f]
    except FileNotFoundError:
        return []
    return [(l, f"orden prohibida por .claude/do-plan-forbidden.txt ({l})")
            for l in lines if l and not l.startswith("#")]


data = json.load(sys.stdin)
tool = data.get("tool_name", "")
tool_input = data.get("tool_input", {}) or {}

if tool in ("Edit", "Write"):
    path = tool_input.get("file_path", "")
    if not is_plan(path):
        deny(f"{tool} sobre {path or '(sin ruta)'}")
elif tool == "NotebookEdit":
    deny("NotebookEdit")
elif tool == "Bash":
    command = tool_input.get("command", "")
    for pattern, reason in FORBIDDEN_BASH + project_forbidden():
        if re.search(pattern, command):
            deny(reason)
    for m in REDIRECTION.finditer(command):
        target = m.group(2)
        if target.startswith("&") or target == "/dev/null":
            continue
        deny(f"redirección a fichero ({m.group(0).strip()})")

sys.exit(0)
