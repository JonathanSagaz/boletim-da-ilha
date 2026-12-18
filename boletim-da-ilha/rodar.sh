#!/usr/bin/env bash
# Gera o Story do Boletim da Ilha. Uso: bash rodar.sh [AAAA-MM-DD] (padrão: amanhã, horário de Brasília)
# Env opcionais repassados ao render: SCORE='{"campeche":4}' ou '{"pico":[nota,das,até]}', HERO='5h–11h · 16h–19h', HSCALE=0.5
set -u
cd "$(dirname "$0")"
DAY="${1:-$(TZ=America/Sao_Paulo date -d tomorrow +%F)}"
OUT="${OUT:-/mnt/user-data/outputs}"; mkdir -p "$OUT"
ok=0
for i in 1 2 3; do
  if python3 fetch_forecast.py >/tmp/fetch.log 2>&1; then ok=1; break; fi
  sleep $((30*i))
done
[ $ok = 1 ] && echo "PREVISAO: nova ($(head -c 40 forecast_latest.json | grep -o '20[0-9-]*T[0-9:]*'))" || echo "PREVISAO: FALHOU (Open-Meteo $(tail -1 /tmp/fetch.log | cut -c1-60)) — usando a anterior se existir"
[ -f forecast_latest.json ] || { echo "SEM PREVISAO"; exit 1; }
STORY=1 DAY="$DAY" python3 render_post.py forecast_latest.json spots "$OUT" | tail -1
echo "== notas $DAY (nota janela altura periodo dir vento) =="
node notas.js "$DAY" | sort -k2 -nr -t$'\t' | awk '{print}' | cut -c1-80 | sort -t' ' -k2 -rn
python3 - "$DAY" <<'EOF'
import json,sys
d=json.load(open('forecast_latest.json')); day=sys.argv[1]
print("== vento médio (3 modelos) km/h @ dir · rajada ==")
for i,t in enumerate(d['t']):
    if t.startswith(day) and int(t[11:13]) in (6,9,12,15,18):
        ss=[d['wind'][m]['s'][i] for m in d['wind'] if d['wind'][m]['s'][i] is not None]
        ds=[d['wind'][m]['d'][i] for m in d['wind'] if d['wind'][m]['d'][i] is not None]
        gs=[d['wind'][m]['g'][i] for m in d['wind'] if d['wind'][m]['g'][i] is not None]
        print(t[11:16], round(sum(ss)/len(ss)*1.852), "km/h @", ds, "· rajada", round(max(gs)*1.852))
EOF
