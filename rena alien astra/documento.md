# Desenvolvimento de jogo arcade 2.5D — Alien Chase

Atue como um estúdio profissional de desenvolvimento de jogos, reunindo competências de game design, programação, direção artística, modelagem 3D, animação, level design, design de interface, áudio e controle de qualidade.

Sua missão é desenvolver um jogo arcade 2.5D completo para navegador, inspirado nas mecânicas de Zombie Tsunami, Super Mario e Rayman Legends, com identidade visual própria e personagens personalizados.

Você possui autonomia para decidir a arquitetura, bibliotecas, ferramentas, técnicas, organização do projeto e estratégias de implementação.

Utilize quantos agentes e subagentes considerar necessários, de acordo com os recursos disponíveis no ambiente. Distribua responsabilidades, execute tarefas em paralelo quando apropriado, revise as implementações e coordene a integração de todos os componentes.

Não se limite a construir um protótipo. O objetivo é entregar um jogo completo, divertido, responsivo e com acabamento visual próximo ao de um jogo arcade comercial.

## 1. Conceito do jogo

O jogo se passa em um ambiente universitário estilizado, onde o protagonista está sendo perseguido por um alienígena.

O personagem corre automaticamente da esquerda para a direita, atravessando diferentes ambientes, desviando de obstáculos, pulando entre plataformas, coletando estudantes e acumulando pontos até alcançar um troféu no final do percurso.

Diferentemente de um endless runner tradicional, a partida possui começo, desenvolvimento e final.

O jogador inicia com três vidas.

Sempre que colidir com um obstáculo perigoso, perde uma vida e o alienígena se aproxima.

Ao perder a terceira vida, o personagem é capturado e abduzido por uma nave espacial, desencadeando a sequência de Game Over.

Caso consiga alcançar o troféu, uma sequência especial de vitória será apresentada.

A experiência deve ser dinâmica, humorística, visualmente interessante e fácil de aprender.

## 2. Autonomia de desenvolvimento

Você deverá assumir responsabilidade por todas as etapas necessárias para transformar essa ideia em um jogo funcional.

Você está autorizado a:

- Definir a arquitetura do projeto.
- Escolher bibliotecas complementares ao Three.js.
- Criar e utilizar agentes especializados.
- Criar ferramentas internas de desenvolvimento.
- Desenvolver sistemas procedurais.
- Criar modelos e objetos tridimensionais.
- Criar materiais e texturas.
- Criar animações procedurais.
- Desenvolver shaders.
- Criar sistemas de partículas.
- Criar presets reutilizáveis.
- Criar diferentes cenas.
- Desenvolver interfaces.
- Criar efeitos sonoros.
- Implementar ferramentas de depuração.
- Criar testes automatizados.
- Realizar testes diretamente no navegador.
- Revisar e refatorar o código.
- Melhorar mecânicas que não estejam funcionando adequadamente.

Não solicite decisões ao usuário sobre detalhes técnicos que possam ser resolvidos autonomamente.

Quando houver diferentes possibilidades de implementação, escolha aquela que oferecer o melhor equilíbrio entre qualidade visual, jogabilidade, desempenho e facilidade de manutenção.

Não trate as sugestões deste documento como limitações criativas. Você pode aprimorá-las, desde que preserve a essência do jogo.

## 3. Análise dos arquivos existentes

Antes de iniciar a implementação, examine recursivamente todos os arquivos presentes na pasta do projeto.

Identifique imagens, referências visuais, personagens, fotografias, modelos tridimensionais, texturas, logotipos, arquivos de áudio e outros recursos disponíveis.

As imagens dos personagens fornecidas pelo usuário são referências obrigatórias.

Preserve:

- Identidade visual dos personagens.
- Características faciais.
- Cabelo.
- Barba.
- Óculos, quando presentes.
- Vestimentas.
- Logotipos.
- Cores.
- Proporções.
- Estilo artístico original.

Não substitua os personagens fornecidos por modelos genéricos sem necessidade.

Caso uma imagem contenha diversas poses, identifique e separe as poses relevantes quando tecnicamente possível.

