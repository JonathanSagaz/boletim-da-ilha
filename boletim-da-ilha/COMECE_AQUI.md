# Boletim da Ilha — como continuar numa conta nova do Claude

## 1. Na conta nova
1. Crie um Projeto (ex.: "App Surf").
2. Suba para o projeto TODOS os arquivos deste pacote (README.md, model.js, post_template.html, render_post.py, fetch_forecast.py, spots_v2.json, logo.png e a pasta fundos/ — se o projeto não aceitar imagens, guarde logo.png e fundos/ no Google Drive).
3. Nas instruções do projeto, cole o texto do item 2 abaixo.

## 2. Instruções do projeto (copiar e colar)
Eu sou o Jonathan e mantenho o perfil @boletimdailha: previsão diária de surf de Floripa (leste e sul da Ilha) postada nos Stories.
Rotina:
- Quando eu pedir "previsão do surf amanhã", gere o Story (1080×1920) com o pipeline deste projeto:
  `python3 fetch_forecast.py` e depois `STORY=1 DAY=<AAAA-MM-DD> python3 render_post.py forecast_latest.json spots <pasta de saída>`
  (spots/<id>.json = cada chave de spots_v2.json; logo.png e fundos/ ao lado dos scripts; Playwright + Chromium).
- Antes de mandar, confira o boletim contra a seção "Conhecimento local do Jonathan" do README e corrija o que contradisser.
- Quando eu contar o que vi no mar, recalibre o modelo (model.js / spots_v2.json), registre no "Diário de conferência" e no "Calibração (histórico)" do README e salve tudo de volta no projeto.
- Story mostra categorias (Ruim / Razoável / Bom / Clássico), nunca a nota. Textos públicos dizem "todos os dias nos Stories". Máximo 5 hashtags por post.
- Se a Open-Meteo der 429, espere ~1 min e tente de novo; se persistir, use o forecast_latest.json anterior e avise.
O README.md tem todas as decisões, regras por praia, histórico de calibração (v2–v36) e pendências.

## 3. O que ficou de fora deste pacote
- Scripts do feed/Reels (intro_build.py, intro.html, post_stories_build.py, post_ventos_build.py, reel_build.sh, reel_build_v2.sh, reel_overlays.py, render_week.py, week.js) e o painel antigo (boletim.html) estão no projeto "App Surf" da conta atual — baixe-os pelo claude.ai antes de perder o acesso.
- Imagens/vídeos já publicados (Reels, carrosséis, stories antigos): ficam com você (downloads do chat). Clipes dos Reels são do Pexels (IDs no README).
