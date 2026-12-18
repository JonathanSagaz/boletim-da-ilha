# Boletim Sul da Ilha (App Surf)

Painel interno de previsão de surf, Florianópolis (leste e sul da ilha).

- Painel (artifact): https://claude.ai/artifact/9pbHU8rUk5dGiE9iFaEbWs
- Banco do painel: forecast/latest (previsão bruta), archive/<data> (dia arquivado), spots/<id> (geografia e regras de cada pico), readings/<data>_<pico> (nota do Jonathan e nota do sistema na hora), settings/global (pesos).
- Coleta: tarefa agendada "Boletim Sul da Ilha – coleta", 5h45 (Brasília), roda claude/surf/fetch_forecast.py e só atualiza o painel. Em 11/10 estava DESLIGADA (a rodada de 11/10 ficou ~12 h esperando aprovação). Não gera post.
- Fontes (gratuitas, Open-Meteo): ondas GFS-Wave, MeteoFrance MFWAM, ECMWF WAM num ponto offshore (-27.80, -48.40); vento ECMWF IFS, GFS, ICON em (-27.72, -48.49); maré sea_level_height_msl. Para recalcular dias passados: adicionar `&past_days=6` nas 3 URLs do fetch. A Open-Meteo às vezes devolve 429 (limite de acessos) — esperar ~1 min e tentar de novo; se persistir, usar o `forecast_latest.json` anterior (cobre 5 dias) e avisar.

## Restaurar o ambiente (se a pasta local sumir — aconteceu em 25/11)

1. `model.js`, `post_template.html`, `render_post.py`, `fetch_forecast.py`, `spots_v2.json` vêm do projeto (claude/surf/). As praias: `spots/<id>.json` = cada chave de `spots_v2.json`.
2. `logo.png` = `/mnt/user-data/outputs/logo_selo.png` (selo 1254×1254).
3. Fotos de fundo: baixar os IDs Unsplash abaixo em `fundos/pequeno|medio|grande`.

## Rotina diária (tarefa agendada, desde 16/12)

- Tarefa "Boletim da Ilha – previsão diária", todo dia às 13h57 (Brasília), sessão nova na nuvem, com aviso no celular.
- Pra gastar pouco: a tarefa NÃO lê o código. Ela baixa o pacote `claude/surf/rotina_bundle.b64.txt` (zip em base64: código, praias, logo, fundos, `rodar.sh`, `notas.js`, `REGRAS.md`), descompacta e roda `bash boletim/rodar.sh`. Confere as notas contra `REGRAS.md` e manda a imagem + resumo curto, sem abrir o PNG.
- **Sempre que mudar model.js, spots_v2.json, post_template.html, render_post.py ou as regras: regerar o pacote** (zip da pasta `boletim/` com os arquivos atualizados + `rodar.sh`, `notas.js`, `REGRAS.md`; `base64 -w 0`) e salvar de novo em `claude/surf/rotina_bundle.b64.txt`. Senão a tarefa roda com a versão velha.

## Instagram — decisões (out–nov/2026)