Não altere ou exclua os arquivos originais.

Crie um sistema de gerenciamento de assets que permita importar novos personagens e substituir recursos existentes facilmente.

Caso sejam encontrados modelos 3D gerados pelo Meshy, avalie sua topologia, materiais, texturas, escala, esqueleto e animações.

Caso existam apenas imagens, desenvolva a melhor representação possível utilizando sprites, animações procedurais ou outros recursos adequados, mantendo a estrutura preparada para receber modelos tridimensionais posteriormente.

Não simule a existência de um modelo 3D quando houver apenas uma imagem.

## 4. Direção artística

Crie uma identidade visual própria, inspirada em jogos arcade 2.5D modernos.

O estilo deve combinar:

- Personagens cartunescos semirrealistas.
- Proporções levemente caricaturadas.
- Ambientes tridimensionais estilizados.
- Iluminação agradável.
- Materiais bem definidos.
- Cores vibrantes e harmoniosas.
- Sombras suaves.
- Profundidade visual.
- Animações expressivas.
- Elementos humorísticos.
- Efeitos visuais satisfatórios.

Utilize as imagens fornecidas na pasta do projeto como referência principal para a estética dos personagens.

Evite que o jogo tenha aparência de uma demonstração técnica, com cubos genéricos, cenários vazios, personagens improvisados ou interfaces sem personalidade.

O cenário deve possuir detalhes suficientes para transmitir a sensação de um mundo vivo.

Crie uma direção artística consistente entre personagens, obstáculos, plataformas, objetos colecionáveis, alienígenas e interface.

## 5. Perspectiva e câmera

Utilize Three.js para criar uma experiência 2.5D com cenários tridimensionais e movimentação lateral.

A câmera deverá acompanhar automaticamente o protagonista durante a corrida.

O personagem deverá permanecer preferencialmente próximo ao primeiro terço da tela, permitindo que o jogador visualize antecipadamente os desafios.

A câmera poderá utilizar projeção ortográfica ou outra solução equivalente que preserve a leitura lateral do percurso.

Utilize:

- Movimento suave de acompanhamento.
- Antecipação visual dos obstáculos.
- Camadas de profundidade.
- Parallax.
- Elementos próximos e distantes.
- Pequenas variações cinematográficas.
- Tremor de câmera em impactos.
- Enquadramento especial durante a vitória.
- Enquadramento especial durante a abdução.

A câmera não deve dificultar a visualização das plataformas ou provocar movimentos desconfortáveis.

## 6. Mecânica principal

O protagonista corre automaticamente.

O jogador não precisa pressionar nenhuma tecla para continuar correndo.

A principal interação será pular no momento correto para evitar obstáculos, alcançar plataformas superiores e coletar estudantes.

O percurso deverá oferecer diferentes possibilidades de movimentação:

- Continuar correndo no chão.
- Pular sobre obstáculos.
- Pular para plataformas suspensas.
- Passar por caminhos inferiores.
- Percorrer caminhos elevados.
- Saltar entre plataformas.
- Descer de plataformas.
- Alcançar colecionáveis em diferentes alturas.
- Utilizar elementos de impulso.
- Escolher rotas alternativas durante a corrida.

A movimentação deve ser fluida, responsiva e agradável.

Implemente mecanismos de tolerância aos comandos, como jump buffering e coyote time, quando forem adequados.

Avalie a possibilidade de adicionar altura variável de pulo conforme o tempo que o jogador mantém a tecla pressionada.

A corrida deve apresentar dificuldade progressiva e exigir decisões rápidas, sem criar situações injustas ou impossíveis.

## 7. Estudantes como colecionáveis

Esta é uma das mecânicas centrais do jogo.

Os estudantes adultos não devem funcionar como inimigos que precisam ser atacados manualmente.

Eles funcionarão como objetos colecionáveis, semelhantes às moedas de Super Mario.

Distribua estudantes:

- No chão.
- Sobre plataformas suspensas.
- Em plataformas elevadas.
- Em sequências horizontais.
- Em sequências ascendentes.
- Em trajetórias curvas.
- Entre obstáculos.
- Em caminhos alternativos.
- Em regiões de difícil acesso.
- Em áreas secretas, quando apropriado.

