#!/usr/bin/env bash
# Lo que mira el botón "Publicar en npm" antes de publicar (.github/workflows/publish.yml): que sea
# main, que la versión no esté ya en npm y que el CI de ese commit haya terminado bien. El CI prueba
# además las historias en tres navegadores, que `npm publish` no repite.
# Usa VERSION, GH_TOKEN y las variables de GitHub Actions. No publica nada.
set -euo pipefail

frenar() {
  echo "::error::No se publica: $1"
  echo "**No se publica:** $1" >> "$GITHUB_STEP_SUMMARY"
  exit 1
}

[ "$GITHUB_REF" = "refs/heads/main" ] || frenar "hay que elegir la rama main."

# Se consulta el registro directo: `npm view` da el mismo error para "no existe" y para "no hay red".
estado="$(curl -s -o /dev/null -w '%{http_code}' "https://registry.npmjs.org/farol-ui/$VERSION")" || true
case "$estado" in
  200) frenar "la $VERSION ya está en npm. Falta subir la versión en package.json." ;;
  404) ;;
  *) frenar "npm no respondió (código $estado). Probar de nuevo en unos minutos." ;;
esac

ci="$(gh api "repos/$GITHUB_REPOSITORY/commits/$GITHUB_SHA/check-runs?check_name=verificar" \
  --jq '.check_runs[0] | .conclusion // .status // "sin correr"')"
case "$ci" in
  success) ;;
  queued | in_progress | waiting | pending) frenar "las pruebas de main todavía están corriendo. Probar de nuevo en unos minutos." ;;
  *) frenar "las pruebas de main no pasaron (estado: $ci)." ;;
esac

{
  echo "### farol-ui $VERSION"
  echo "Las pruebas de main pasaron y esta versión no está en npm. Cambios desde la última etiqueta:"
  echo
  ultima="$(git describe --tags --abbrev=0 --match 'v*' 2> /dev/null || true)"
  git log --format='- %s' "${ultima:+$ultima..}HEAD"
} >> "$GITHUB_STEP_SUMMARY"
