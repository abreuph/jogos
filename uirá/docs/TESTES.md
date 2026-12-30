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
- **Em aberto:** Iara e Curupira podem ser vencidos às vezes só apertando ataque. Mudar a dificuldade é decisão do autor.