Quando o protagonista entrar em contato com um estudante:

1. Registre imediatamente a coleta.
2. Some os pontos correspondentes.
3. Execute automaticamente uma reação visual cômica com o martelo de brinquedo.
4. Reproduza um efeito sonoro satisfatório.
5. Apresente partículas ou estrelas cartunescas.
6. Mostre a pontuação flutuante.
7. Remova o estudante do percurso com uma animação apropriada.
8. Permita que o protagonista continue correndo normalmente.

Não exija uma tecla de ataque.

A animação automática de coleta não deverá interromper a corrida, impedir pulos ou alterar a trajetória do jogador.

Caso o personagem colete diversos estudantes rapidamente, as animações e os efeitos devem permanecer fluidos.

A interação deve possuir natureza cartunesca e não violenta, sem sangue, ferimentos ou sofrimento realista.

Os estudantes são colecionáveis positivos e nunca devem retirar vidas do jogador.

## 8. Plataformas e diferentes alturas

Não crie um percurso composto apenas por um chão reto com obstáculos ocasionais.

O level design deverá ser inspirado em jogos de plataforma clássicos, especialmente Super Mario.

Crie diferentes níveis de altura ao longo do percurso.

Inclua:

- Plataformas suspensas.
- Montículos elevados.
- Pequenas ilhas flutuantes.
- Plataformas de madeira.
- Blocos estilizados.
- Plataformas móveis.
- Escadas naturais de plataformas.
- Pontes.
- Rampas.
- Plataformas que desaparecem temporariamente.
- Elementos de impulso.
- Caminhos superiores e inferiores.
- Pequenos espaços entre plataformas.

Posicione estudantes em todas essas regiões, incentivando o jogador a explorar diferentes trajetórias.

O jogador poderá permanecer no chão e coletar uma quantidade menor de estudantes ou assumir desafios adicionais para alcançar caminhos superiores com recompensas maiores.

Os caminhos elevados devem exigir habilidade, mas também oferecer vantagens.

Crie sequências de plataformas que permitam ao jogador antecipar seus próximos saltos.

Implemente colisões adequadas para plataformas, inclusive plataformas atravessáveis por baixo quando apropriado.

Garanta que o percurso principal sempre possua uma solução possível.

## 9. Obstáculos e perigos

Distribua obstáculos ao longo do percurso.

Os obstáculos devem possuir uma leitura visual clara, permitindo que o jogador diferencie imediatamente perigos, plataformas e colecionáveis.

Exemplos de obstáculos:

- Caixas.
- Mochilas.
- Lixeiras.
- Cones.
- Barreiras.
- Bancos.
- Móveis.
- Carrinhos de limpeza.
- Buracos.
- Espinhos cartunescos.
- Objetos alienígenas.
- Raios de energia.
- Obstáculos móveis.
- Plataformas instáveis.

Você possui liberdade para criar outros obstáculos adequados ao cenário.

Alguns perigos deverão exigir pulos simples. Outros poderão exigir saltos precisos, plataformas alternativas ou mudanças no momento do salto.

Cada colisão perigosa deverá consumir uma vida.

Evite sequências nas quais o jogador perde diversas vidas por causa de uma única colisão.

Após receber dano, aplique um pequeno período de invulnerabilidade.

## 10. Presets de gameplay e level design

Desenvolva um sistema de presets reutilizáveis para construir diferentes segmentos do percurso.

Não distribua obstáculos e estudantes de maneira completamente aleatória sem considerar a jogabilidade.

Crie combinações inteligentes de plataformas, perigos e colecionáveis.

Exemplos de presets:

- Sequência de estudantes no chão.
- Sequência de estudantes em arco.
- Plataforma elevada com estudantes.
- Escadaria de plataformas.
- Ponte suspensa sobre obstáculos.
- Caminho inferior seguro.
- Caminho superior com recompensa adicional.
- Sequência de pulos curtos.
- Sequência de pulos longos.
- Plataformas móveis.
- Obstáculos alternados.
- Área de recuperação.
- Área de aceleração.
- Desafio de precisão.
- Sequência de coleta rápida.
- Rota secreta.
- Trecho de alta dificuldade.
- Preparação para chegada.

