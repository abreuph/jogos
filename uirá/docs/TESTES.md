# Testes — 26/12/2026
`bash tests/roda.sh <caso>` abre o jogo e um robô usa os mesmos comandos do jogador. Para rodar rápido e sem janela: `X="--headless --fixed-fps 60" bash tests/roda.sh <caso>`.

| Caso | Resultado |
|---|---|
| movimento, combate, defesa, morte, objetos, espinhos | passou |
| rota (início → arena andando e lutando) | passou |
| caverna (descer, atravessar, subir) e copas | passou |
| telas (menus com teclado e mouse, abertura, pausa) | passou |
| save (inclui arquivo corrompido) | passou |
| chefe → poder → barreira → Elmo → portal | robô venceu 8 de 11 lutas na 1ª entrega e 5 de 7 na revisão, com nível 4; após vencer, chegou ao fim em todas |
| fps (Core 7 240H, RTX 5050) | 60 quadros/s com sincronia da tela, pior quadro 20 ms |

O robô reage mais rápido que uma pessoa: a dificuldade real precisa ser julgada jogando.
**Não testado:** controle de videogame físico, outros computadores, avaliação dos sons por ouvido humano.

## Revisão da fase 1 (Izanami, 3 rodadas)
- `python tests/animacoes.py`: 389 quadros, nenhum cortado, abaixo do chão ou com pedaço solto.
- `animais`: toca e fotografa todas as animações dos inimigos e do chefe dentro do jogo.
- `ilusao` e `ilusao_forca`: a parede secreta emenda com a coluna, barra sem o Elmo (corrida, pulo, esquiva e Passo Fantasma) e abre com ele.
- `mapa`: fotografa o mapa inteiro para revisão.

## Revisão de jogabilidade (Sunraku)
16 defeitos corrigidos; cada caso novo falhava antes da correção:
- `dupla`: morrer quase junto com o Curupira não trava mais o arquivo; vitória, poder e essência são gravados juntos.
- `barreira`: ninguém fica preso na câmara por falta de energia.
- `sair`: voltar ao menu ou fechar a janela guarda essência e memórias.
- `impacto`: a pausa curta do golpe acontece de verdade e nunca prende o tempo.
- `entradas`: um empurrão do analógico anda um item, baú paga uma vez, fala não abre por cima da pausa.
- `recursos`: santuário enche tudo, combo antigo expira, cópia de segurança boa não é substituída.
- `separa`: golpe não atravessa parede, porta nem barreira; a vespa não dispara ao voltar.

`rota` aceita `ATRASO=<quadros>` para variar a partida. Uma só partida prova pouco: use várias (0, 7, 14... 161).
O robô vence de metade a três quartos das lutas contra o Curupira, conforme a amostra. Os números da tabela acima são de amostras menores e mais antigas.
- `truques`: quicar no inimigo com o golpe para baixo rende metade a partir do segundo; repetir a defesa sem ler o golpe só bloqueia, mas errar uma vez e corrigir ainda apara.

**Limite conhecido:** segurar a defesa quase o tempo todo e soltar por um instante a cada 1,1 s, batendo só quando o Curupira cansa, ainda vence cerca de 7 em 10 lutas de robô (antes, 8 em 10).

## Revisão de 29/12/2026 (cenário, movimento, conversa, área segura, mapa maior)
- `python tests/assentado.py`: tábuas, lajes, base do cenário e os dois pés das poses paradas encostam no chão.
- `suave` (com `X="--fixed-fps 120"`, com janela): correndo, Uirá anda 2,72 px por quadro, com desvio de 0,72 px (antes, até 4,29 px).
- `conversa`: as 29 falas cabem na caixa; `pes` fotografa pés e corrida de perto.
- `segura`: nos 3 santuários, os mesmos bichos ferem Uirá sem a proteção e não entram nem ferem com ela.
- `antigo`: arquivo salvo antes de o mapa crescer mantém a essência caída no lugar certo.
- `rota` no mapa maior (328 blocos, 37 inimigos; antes 240 e 15): robô completou 14 de 16 partidas sem morrer.
- `chefe`: robô venceu 6 de 15 lutas; a versão anterior, no mesmo dia, 8 de 16. Sem diferença clara.
- `fps`: média de 60 (limite da tela). O pior quadro variou de 20 a 31 ms, e a média fica colada no mínimo exigido: uma de três medições recentes passou inteira.

**Limite conhecido:** o motor local não obedeceu às poses pedidas para a corrida. Corrida e caminhada (12 quadros cada) foram montadas com peças do desenho aprovado e uma versão sem braços feita nesse motor.