- Perfil: **@boletimdailha** (ainda não aberto em 09/11).
- Story postado à noite com a previsão do dia seguinte (gerar com `DAY=<amanhã>`), mas os textos públicos dizem só **"todos os dias nos Stories"** (sem "de manhã" nem "toda noite" — Jonathan prefere genérico).
- Boletim diário SÓ nos Stories, 1 tela (sem o "pico a pico"). Feed MVP pronto: Reel (v1 e v2), carrossel de apresentação (3 slides), post único "O boletim sai todo dia nos Stories" e carrossel "Guia dos ventos" (4 slides, pensado pra compartilhamento). Ordem de publicação: post Stories → apresentação → guia dos ventos → Reel.
- Legendas: **no máximo 5 hashtags por post** (padrão: #surf #floripa #surffloripa #ilhadamagia #previsaodesurf).
- Reel: legenda curta serve pro orgânico e pro impulsionamento ("Chega de abrir 3 apps pra decidir onde surfar… Todos os dias nos Stories… Segue @boletimdailha"). Impulsionar só depois de 1–2 semanas de Stories diários (com Destaques); objetivo "Visitas ao perfil", Floripa ~30 km, ~R$ 15/dia por 7 dias; dá pra testar v1 × v2.
- Logo: o selo gerado no ChatGPT (onda + Ilha do Campeche + costão, faixa "BOLETIM DA ILHA", "SURF REPORT • FLORIANÓPOLIS"). Usar o logo inteiro, sem recorte. Foto de perfil = selo sobre fundo branco com margem. `logo.png` local é esse selo (cópia em `/mnt/user-data/outputs/logo_selo.png`).

## Gerar o boletim (Story)

- `STORY=1 DAY=AAAA-MM-DD python3 render_post.py forecast_latest.json spots <saída>` → `boletim_story_<data>_1.png` (1080×1920). Sem `STORY` gera o formato feed 1080×1350 (2 slides). `HSCALE=<fator>` ajusta à mão o tamanho de todas as praias. Jonathan às vezes pede só o texto (resumo) em vez da imagem. Dia passado: usar o `forecast_latest.json` emitido antes (é o que teria saído no boletim).
- Story: conteúdo centralizado (zoom 1,15), sem rodapé, data embaixo do logo (à esquerda, longe dos ícones do Instagram), margens laterais maiores.
- Tela: cabeçalho (logo + data); MELHOR HORÁRIO (ou "Condição do dia · Mar fraco" quando nenhuma praia entra); Ondas (só a altura) / Ondulação / Maré; Manhã (5h–12h) e Tarde (12h–19h) com selo "SURF <categoria>" e vento; Melhores praias = categoria "Bom" (≥ 5), completada com "Razoável" dentro do Melhor horário (número par de cards; até 4 com a seção "Bom pra aprender", senão até 6). Dia fraco: "Dia fraco · melhor(es) opção(ões)" com até 4 "Razoável" (≥ 3,5); sem nada, "Mar sem condições boas em nenhuma praia".
- Categorias (sem nota na tela): Ruim (< 3,5), Razoável (3,5–5), Bom (5–8,5), Clássico (≥ 8,5), pela nota arredondada.
- Seção "Bom pra aprender": até 2 praias `beginner` (prioridade Matadeiro/Barra = 2, Armação/Ingleses = 1) com onda 0,2–0,75 m, período < 10 s, vento ≤ 12 km/h efetivo e terral/calmo/abrigado, nota ≥ 3,5 e janela dentro do Melhor horário; caixa única com os nomes + "onda pequena e vento terral".
- Card de VENTO (Manhã/Tarde): só a direção/quadrante ("Sudoeste virando sul-sudeste", "Fraco e variável"), NUNCA "terral" — terral/lateral/maral depende da praia e aparece só nos cards das praias (Jonathan, 09/11).
- Intensidade do vento nos cards: fraco (< 10 km/h efetivo), "fraco a moderado" (médio < 10 km/h mas rajadas levam o efetivo a 10–25), moderado, forte (> 25).
- Bolinha do vento nas praias: verde = terral, ou lateral que não atrapalha (`okWind` com vento fraco); amarela = lateral; vermelha = maral.
- Melhor horário: em torno do pico da melhor praia de cada hora, corte = pico − 0,5 (mín. 4). Chip mostra o horário da praia quando fica fora do Melhor horário.
- **Variar SEMPRE a foto de fundo** (pedido do Jonathan, 11/12) — nunca repetir a mesma foto-base em dias seguidos.
- Fotos de fundo combinam com o tamanho do mar (maior altura da melhor janela): `fundos/pequeno` (≤ 0,5 m), `fundos/medio` (≤ 1,0 m), `fundos/grande` (> 1,0 m); dentro da categoria alterna por dia. IDs Unsplash (baixar `https://images.unsplash.com/photo-<id>?w=1400&q=80`):
  - pequeno: 1415931633537-351070d20b81, 1500375592092-40eb2168fd21, 1509914398892-963f53e6e2f1, 1520443240718-fce21901db79, 1531722569936-825d3dd91b15
  - medio: 1455729552865-3658a5d39692, 1505459668311-8dfac7952bf0
  - grande: 1502680390469-be75c86b636f, 1530870110042-98b2cb110834
  - Faltam mais fotos de mar médio e grande. Não usar fotos de terceiros do Pinterest/Instagram.

## Outros materiais

- Apresentação: `intro.html` + `intro_build.py` (3 slides 4:5).
- Post "O boletim sai todo dia nos Stories": `post_stories_build.py` (usa o Story de 27/10, dia bom).
- Guia dos ventos: `post_ventos_build.py` (4 slides 4:5): capa "Guia dos ventos da Ilha"; "Qual praia funciona com cada vento" (lista do Jonathan: Sul → Matadeiro, Barra da Lagoa, Armação, Ingleses; Norte → Campeche, Joaquina, Morro das Pedras, Rio Tavares, Moçambique, Praia Mole; Nordeste → Açores; Oeste → toda a costa leste); "Terral, lateral e maral"; "Conhece alguém que sempre vai na praia errada?" (manda / salva / segue). Obs.: Açores e Moçambique ainda não estão no modelo.
- Card "Previsão da semana" (Story): `week.js` (gera week_data.json a partir de forecast_week.json, 7 dias) + `render_week.py`. Nota do dia = média das 3 melhores horas seguidas.
- Reel v1 (15 s): `reel_build.sh` + `reel_overlays.py`. Clipes do Pexels: 32889385, 8494850, 15713338 (Joaquina drone), 9817574, 13299018. Card = Story de 09/11. Final "Previsão de surf todos os dias nos Stories" + "Siga @boletimdailha". Arquivo `reel_boletim.mp4`.
- Reel v2 (15 s, mesmo roteiro/overlays, outros clipes): `reel_build_v2.sh`. Clipes: 12917789 (drone onda quebrando; também fundo do boletim), 13299051 (costão de Floripa com barcos), 10204834 (praia com pedra e ilha), 20416505 (praia de manhã com morro, final escurecido). Arquivo `reel_boletim_v2.mp4`.
- Kling (IA de vídeo): 1 clipe gerado; plano grátis tem marca d'água → preferir vídeo real.
- Anonimato do perfil (pergunta do Jonathan, 11/11): Instagram não mostra o dono; riscos são sugestão pra contatos (usar e-mail separado e desligar "Sugerir conta"), mesma Central de Contas, seguir amigos primeiro. Jonathan ainda não decidiu se aparece ou fica anônimo.

## Conhecimento local do Jonathan (SEMPRE conferir antes de mandar o boletim)

Regras de pico que o Jonathan já deu. Se o boletim contradisser alguma delas, corrigir antes de enviar.

- **Geral:** vento moderado balança o mar mesmo onde é terral/abrigado. A janela de terral da manhã quase sempre é a melhor. Vento oeste é terral pra costa leste. Nordeste (mesmo norte-nordeste) não fica bom em nenhuma das praias do boletim, principalmente moderado.
- **Morro das Pedras:** pega quase tudo de leste a sul; leste/leste-nordeste chega ~1 m. **Vento norte é BOM, mesmo moderado** (nunca deixar como Razoável por causa do norte). Sudeste estraga; nordeste ruim.
- **Matadeiro:** vento sul funciona (abrigado/terral). **Vento norte/nordeste deixa balançado, RUIM, ainda mais moderado.** Bom pra aprender com onda pequena e vento fraco.
- **Barra da Lagoa:** sul funciona; norte/nordeste NÃO é terral lá (não pôr na lista nem no "Bom pra aprender" em dia de norte).
- **Ingleses:** sul funciona; nordeste é maral direto.
- **Armação:** a ponta segura o sul, mas com sul moderado a água fica crespa mesmo assim.
- **Campeche (e Lomba do Sabão):** com leste puro o Campeche CENTRAL (de frente pra Ilha do Campeche) fica bem pequeno/quase flat — a ilha segura a ondulação (Jonathan, 11/11 e 19/11); com sudeste junto entra ~0,5 m. Com sudeste a onda pode vir cheia/fechando. Norte até ~15 km/h é BOM (19/11); norte mais forte (~17 km/h, rajada 40) fica razoável (18/11). Nordeste ruim.
- **Açores e Naufragados (sul):** nordeste é terral; com ondulação de sul-sudeste e nordeste, Açores fica razoável a bom e Naufragados bom (08/12). Campeche com nordeste ~10–17 km/h e sul-sudeste: razoável a ruim (08/12).
- **Joaquina, Praia Mole, Campeche, Morro:** vento norte/noroeste é meio terral (19/11).
- **Joaquina, Praia Mole, Novo Campeche:** norte fraco não atrapalha; norte moderado ainda dá condição boa/razoável (praias com costão protegendo do norte ficam melhores — falta saber quais cantos). Nordeste/leste-nordeste é maral. Sul/sudeste estraga.

## Diário de conferência (Jonathan no mar × modelo)

| Data | Pico / horário | O que o Jonathan viu | Modelo (recalculado) | Leitura |
|---|---|---|---|---|
| 31/10 (sáb) | Matadeiro, 7h30–9h | Séries de ~0,5 m bem demoradas; comuns ~0,25 m, também espaçadas; textura boa; vento BEM TERRAL | Antes da v13: Matadeiro 5,4 (8h–9h), "maral fraco". Depois: 5,9 (8h–10h), "terral fraco" | Horário e tamanho bateram. Modelos erraram a direção do vento fraco da manhã → v13. |
| 03/11 (ter) | Morro, Lomba do Sabão (Campeche), Matadeiro | Vento bem fraco de manhã (terral); Morro ~0,68 m "valendo a queda"; Lomba do Sabão ~0,5 m; surf cedo, antes do vento sul; depois só o Matadeiro, encaixado com o leste | Antes da v14: Morro 2,2 (0,30 m), Campeche 2,0 (0,35 m). Depois: Morro 4,7 (0,50 m), Campeche 3,1 (0,47 m), Matadeiro 6,8 o dia todo | Leste (~78°) subestimado no Morro e no Campeche → v14. |
| 04/11 (qua) | Leste da ilha | Tamanho e ondulação certos (leste 0,5–0,6 m, 7 s). Bom no Morro, Joaquina, Praia Mole, Novo Campeche. Vento norte NÃO funciona no Matadeiro. Campeche central e Lomba do Sabão < 0,5 m. Norte fraco não estraga Joaquina/Mole/Novo Campeche/Morro. Tarde Regular/Ruim | Depois da v17: Joaquina 6,7, Mole 6,7, Novo Campeche 6,7, Morro 6,6 (5h–9h); Matadeiro 2,5; Campeche 2,3; Tarde Regular | → v15, v16, v17. Obs. (12/11): com os dados recalculados atuais o Morro dá 3,8 em 04/11 — conferir. |
| 05/11 (qui) | Previsão (gráficos) | Melhor horário 6h–10h; vento sul e ondulação de leste; pouca energia, no máx. ~0,30 m; ideal pra aprender | Depois da v18: 6h–10h, ondas 0,3–0,4 m, "Dia fraco · bom pra aprender" com Matadeiro 4,3 | Rajada forte não pesava → v18. |
| 06/11 (sex) | Campeche, Morro, Joaquina, Praia Mole | Boas ondas até 10h, ~0,5–0,75 m (sul-sudeste curto, 6–7 s); depois maral leste-nordeste. Matadeiro e Barra seguem bons pra aprender | Depois da v19: 5h–10h; Morro 6,3, Mole/Novo Campeche/Joaquina 6,1, Campeche 5,9 | → v19, v20. |
| 09/11 (seg) | (previsão) | Jonathan questionou "Terral até 10h" no card | Terral só no Matadeiro/Barra, lateral→maral no Campeche/leste | Card de vento passa a mostrar só a direção (v20). |
| 10/11 (ter) | Lomba do Sabão (Campeche), manhã | ~0,5 m em média, séries eventuais perto de 1 m; ondas um pouco cheias e fechando na bancada; algumas abriam pros lados, mais rápidas; água clara e boa temperatura (ondulação sul/sudeste) | Campeche 7,8 (5h–10h), H 0,62–0,69 m, sudeste ~141°, 8 s, vento noroeste fraco (terral); maré baixa 8h13 | Tamanho bateu. Nota alta demais pra onda cheia/fechando — o modelo não mede formação da bancada. Aguardando nota do Jonathan. |
| 11/11 (qua) | Campeche, Morro, Barra | Com ondulação só de leste o Campeche fica quase flat (Ilha do Campeche segura); hoje tem um pouco de sudeste junto, então entra ~0,5 m e está bom. Morro beirando 1 m. Barra da Lagoa NÃO deveria estar na lista (vento norte) | Antes: Campeche 7,2 (0,61 m), Barra 5,6 na lista, Morro 7,3 (0,68 m). Depois: Campeche 6,2 (0,52 m); Barra 0,9 (fora); Morro (v23) 7,0 (1,05 m) | → v21, v22, v23. |
| 12/11 (qui) | Morro das Pedras | Morro estava bom, ~1 m (leste-nordeste ~76°, 6–7 s, vento norte fraco cedo) | Previsão de 11/11 8h (Open-Meteo deu 429 em 12/11). Antes: Morro 5,7 (0,47 m), 5º da lista. Depois da v23: Morro 7,4 (0,92 m), 1º da lista | Morro subestimado com leste em 2 dias seguidos → v23. |
| 14/11 (sáb) | Campeche, Morro | Vento OESTE até ~9h, depois sul/sudeste. Campeche 0,25–0,5 m (surfou). Morro até ~0,5 m | Previsão de 13/11: sudoeste fraco virando leste-nordeste; Campeche 0,40 m (4,0), Morro 0,75 m (6,0). Recalculado: oeste/sudoeste fraco cedo ✓; depois das 9h os 3 modelos deram leste/leste-nordeste ✗; Morro 0,93 m | Manhã terral bateu. A virada pra sul/sudeste não apareceu em nenhum modelo (erro de dado, não do pico). Campeche ok. Morro superestimado com leste puro (92–103°, 6,9 s) — contradiz a v23 (12/11 ~1 m com 76°). Sem ajuste: observar. |
| 15/11 (dom) | Geral | Mar um pouco menor que sábado, tamanho parecido; vento norte virando nordeste no fim da manhã | Recalculado: norte 9–19 km/h cedo virando nordeste ~12h ✓; costa leste boa só no fim da tarde | Vento bateu. |
| 16/11 (seg) | Matadeiro, Barra, Armação | 0,5–1 m, vento sul moderado/forte, mar balançando MESMO onde é terral; Armação (abrigada do sul) com textura crespa. "Nota muito boa, mas não tá assim na prática" | Média dos modelos ~8–12 km/h (ECMWF 13–17, rajada 26–35). Antes: Matadeiro 7,1, Barra 6,8, Ingleses 6,2. Depois da v24: 6,5 / 6,6 / 5,5 | Vento moderado só descontava acima de 20 km/h e o abrigo anulava quase tudo → v24. |
| 17/11 (ter) | Geral (previsão de manhã) | "Vento nordeste não fica bom em nenhum lugar que tu colocou, principalmente moderado" (NNE ~20°, 5–11 km/h com rajada 15–35, subindo) | Antes: Ingleses 7,2, Barra 7,1, Joaquina/Novo Campeche 7,0, Mole/Morro/Campeche 6,9 (5h–8h). Depois da v25: nenhuma ≥ 4; melhor Lagoinha do Leste 3,8 (Regular) | NNE caía no `okWind` (até 35°) e a brisa terral da madrugada virava "terral" na Barra/Ingleses/Matadeiro → v25. |
| 18/11 (qua) | (previsão) | "Vento norte moderado pela manhã pode ter condição razoável no Campeche, Morro, Joaquina e Mole, principalmente onde tem costão protegendo do vento" | Antes da v27: Campeche 3,3, Joaquina/Mole/Morro 3,1 (5h–7h). Depois: Campeche 4,6, Joaquina/Mole/Morro 4,5 (5h–11h) | → v27. Falta saber quais cantos têm costão protegendo do norte. |
| 19/11 (qui) | (previsão) | "Esses razoável podem ser até um bom… vento não parece muito forte, deve ter perto de 0,5, vai ter um treininho" (Mole/Joaquina 5,3, Morro 4,9 com norte ~13 km/h) | Antes: tudo "Razoável" (Bom ≥ 6), manhã Razoável, tarde Ruim. Depois da v29: Mole/Joaquina Bom, Morro/Matadeiro (15h–19h) Razoável, manhã Bom, tarde Razoável | → v29 (escala, não vento). |
| 19/11 (qui) | Morro, Matadeiro (previsão) | "Vento norte no Morro das Pedras fica até bom, não dá pra deixar como razoável. Matadeiro com vento norte fica balançado, ruim, ainda mais moderado. Tem que lembrar dessas coisas" | Antes: Morro 4,9 Razoável; Matadeiro Razoável 15h–19h e "Bom pra aprender". Depois da v30: Morro 5,4 Bom (1º); Matadeiro fora da lista e do "Bom pra aprender" | → v30 + seção "Conhecimento local". |
| 19/11 (qui) | Campeche, Barra (previsão) | "Coloca Campeche também" · "Barra da Lagoa com vento norte não é terral" | Antes: Campeche 3,5 fora da lista; Barra no "Bom pra aprender" (16h–19h, com sul). Depois da v31: Campeche 4,5 Razoável na lista; Barra fora | → v31. |
| 19/11 (qui) | Campeche (previsão) | "Campeche bom" (norte ~13 km/h, rajada ~28) | Antes: 4,5 Razoável. Depois da v32: 5,0 Bom | → v32. |
| 23/11 (seg) | (previsão) | "Eu colocaria pra amanhã no máximo 0,25 m" | Offshore ~1,0 m de leste, mas os modelos discordam no período (MF swell 5,3 s, GFS 8 s, EC só total 6,6 s). Modelo: 0,4–0,6 m na praia, Matadeiro 5,4 Bom. Story saiu com HSCALE=0,45 → 0,2 m, "Mar fraco", nenhuma praia | Story ajustado à mão; modelo só com v34 (pequena). Conferir no mar antes de calibrar de vez. |
| 27/11 (sex) | (previsão) | Jonathan: "vento norte/noroeste cedo até umas 10h, tamanho 1 a 1,5 m, de tarde vira pra nordeste moderado" — story refeito com o vento dele (`forecast_jonathan_1127.json`: 5h–10h 340°, 9 km/h, rajada 18). Resultado: Rio Tavares, Lagoinha, Solidão, Riozinho, Novo Campeche, Campeche Bom; Barra e Matadeiro fora (norte); 1,0–1,3 m | Swell de sul-sudeste ~1,8–2,1 m offshore, 10–12 s, vento oeste fraco cedo virando nordeste ~10h. Manhã Clássico (Barra 9,3, Rio Tavares 9,2, Riozinho/Lagoinha 8,8, Novo Campeche 8,5…), tarde Bom (Solidão/Pântano com nordeste terral) | Primeiro dia grande desde o início. Conferir: Barra "Clássico" com só ~0,7 m (sul contornando); Morro 1,7 m pode fechar. |
| 09/12 (qua) | (previsão) | "Com esse vento nordeste dá pra deixar o Campeche como razoável a ruim, e talvez razoável a bom Açores e bom Naufragados, juntando com essa ondulação de sul-sudeste" | Antes: só Solidão 4,1 e Lagoinha 3,9 (Razoável), Campeche 1,2. Depois da v37: Naufragados 5,4 Bom, Açores 4,7 Razoável, Solidão 4,1, Campeche Razoável (nota manual 4,0 via `SCORE`) | → v37. Campeche só no story do dia (regra do nordeste mantida). |
| 15/12 (ter) | (previsão) | "Manhã norte/noroeste, de tarde vira pra sul. Manhã bom no Morro, Joaquina, Novo Campeche; de tarde Matadeiro e Barra" | Modelo: Matadeiro 5,7 (17h–19h), Mole/Joaquina/Morro ~4,5 Razoável de manhã. Story ajustado à mão (v41): 5h–11h · 16h–19h, 5 praias Bom | Modelo subestima o leste com norte-noroeste fraco de manhã? Conferir. |

## Calibração (histórico)

- v2 (03/10): zonas de tamanho dos picos ×0,75; vento em km/h; >25 km/h prejudica qualquer direção; vento multiplica a nota.
- v3 (05/10): vento sul/sudeste estraga as praias viradas pro leste (`badWind`); sul funciona em Matadeiro, Armação, Ingleses e Barra da Lagoa (`goodWind`).
- v4 (06/10): vento em 3 tipos (terral/lateral/maral); período peso 0,25; Clássico ≥ 8,5.
- v5 (06/10): vento por média vetorial; `coastF(p) = clamp(0,2 + 0,04·p; 0,45; 0,8)`.
- v6 (06/10): faixas Ruim < 2, Regular < 4, Surfável < 6, Bom < 8,5, Clássico. Matadeiro exp. 0,9. Morro `badWind` [100°–165°].
- v7 (06/10): maré fora da ideal desconta menos. Leste + vento sul funcionam em Matadeiro (miolo [75°–170°]), Barra e Ingleses.
- v8 (07/10): pesos do vento iguais (ECMWF errou a manhã de 07/10).
- v9 (07/10): intensidade fraco < 10 km/h, moderado 10–25, forte > 25.
- v10 (11/10): vento fraco volta a pesar na direção; "variável" só < 3 km/h ou modelos discordando. Matadeiro `energyGate` sudeste {115°–165°, minPower 8 kW/m, floor 0,35}. Melhores praias só ≥ 5,5.
- v11: vento efetivo = max(médio, 0,45 × rajada).
- v12 (30/10): Matadeiro tamanho {min 0,25, ideal 0,45, max 1,3}; etiqueta "Bom pra aprender".
- v13 (01/11): brisa terral da manhã — até 9h, vento médio < 6 km/h conta como terral fraco em todos os picos (no cálculo da nota).
- v14 (03/11): ondulação de leste entra no Morro (miolo 80°–185°) e no Campeche (80°–170°). Matadeiro `goodWind` 145°–220°. Melhor horário com corte pico − 0,5.
- v15 (04/11): Matadeiro `badWind` [330°–60°]. Joaquina miolo 75°–165°, Praia Mole 70°–170°, Novo Campeche 75°–170°; tamanho ideal 0,6 m (min 0,3) em Joaquina, Mole, Novo Campeche e Morro; Mole e Novo Campeche exposição 0,95. Campeche `islandShadow` {55°–110°, ×0,8}.
- v16 (04/11): `okWind` [335°–35°] (norte) em Joaquina, Mole, Novo Campeche, Campeche, Riozinho, Rio Tavares e Morro. Rótulo "fraco a moderado".
- v17 (04/11): `okWind` só com vento efetivo < 10 km/h; norte ≥ 10 km/h nessas praias → nota do vento no máx. 0,5. Dia fraco: opções ordenadas pela nota.
- v18 (05/11): rajada forte pesa em qualquer pico: acima de 35 km/h, −3% por km/h (mín. ×0,55).
- v19 (06/11): `coastF` piso 0,5; período 6–7 s vale mais (6 s = 0,35, 7 s = 0,43, 8 s = 0,5); Campeche tamanho ideal 0,6 m e exposição 0,95; nordeste/leste-nordeste [30°–114°] é `badWind` em Joaquina, Mole, Novo Campeche, Campeche, Riozinho, Rio Tavares (Morro [30°–99°]); nos `badWind` o vento pesa a partir de 1 km/h.
- v20 (06–09/11): seção "Bom pra aprender" própria (prioridade Matadeiro/Barra; onda mín. 0,2 m). Card de vento só com a direção (sem "Terral até Xh").
- v21 (11/11): Campeche `islandShadow` {50°–115°, ×0,65} (era 55°–110° ×0,8). Leste puro: Campeche ~0,33 m; leste + sudeste: ~0,5 m (11/11: 6,2).
- v22 (11/11): Barra da Lagoa `badWind` [330°–60°] — vento norte/nordeste não funciona (como no Matadeiro). 11/11: 5,6 → 0,9.
- v23 (12/11): Morro das Pedras — miolo 65°–185° (era 80°–185°), janela 50°–215° (era 70°–215°), exposição 1,25 (era 1), tamanho {min 0,35, ideal 0,9, max 1,7} (era 0,3/0,6/1,35). Leste/leste-nordeste chega ~1 m lá e é bom. 11/11: 0,68 → 1,05 m (7,0); 12/11: 0,47 → 0,92 m (5,7 → 7,4); 27/10: 7,1 → 7,3; 31/10: 6,3.
- v24 (16/11): (1) força do vento = metade do caminho entre a média dos modelos e o modelo mais forte (velocidade e rajada); (2) vento moderado desconta a partir de 6 km/h efetivos (×0,65 em 20, ×0,55 em 25, cai até ×0,08 em 35) — antes só acima de 20, mesmo terral; (3) no desconto de força o abrigo (`shelter`) segura só metade (o mar chega mexido de fora); (4) Armação abrigo do sul ×0,7 (era ×0,45). 16/11: Matadeiro 7,1 → 6,5, Barra 6,8 → 6,6, Ingleses 6,2 → 5,5. 13/11 (previsão): Ingleses 6,3 → 5,9, Morro 5,8 → 4,8. 14/11 (previsão, vento fraco): quase sem mudança.
- v25 (17/11): norte que não atrapalha (`okWind`) só 335°–10° (era 335°–35°); nordeste `badWind` a partir de 10° (era 30°) em Joaquina, Mole, Novo Campeche, Campeche, Riozinho, Rio Tavares e Morro; Ingleses `badWind` [10°–100°]; brisa terral da madrugada (v13) só com rajada < 13 km/h e fora dos `badWind` do pico. 17/11: Ingleses 7,2 → < 2, Barra 7,1 → 2,5, leste 6,9–7,0 → 2,5.
- v27 (17/11): `okWindMod` 0,85 em Campeche, Morro, Joaquina e Mole — norte (335°–10°) moderado até 22 km/h efetivos vale 0,85 na direção (era no máx. 0,5). 18/11: Campeche 3,3 → 4,6, Joaquina/Mole/Morro 3,1 → 4,5. Novo Campeche, Riozinho e Rio Tavares ficam como antes.
- v28 (17/11): sem nota na tela — praias e Manhã/Tarde mostram só a categoria. A nota segue no modelo pra ordenar. Chip: nome + pílula colorida + vento.
- v29 (18/11): "Bom" a partir de 5 (era 6): Ruim < 3,5, Razoável 3,5–5, Bom 5–8,5, Clássico ≥ 8,5. Lista "Melhores praias" = Bom (≥ 5), completada com Razoável. Selo Manhã/Tarde = média das 3 melhores horas da melhor praia de cada hora (todas as praias). Chip mostra o horário da praia quando fica fora do "Melhor horário".
- v30 (18/11): Morro `goodWind` [330°–10°] (norte bom, mesmo moderado). Lista: o complemento "Razoável" só entra se a praia funcionar dentro do Melhor horário. "Bom pra aprender" só com vento ≤ 12 km/h efetivo (era 22).
- v31 (18/11): Campeche tamanho {min 0,25, ideal 0,5} (era 0,3/0,6). Complemento da lista = qualquer Razoável (≥ 3,5) dentro do Melhor horário; número par de cards. "Bom pra aprender" só com praias que funcionam dentro do Melhor horário.
- v32 (18/11): nos picos com `okWindMod` (Campeche, Morro, Joaquina, Mole) norte até 15 km/h efetivos vale 1,0 na direção (bom); 15–22 km/h vale 0,85 (razoável). Categoria usa a nota arredondada (4,97 → 5,0 → Bom).
- v33 (18/11): nos picos com `okWindMod`, norte/noroeste (330°–360°) até 15 km/h aparece como "terral" (bolinha verde) — Jonathan: "vai tá meio terral nessas praias".
- v34 (22/11): período curto chega menor: `coastF` abaixo de 6 s = 0,5 − 0,12·(6 − p) (mín. 0,2; antes piso 0,5); mar de vento (`ww`) com < 4 s não conta. Efeito pequeno em 23/11 (0,39 → 0,37 m no Matadeiro). Novo: `HSCALE=<fator>` no render_post.py. Story sem nenhuma praia mostra "Condição do dia · Mar fraco".
- v35 (24–26/11): "Bom pra aprender" só com nota ≥ 3,5 (Razoável) e período < 10 s (swell longo tem série forte — 27/11 a Barra/Ingleses entravam com swell de 12 s).
- v36 (26/11): norte/noroeste fraco (< 10 km/h) também vira "terral" nos picos com `okWindMod` (antes só 10–15 km/h); `inArc` com tolerância de arredondamento (334,9999° caía fora de [335°, 10°]).
- v37 (08/12): novos picos **Açores** (virada 165°, janela 110°–240°, miolo 140°–205°, terral 345°, exposição 0,9, tamanho 0,35/0,8/1,6) e **Naufragados** (virada 190°, janela 120°–250°, miolo 150°–215°, terral 10°, exposição 1,2, tamanho 0,4/0,9/1,8). `SCORE='{"<pico>":<nota>}'` no render_post.py fixa a nota de um pico só naquele story (ajuste manual do Jonathan).
- v38 (09/12): Story — dia da semana + data grandes ("QUINTA 10 DEZ", 64 px) pra não confundir quando 2 stories estão no ar; "@boletimdailha" embaixo da data; foto de fundo troca todo dia (mar ≤ 1 m: pequeno+médio; > 1 m: médio+grande; passo de 3 fotos por dia, dias seguidos não repetem).
- v39 (11/12): Jonathan pediu SEMPRE variar a foto de fundo pra não ficar repetitivo. Cada foto virou 4 variações (v1 original, v2 espelhada, v3/v4 recortes verticais) em `fundos/<cat>/vN_<id>.jpg`; rotação `pool[(dia × 11) % n]` (n = 28 pra mar ≤ 1 m, 16 acima) — dias seguidos caem em fotos-base diferentes. Ao restaurar o ambiente: baixar os IDs Unsplash e gerar as 4 variações (espelhar com PIL ImageOps.mirror; recorte 9:16 a 5% da borda esquerda e direita). Faltam fotos novas (Unsplash/Pexels bloqueiam download automático daqui) — pedir fotos ao Jonathan ou baixar pelo Chrome.
- v40 (14/12): Matadeiro e Barra `badWind` [320°–60°] (era 330°) — norte-noroeste conta como norte (vento oscilando 324°–346° fazia a nota pular hora a hora). Título de dia sem praia: "Vento forte" quando há onda ≥ 0,5 m e vento > 15 km/h nos dois períodos; senão "Mar fraco". Cards sempre em número par.
- v41 (14/12): story com 2 janelas ajustado à mão: `HERO='5h–11h · 16h–19h'` troca o Melhor horário; `SCORE` aceita `[nota, das, até]` por pico; com HERO o story mostra até 6 cards (sem cortar ímpar), todos com horário, sem "Bom pra aprender". Usado em 15/12 (Jonathan: manhã norte-noroeste → Morro, Joaquina, Novo Campeche; tarde vira sul → Matadeiro, Barra).
- Jonathan (01/11): "a janela com vento terral vai ser quase sempre a melhor". Proposto: bônus ~10% pro terral fraco/moderado — aguardando ok.

## Pendências

- Rotina diária combinada em ideia (06/12, "depois a gente desenrola"): tarefa agendada ~19h40 gera o Story do dia seguinte e avisa o Jonathan → ele aprova/corrige → com o ok dele, Claude posta pelo Chrome logado (Instagram ou Meta Business Suite). Antes: guardar o logo no projeto, testar se o Instagram no computador aceita Story, definir o horário.
- 23/11: Jonathan previu no máx. 0,25 m (modelo 0,4–0,6). Se confirmar no mar, calibrar tamanho com leste curto (5–6 s) — talvez dar mais peso ao período do MF e descontar o total do ECMWF (que inclui mar de vento).
- 27/11: conferir o primeiro swell grande de sul (1,8–2,1 m, 12 s) — Barra "Clássico" com ~0,7 m? Morro fechando?
- Portar v10–v41 (model.js + spots_v2.json + template) para o painel e para o banco.
- Religar a tarefa diária gerando o Story (à noite, com DAY = dia seguinte), com aprovação automática.
- Adicionar Moçambique ao modelo (Açores e Naufragados entraram na v37).
- Morro das Pedras com leste puro (~95–105°): 14/11 deu ~0,5 m (modelo 0,93); com leste-nordeste (76°) em 12/11 deu ~1 m. Ver se o leste puro precisa de fator menor (mais 1–2 dias de leste puro pra decidir).
- Calibrar formação no Campeche/Lomba do Sabão com sudeste (onda cheia/fechando em 10/11) — falta a nota do Jonathan.
- Ideias: horário por praia nos cards; ondulação secundária no card; aviso "pouca energia"/"séries espaçadas"; faixa de tamanho incluindo séries; mais fotos de fundo pra mar médio e grande; mencionar água clara/quente em dias de sul/sudeste.