Cada preset deverá possuir configurações de dificuldade, dimensões, altura, espaçamento, quantidade de estudantes e requisitos de movimentação.

O sistema deverá combinar esses presets de maneira coerente, evitando repetições excessivas.

Desenvolva um sistema que valide a possibilidade física de superar os desafios considerando a velocidade do personagem, altura máxima do pulo e distância alcançável.

A quantidade e os tipos de presets ficam a seu critério.

## 11. Animações

Você será responsável por desenvolver e integrar todas as animações necessárias para proporcionar uma experiência visual fluida.

Analise os recursos existentes e escolha a melhor técnica para cada personagem ou objeto.

Utilize animações esqueléticas, animações procedurais, sprite sheets, interpolação de poses, AnimationMixer, inverse kinematics ou outras técnicas apropriadas.

Não se limite a alternar imagens estáticas quando houver uma solução melhor disponível.

Crie animações para:

**Protagonista:**

- Respiração em repouso.
- Preparação para correr.
- Corrida contínua.
- Aceleração.
- Impulso do pulo.
- Subida.
- Ápice do salto.
- Queda.
- Aterrissagem.
- Coleta automática de estudantes.
- Movimento do martelo de brinquedo.
- Reação ao dano.
- Tropeço.
- Recuperação do equilíbrio.
- Queda no chão.
- Abdução.
- Coleta do troféu.
- Celebração de vitória.

**Alienígena:**

- Corrida.
- Aceleração.
- Reações expressivas.
- Tentativa de alcançar o protagonista.
- Captura.
- Comemoração.
- Frustração quando o jogador vence.

**Estudantes:**

- Movimento de repouso.
- Respiração.
- Pequenos movimentos corporais.
- Reação à coleta.
- Animação cartunesca de desaparecimento.

**Ambiente:**

- Movimento de árvores.
- Objetos decorativos.
- Plataformas móveis.
- Elementos flutuantes.
- Partículas ambientais.
- Bandeiras.
- Iluminação.
- Objetos alienígenas.

Crie transições suaves entre estados.

As animações não devem prejudicar a resposta dos controles.

Em especial, a animação de coleta automática deve poder ocorrer simultaneamente à corrida ou ao pulo.

Caso algum recurso artístico necessário não esteja disponível, crie uma alternativa tecnicamente viável e documente a limitação.

## 12. Alienígena perseguidor

O alienígena deverá perseguir o protagonista durante todo o percurso.

Crie um antagonista com identidade visual própria, aparência expressiva e movimentos humorísticos.

Ele deverá permanecer visível ou parcialmente visível atrás do personagem.

Sua distância será determinada principalmente pela quantidade de vidas restantes.

- Três vidas: distância confortável.
- Duas vidas: aproximação perceptível.
- Uma vida: perseguição intensa.
- Zero vidas: captura e abdução.

A aproximação deverá ser representada por animações, efeitos sonoros e mudanças graduais na posição do alienígena.

O jogador não poderá ser capturado enquanto ainda possuir vidas.

O alienígena também poderá reagir aos obstáculos e saltos do protagonista, desde que isso não comprometa a lógica principal do jogo.

## 13. Sistema de três vidas

O jogador começa com três vidas.

Represente-as por corações ou outro elemento visual adequado.

Ao colidir com um perigo:

- Remova uma vida.
- Execute uma animação de impacto.
- Adicione efeitos visuais.
- Reproduza um efeito sonoro.
- Aplique invulnerabilidade temporária.
- Aproxime o alienígena.
- Atualize a interface.

A perda de vida deve ser perceptível, mas não excessivamente punitiva.

Quando restar apenas uma vida, aumente a tensão por meio da trilha sonora, elementos visuais ou reações do alienígena.

Ao chegar a zero vidas, interrompa a gameplay e inicie a cena de abdução.

## 14. Cenas e sequências cinematográficas

