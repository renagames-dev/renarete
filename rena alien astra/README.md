# Em busca da nota 7.0

Abra **index.html** no navegador e selecione **Iniciar corrida**. O jogo funciona offline com os arquivos da pasta. Para servi-lo por HTTP, execute `python -m http.server 4173 --bind 127.0.0.1` nesta pasta e abra [o jogo local](http://127.0.0.1:4173/).

## Como jogar

O protagonista corre pelo campus. Pressione **Espaço** ou toque na área de jogo para saltar. Solte cedo para fazer um salto curto ou segure para alcançar as plataformas superiores. **Esc** pausa e retoma a corrida.

Cada um dos dez alunos de cara fechada abre um chamado fictício ao passar pelo protagonista. O martelo de brinquedo toca e o painel mostra a reclamação e duas respostas. Use **Pausar para ler** para examinar as respostas pelo tempo que quiser. Na placa, segure o pulo para cruzar pela plataforma roxa (↑) ou continue pelo chão verde (→). A altura ao cruzar a placa define a resposta. Escolher a solução correta soma **1,0 à nota e 100 pontos**. Uma resposta incorreta deixa o chamado pendente.

Há uma vida. Uma colisão inicia a cena de abdução. Quem atravessa o campus com nota mínima de **7,0** recebe o troféu Reclame AQUI e 1.500 pontos de bônus. Quem chega abaixo da meta escapa do alien e vê quantos chamados faltaram. Use **R** ou o botão na tela de resultado para recomeçar.

## Percurso e implementação

O percurso tem dez atendimentos distribuídos por três setores. Os trechos intercalam escolhas de rota, passarelas, montículos e obstáculos. O recorde de pontos desta modalidade fica salvo no navegador.

| Arquivo | O que ajustar |
| --- | --- |
| `runner.js` | Física a 120 Hz, altura do salto, tolerância de borda, colisões, câmera, pontuação e cenas de encerramento. As estações combinam plataformas, montículos e obstáculos. |
| `chamados.js` | Reclamações, estudantes, respostas e rota correta de cada estação. |
| `actors.js` | Desenho dos personagens, atlas da passada, poses de ação, nave e variações dos estudantes. |
| `assets/actors/bake.py` | Preparação dos recortes e do atlas a partir dos PNGs originais. O módulo `faces.py` registra as ilustrações do rosto nas poses antes de gerar as texturas. Os assets prontos acompanham o jogo. |
| `campus.js` e `assets/world/` | Panorama do observatório, jardins, prédios, paralaxe, piso e animações ambientais. |
| `assets/reclame-aqui/` | Arte dos banners e da estatueta usada na chegada e na vitória. |
| `arcade.js`, `index.html` e `style.css` | Controles, menu, painel da partida, pausa, recorde, tela cheia e interface móvel. |
| `audio.js` | Trilha em Web Audio e efeitos locais de Kenney e Myinstants. O áudio inicia após interação do jogador. |

O renderizador atual usa Canvas 2D e sprites em camadas para criar profundidade. A simulação fornece posição, altura e pose ao renderizador de atores. Um futuro modelo GLB do Meshy precisará de um renderizador 3D que implemente essa interface e associe as poses aos clipes do modelo.

## Verificação

Com Python, Playwright e Chrome instalados, execute `python tests/browser.py`. O teste usa toque até a abdução e teclado para fechar corridas com 6,0, 7,0 e 10,0. Ele verifica a escolha em cada placa, a pontuação, os clipes de áudio, a pausa, o reinício e o recorde.

Para o ajuste de salto e o feedback de impacto, foram usadas as skills [Platformer](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/genres/platformer/SKILL.md) e [Game Feel](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-feel/SKILL.md).

Os [efeitos de Kenney](assets/audio/kenney/CREDITOS.md) acompanham o salto, a colisão e a abdução. As [aves animadas de inmenus](assets/inmenus-bird/CREDITOS.md) cruzam o céu do campus. As duas pastas incluem os créditos e as fontes dos arquivos distribuídos com o jogo.

Os [três clipes do Myinstants](assets/audio/myinstants/CREDITOS.md) acompanham o martelo, a derrota e a conquista do troféu.
