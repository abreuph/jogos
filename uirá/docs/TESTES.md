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