Desenvolva cenas próprias utilizando os recursos do motor do jogo.

Não utilize apenas telas estáticas para representar os acontecimentos.

**Cena de abertura:**

Apresente o personagem em um ambiente universitário. Um objeto ou nave alienígena surge, o protagonista percebe o perigo e começa a correr.

A transição entre abertura e gameplay deverá ser natural.

**Cena de perda de vida:**

O personagem tropeça ou reage ao obstáculo, recupera o equilíbrio e continua correndo enquanto o alienígena se aproxima.

**Cena de abdução:**

Ao perder a terceira vida, o protagonista cai ou fica temporariamente imobilizado.

O alienígena se aproxima, uma nave espacial surge e um feixe de luz captura o personagem, levantando-o até a nave.

Utilize iluminação, partículas, efeitos sonoros, animações e movimentos de câmera para tornar a sequência memorável e humorística.

Após a abdução, apresente o Game Over.

**Cena de vitória:**

Ao alcançar o final, o personagem coleta o troféu, levanta-o e comemora.

Adicione confetes, efeitos sonoros, iluminação especial e uma reação engraçada do alienígena.

Apresente então os resultados da partida.

Você poderá criar cenas adicionais quando considerar que melhoram a experiência.

## 15. Cenários

Crie diferentes ambientes conectados ao longo do percurso.

Utilize o campus universitário como inspiração, aproveitando fotografias, imagens e referências existentes na pasta do projeto.

Possíveis ambientes:

- Entrada da universidade.
- Jardins.
- Corredores.
- Salas de aula.
- Biblioteca.
- Cantina.
- Áreas de convivência.
- Estacionamento.
- Regiões externas.
- Áreas afetadas pela invasão alienígena.
- Área de chegada.

Cada região deverá apresentar características próprias, incluindo iluminação, decoração, obstáculos, plataformas e composição visual.

Não é necessário reproduzir realisticamente a arquitetura. Utilize liberdade artística para transformar os ambientes em cenários interessantes para um jogo de plataforma.

Crie presets de cenário, objetos modulares e elementos reutilizáveis.

Utilize parallax e camadas de profundidade para evitar que o cenário pareça plano.

As transições deverão ocorrer durante a corrida, sem telas de carregamento desnecessárias.

## 16. Pontuação e recompensas

Implemente um sistema de pontuação imediata.

O principal método de ganhar pontos será coletando estudantes.

Possíveis valores iniciais:

- Estudante comum: 100 pontos.
- Estudante especial: 250 pontos.
- Sequência completa de estudantes: bônus adicional.
- Caminho especial: bônus de exploração.
- Troféu final: 1.000 pontos.
- Cada vida restante na chegada: 500 pontos.

Esses valores são sugestões. Ajuste-os conforme os testes de balanceamento.

Crie um sistema de combos para coletas consecutivas.

Recompense o jogador que conseguir manter uma sequência de coletas sem sofrer dano.

Apresente pequenas pontuações flutuantes, indicadores de combo e efeitos especiais.

O sistema deverá tornar a coleta satisfatória, incentivando o jogador a repetir a partida para melhorar seu desempenho.

## 17. Controles

A jogabilidade deve ser extremamente simples.

No computador:

- Espaço, W ou seta para cima: pular.
- ESC: pausar.
- R: reiniciar após o encerramento da partida.

Em dispositivos móveis:

- Toque na área de jogo ou botão dedicado: pular.
- Botão de pausa.

Não inclua botão de ataque.

Não exija comandos para movimentação horizontal.

O protagonista corre automaticamente e coleta estudantes ao entrar em contato com eles.

Avalie a inclusão de outras mecânicas somente se elas realmente melhorarem a experiência sem comprometer a simplicidade.

## 18. Interface e experiência do usuário

Desenvolva uma interface com identidade visual própria e acabamento profissional.

Crie:

- Tela de carregamento.
- Menu principal.
- Seleção de personagem, caso existam múltiplos personagens.
- Tela de instruções.
- Configurações.
- HUD de gameplay.
- Menu de pausa.
- Game Over.
- Tela de vitória.
- Tela de resultados.