## Fases 2 a 5 (29/12/2026)
- `percurso <região> <trecho>`: o robô atravessa cada região inteira, trecho por trecho. Os 13 trechos foram completados; às vezes ele erra um pulo, volta à margem e refaz.
- `chefao <região> <semente>`: luta, poder, saída, baú da armadura e portal para a fase seguinte. O robô vence os quatro guardiões novos lendo os golpes.
- `passeio <região>`: fotografa a região toda. `armadilha`: tiro na área segura, bicho no espinho, essência no chão, espelhos e o mundo depois da purificação.
- `python tools/mapas.py`: refaz os mapas e confere se tudo é alcançável, se não há lugar sem volta e se nenhum inimigo nasce na área segura.
- `python tests/assentado.py` e `animacoes.py`: agora cobrem os cinco mapas e 1677 quadros.
- `python tools/web.py <pasta>`: versão de navegador. Cada quadro custou cerca de 5 ms (95% abaixo de 10 ms) numa placa Intel integrada.

**Sunraku:** as fases 2 a 5 foram testadas por um agente que não participou da construção. Nenhum travamento; os defeitos achados foram corrigidos.
**Não testado:** controle físico, celular, outros navegadores e a dificuldade para uma pessoa (o robô reage mais rápido).

## Rodada final no jogo inteiro (Sunraku)
- Um arquivo novo foi do menu à tela de fim pelos quatro portais, sem travar. Para caber no teste, houve teleporte entre santuários e chefes com vida reduzida: prova o fluxo, não a dificuldade.
- Corrigido depois dela (caso `final`): viagem mostra todos os santuários; essência de quem se afoga fica na margem; o primeiro golpe e a Chama acertam bichos baixos; o Mapinguari corre trocando as pernas.
- Bateria repetida após as correções: 23 de 23 casos.
- Iara e Curupira podiam ser vencidos só apertando ataque; ajustado em 30/12/2026, a pedido do autor (abaixo).

## Chefes refeitos e arenas vivas (30/12/2026)
- `filme <região> <golpe> [fase] [quadros] [passo]`: força um golpe e guarda os quadros. Foi assim que os golpes foram revistos.
- `arena_viva`: a água responde e não afoga, a onda joga para o alto quem está na tábua, o sino cala o canto, o mergulho volta inteiro, o lustre fere e retorna, as cópias não têm reflexo.
- `teimoso <região> <semente>` (só aperta ataque, 4 lutas): Iara 3 vitórias antes e 0 depois; Curupira 2 e 1; Mapinguari, Boitatá e Boto 0 e 0. Amostra pequena.
- `chefao` com sementes 31 a 34 nas cinco regiões (Emul): o robô venceu 19 de 20 lutas. Perdeu uma para o Curupira (semente 33), com três frascos sem usar.
- **Sunraku:** 160 interrupções no meio dos golpes sem resíduo. Os cinco defeitos achados e as duas melhorias foram feitos; a conferência depois disso foi minha, não do Emul.
- **Não testado:** controle físico, som por uma pessoa, celular e dificuldade para uma pessoa.
- **Limites do robô, iguais na versão anterior:** em `combate`, um bicho voador às vezes fica alto demais para ele e o tempo acaba; em `segura`, o controle sem proteção pode falhar por acaso.
- **Velocidade no navegador:** dentro das fases a versão anterior rodava a cerca de 22 quadros/s (os 5 ms por quadro anotados acima valem só para cenas leves, como o menu). A causa eram as sombras de personagens fora da tela, recalculadas a cada quadro. Agora: Iara 61, Boto 55 a 58, Boitatá 57 quadros/s, na placa Intel integrada e na bateria.
- `custo <região>` (com `X="--headless --fixed-fps 60"`): tempo de processador por quadro, desligando uma parte de cada vez. Porto foi de 10,3 para 4,1 ms; Mindu, de 13,5 para 4,4 ms.

## Chefes com quadros próprios, rio da Iara e chão firme (30/12/2026)
- `chao_chefe <região> [fase] [golpe]`, `chao_bichos <região> [parte]` e `chao_uira <região> [parte]`: medem, quadro a quadro, se o desenho do corpo encosta no piso, passa da beirada, entra na parede ou atravessa o portão da arena. Usam o tamanho de cada quadro, gravado por `python tools/larguras.py <folha>`; rodar de novo sempre que uma folha mudar.
- Antes havia corpos até 131 px dentro da parede. Sobraram casos de poucos quadros: pata da aranha até 7 px fora da beirada no golpe e pé levantado do Boto feroz ao fim da investida.
- `controles`: 30 conferências da tela que troca teclas e botões.
- `chefao`: o robô venceu as cinco regiões (8 de 8 lutas na última bateria). `teimoso` (só aperta ataque, 4 lutas por chefe, semente 1): venceu 2 de 4 contra o Curupira, terminando com 4 e 14 de vida, e 0 de 4 contra os outros quatro.
- `percurso` (12 trechos, fases 2 a 5) e `rota` (fase 1): completos. O robô às vezes erra um pulo, volta à margem e refaz.
- **Robô ajustado:** em `rota` ele ficava parado golpeando um bicho três blocos abaixo, porque o golpe não empurra mais Uirá para fora da beirada. Agora desce até o bicho.
- **Conferência independente (Maki):** refutou a primeira versão desta rodada. Achou o Boitatá até 137 px além do portão em 2 de 13 lutas, cópias do Boto até 42 px e do Curupira até 24 px fora da arena, e Uirá com braço e perna dentro da pedra ao encostar na parede. Os três foram corrigidos; a repetição foi feita por quem corrigiu, não por ela.
- `PORTAO=1 chefao <região> <semente>`: mede o corpo do chefe e das cópias contra o portão durante a luta inteira. 12 lutas depois da correção, incluindo as sementes do defeito: nenhum corpo do lado de fora.
- `fosso`: com a Bênção das Águas, dá para sair dos dois fossos do salão do Boto pelos dois lados. O robô agora sobe e pula quando cai na água; antes só segurava para o lado.
- **Fica como está:** encostada na parede e olhando para ela, a lança de Uirá cruza a pedra, assim como a arma do reflexo e da sentinela.
- `custo`: Porto 1,35 ms, Mindu 1,50 ms e Ponta Negra 1,25 ms por quadro. A velocidade no navegador não foi medida de novo nesta rodada.
- **Quadros recusados na revisão:** gigante, afogado, guardião e autômato ficaram com os golpes anteriores; colosso e metamorfo não foram gerados.
- **Não testado:** controle físico, celular, som por uma pessoa e dificuldade para uma pessoa.