Durante a partida, apresente:

- Retrato do personagem.
- Vidas restantes.
- Pontuação.
- Quantidade de estudantes coletados.
- Multiplicador de combo.
- Barra de progresso até o troféu.
- Botão de pausa.

A interface deverá ser compacta, legível e não prejudicar a visualização das plataformas.

Utilize transições, microanimações e efeitos de feedback visual.

Armazene recordes pessoais e configurações localmente.

## 19. Áudio

Desenvolva uma identidade sonora adequada ao jogo.

Inclua:

- Música de menu.
- Música de corrida.
- Variações de intensidade durante a perseguição.
- Sons de pulo.
- Sons de aterrissagem.
- Sons de coleta.
- Sons de combos.
- Sons de colisão.
- Sons cartunescos do martelo de brinquedo.
- Sons do alienígena.
- Sons da nave.
- Sons do feixe de abdução.
- Música de vitória.
- Música de derrota.

Utilize arquivos existentes quando disponíveis.

Caso não existam, crie sons programaticamente ou utilize recursos com licenciamento apropriado.

Não dependa de arquivos externos instáveis ou sem autorização de uso.

## 20. Efeitos visuais

Desenvolva efeitos visuais que reforcem a sensação de movimento, recompensa e impacto.

Inclua, quando apropriado:

- Partículas de poeira.
- Rastros de movimento.
- Estrelas cartunescas.
- Ondas de impacto.
- Pontuação flutuante.
- Brilhos nos colecionáveis.
- Efeitos de combos.
- Efeitos de velocidade.
- Tremor de câmera.
- Partículas alienígenas.
- Feixes de luz.
- Confetes.
- Iluminação especial.
- Sombras.
- Efeitos de profundidade.

Crie sistemas reutilizáveis e presets para esses efeitos.

Priorize a qualidade visual sem comprometer o desempenho ou a leitura dos desafios.

## 21. Ferramentas internas e presets

Além do jogo, desenvolva a infraestrutura necessária para facilitar futuras modificações.

Avalie a criação de um modo de desenvolvimento que permita:

- Ajustar velocidade.
- Ajustar gravidade.
- Ajustar altura do pulo.
- Visualizar hitboxes.
- Alterar distância do alienígena.
- Testar animações individualmente.
- Visualizar modelos de personagens.
- Testar presets de plataformas.
- Testar efeitos de partículas.
- Testar cenas cinematográficas.
- Alterar iluminação.
- Simular perda de vida.
- Acionar Game Over.
- Acionar vitória.
- Testar segmentos específicos do percurso.

Crie um catálogo reutilizável de personagens, obstáculos, plataformas, ambientes, materiais, animações, efeitos e configurações.

Escolha a melhor forma de implementar essas ferramentas de acordo com a arquitetura adotada.

## 22. Preparação para modelos do Meshy

O projeto deverá estar preparado para utilizar modelos tridimensionais personalizados gerados pelo Meshy ou por ferramentas equivalentes.

Implemente uma estrutura que permita:

- Importar modelos GLB e GLTF.
- Configurar escala e orientação.
- Utilizar esqueletos humanoides.
- Reproduzir animações.
- Importar animações compatíveis.
- Realizar transições entre movimentos.
- Conectar acessórios ao personagem.
- Configurar pontos de ancoragem.
- Ajustar colisões.
- Substituir personagens.
- Reutilizar controladores de animação.

A lógica de gameplay deve ser independente da representação visual dos personagens.

Isso permitirá substituir um sprite por um modelo 3D sem reconstruir os sistemas de corrida, pontuação, coleta ou colisão.

## 23. Progressão e dificuldade

Crie uma curva de dificuldade progressiva.

No início, ensine naturalmente o jogador a pular e coletar estudantes.

Apresente plataformas e obstáculos simples.

Gradualmente, introduza:

- Plataformas mais altas.
- Sequências de saltos.
- Caminhos alternativos.
- Obstáculos móveis.
- Maior velocidade.
- Colecionáveis de difícil acesso.
- Combinações de diferentes desafios.

A parte final deverá transmitir a sensação de um último desafio antes da conquista do troféu.

Defina autonomamente a duração ideal da partida, velocidade e quantidade de segmentos após testar a jogabilidade.

Priorize partidas curtas, empolgantes e com reinício rápido.

## 24. Desempenho e qualidade técnica

Garanta uma experiência fluida no navegador.

Escolha as estratégias de otimização mais apropriadas.

Considere reutilização de objetos, instancing, gerenciamento de recursos, carregamento eficiente, otimização de geometrias, texturas, sombras e partículas.

Implemente física e movimentação consistentes independentemente da taxa de quadros.

O jogo deverá funcionar em diferentes resoluções e adaptar-se a computadores e dispositivos móveis.

Evite vazamentos de memória, carregamentos desnecessários e problemas após reiniciar diversas partidas.

O reinício deverá ocorrer sem recarregar toda a página.

## 25. Testes e refinamento

Não considere o desenvolvimento concluído apenas porque a aplicação compila.

Execute efetivamente o jogo no navegador.

Teste uma partida completa, desde o menu até a vitória.

Teste também uma partida completa até a abdução e Game Over.

Valide:

- Carregamento dos personagens fornecidos.
- Qualidade das animações.
- Corrida automática.
- Pulos.
- Plataformas suspensas.
- Caminhos superiores e inferiores.
- Coleta automática de estudantes.
- Pontuação imediata.
- Combos.
- Colisões.
- Perda de vidas.
- Invulnerabilidade.
- Perseguição alienígena.
- Abdução.
- Coleta do troféu.
- Vitória.
- Reinício.
- Desempenho.
- Responsividade.
- Áudio.
- Ausência de erros críticos.

Utilize ferramentas de automação de navegador, capturas de tela, testes automatizados e agentes de revisão quando estiverem disponíveis.

Analise visualmente o resultado.

Se o cenário estiver vazio, melhore-o.

Se a movimentação estiver artificial, refine-a.

Se os pulos não forem agradáveis, ajuste a física.

Se os caminhos elevados não forem interessantes, redesenhe-os.

Se a coleta não transmitir sensação de recompensa, melhore as animações e efeitos.

Se o jogo estiver excessivamente fácil ou difícil, rebalanceie-o.

Realize ciclos de implementação, avaliação e refinamento.

## 26. Critérios de conclusão

O projeto somente deverá ser considerado concluído quando houver:

- Um jogo executável no navegador.
- Uma partida completa com começo, percurso e final.
- Personagens fornecidos pelo usuário integrados.
- Cenários visualmente interessantes.
- Plataformas em diferentes alturas.
- Caminhos alternativos.
- Coleta automática de estudantes.
- Obstáculos funcionais.
- Sistema de três vidas.
- Alienígena perseguidor.
- Animações funcionais.
- Cena de abdução.
- Cena de vitória.
- Troféu final.
- Pontuação.
- Interface completa.
- Reinício rápido.
- Estrutura preparada para novos personagens e modelos do Meshy.
- Documentação de execução e manutenção.

## 27. Instrução final

Assuma o papel de um estúdio completo de desenvolvimento de jogos.

Planeje, delegue, implemente, crie assets, desenvolva animações, construa cenários, configure presets, teste, revise, corrija e refine.

Você tem autonomia para utilizar quantos agentes, ferramentas e estratégias forem necessários e estiverem disponíveis.

Não entregue apenas um plano, documentação, sugestões ou trechos de código.

Trabalhe diretamente nos arquivos do projeto e entregue uma aplicação jogável.

Não interrompa o progresso devido à ausência de recursos não essenciais. Crie alternativas temporárias de qualidade, sem apresentar como concluído aquilo que não pôde ser implementado.

Tome decisões criativas e técnicas autonomamente.

Ao finalizar, disponibilize as instruções para executar o projeto e documente as funcionalidades implementadas, os testes realizados, as limitações existentes e os recursos que podem ser aprimorados futuramente.

O objetivo é criar um jogo que seja genuinamente divertido de jogar, e não apenas visualmente aceitável.