## Rodada final da Sunraku, fases 1 a 5 (31/12/2026)

Alvo: a versão publicada em 30/12. Dois Emuls jogaram (fases 1 a 3 com os controles; fases 4 e 5 com a campanha inteira). Nenhum travamento, nenhum jogador preso, nenhuma perda de save.

- **Regressões que estavam no ar:** monstro empurrado para dentro da área segura (`segura`) e analógico tremendo andando dois itens (`separa`). Os dois casos já existiam e não tinham sido repetidos antes de publicar. A bateria inteira passa a ser obrigatória antes de cada publicação.
- **Controles:** pôr uma direção no botão A deixava os menus sem confirmar; dar a Correr a única tecla de Pular deixava Pular sem nada. `controles` agora sorteia 400 trocas e aperta A e B de verdade. Os testes usam `config_teste.cfg` e não tocam na configuração do jogador.
- **Curupira:** quatro quadros gerados com defeito saíram (pé para a frente, mancha vermelha, perna sobrando, rosto borrado).
- **Mapinguari:** o agarrão segura a mão baixa enquanto vale, com risco vermelho.
- **Boitatá:** uma cor só, pedra e fogo, na luta inteira e depois de livre; retrato refeito com a cabeça da luta (`tools/arte/retrato_boitata.py`).
- **Iara:** a rabada sai pela frente; ela não emerge colada no cais; vencer em cima da tábua não corta a cena.
- **Boto:** mascarado não surge em cima de Uirá.
- **Essência:** quem morre no alto, sobre água funda, deixa a essência na margem.
- `beiradas vitoria|agua|boto`: caso novo. No código antigo, 7 falhas; no corrigido, nenhuma.
- `combate`: o robô batia antes do topo do pulo em alvo alto. Ajustado o robô, 12 de 12.
- `suave` precisa de janela e máquina livre. Nesta rodada ficou inconclusivo: oscilou igual na versão nova e na já publicada (desvio de 2,3 e 2,9 px).
- `segura`: o trecho sem proteção seguia com Uirá já derrotado no santuário anterior; agora recomeça de pé. 6 de 6.
- **Validação:** as correções voltaram para os Emuls. Três foram rejeitadas na primeira volta (vencer a Iara no pulo, área da cauda maior que o desenho, cena no alto do pulo) e aceitas na segunda. A dos menus criou um defeito novo (andar com J ou E confirmava), corrigido depois e conferido só pelo caso `controles`.
- **Em aberto:** com chefe e Uirá em cantos opostos na vitória (mais de 810 px), o chefe fica fora da tela em Mindu, Ducke e Ponta; bicho que caísse do alto sobre a área segura pararia no ar (só montado de propósito).

## Duas melhorias aprovadas (31/12/2026)
- **Raízes do Curupira, fase 2:** o ritmo passou a ser duas raízes, um respiro e três quase juntas. Parado no canto, Uirá levava 3 acertos; agora leva 2 (caso `raizes`, 3 pontos da arena, 8 vezes cada, sementes 11, 21, 22 e 23). A fase 1 não mudou.
- **Vitória com os dois longe:** a mais de 740 px, o chefe se desfaz em luz e ressurge mais perto, em chão firme; a câmera o mantém na tela na purificação. Antes ele ficava fora da tela em Mindu, Ducke e Ponta (caso `longe`, cinco chefes, dois lados).
- **Voadores altos demais:** drone, máscara e sereia subiam um pouco a cada tiro e chegavam a 308 px acima de Uirá, onde a lança não alcança. O caso `combate` acusava isso às vezes, e eu tinha atribuído ao robô. Agora ficam na altura da espécie (169 px no máximo, caso novo `altura`). `combate` passou em 7 sementes.
- **Validação:** o Emul aceitou as raízes e a câmera, e rejeitou a primeira versão dos voadores (erro com o Reflexo Espiritual ativo); a segunda foi aceita. Resíduo baixo e antigo: no Porto, a sereia de x=224 pode atirar de cima de uma plataforma, 224 px acima, sem descer.
