# CODE.EXE - Os Quebradores de Códigos

Beat 'em up 2D em pixel art, no estilo Final Fight, que se passa em Manaus no ano de 2064. Três desenvolvedores e o QA do time enfrentam o Overlord, um código corrompido que tomou as máquinas da cidade.

São **4 heróis**, **6 fases**, **6 chefões**, **56 monstros**, uma introdução e uma cena final. Roda direto no navegador, sem instalar nada.

![Menu do jogo](docs/prints/menu.png)

## Sumário

- [Como jogar](#como-jogar)
- [Jogar em grupo](#jogar-em-grupo)
- [Configuração](#configuração)
- [A história](#a-história)
- [Heróis e golpes](#heróis-e-golpes)
- [Comemorações](#comemorações)
- [Fases e chefões](#fases-e-chefões)
- [Monstros](#monstros)
- [Itens](#itens)
- [Como foi feito](#como-foi-feito)
- [Ferramentas utilizadas](#ferramentas-utilizadas)
- [Estrutura e onde mexer](#estrutura-e-onde-mexer)
- [Refazer a arte](#refazer-a-arte)
- [Testes](#testes)
- [O que ainda não foi testado](#o-que-ainda-não-foi-testado)

## Como jogar

1. Baixe ou clone este repositório.
2. Abra `code.exe/index.html` no navegador (Chrome ou Edge).
3. Aperte Enter ou clique. Isso também libera o som, que os navegadores bloqueiam até a primeira tecla.

Apesar do nome, `code.exe` é uma pasta, e não um programa: não há nada para instalar ou executar.

Se preferir usar um servidor local, rode dentro da pasta `code.exe` e abra `http://localhost:8064`:

```bash
python -m http.server 8064
```

### Controles

| Tecla | PH | Gabriel | Carsio | Breno | Dino | Gustavo |
| --- | --- | --- | --- | --- | --- | --- |
| Setas ou WASD | Andar (dois toques ou Shift: correr) | igual | igual | igual | igual | igual |
| Espaço, H ou cima duas vezes | Pular | igual | igual | igual | igual | igual |
| J ou Z | Soco | Soco que acha o bug do robô | Bate com o Mac | Barrigada | Bate com o microfone | Soco e braçadas de nado |
| K ou X | Cinco chutes seguidos: em cada um voa uma Crocs, que explode em quem acertar | Agarra o robô | Abre o Mac e solta uma bola de energia | Manda um agente grudar no robô, dar choque e explodir | Grito no microfone, que empurra todos na frente; o segundo derruba tiros | Joelhada de corrida; insistindo, dois chutes |
| L ou C | Laser simples, por um olho só | Cabeçada-foguete | Pendrive: hackeia o robô, que luta por ele e depois explode | Deixa um agente sentinela, que atira sozinho | Flash: tira uma foto e prende os robôs dentro dela; bater na foto dói mais | Garrafinha: estoura no robô e deixa uma poça; quem pisa escorrega e entra em curto |
| I ou V | Farmar aura: a tela trava, a música toca, ele fica de frente alternando os punhos junto ao peito e, quando a aura enche, ela explode e pega a tela inteira | Trava a tela e chama a moto (J empina, K cavalo de pau, Espaço ou I desce); no fim ela ataca todos sozinha e explode | Programa no Mac e explode a tela toda | Trava a tela e um enxame de agentes elimina todos os inimigos | Trava a tela e abre uma live: o chat manda presentes que explodem os robôs, até viralizar e a placa de ouro cair em todos | Trava a tela e corre em voltas cada vez mais rápidas, até virar um ciclone que engole todos os inimigos e joga longe |
| U ou B | Fúria Rubro-Negra (com o Reator) | Borrachão (com o Reator) | Ctrl+C Ctrl+V: um exército de clones (com o Reator) | Agentes, unidos!: viram um agente gigante (com o Reator) | Raid: uma multidão de emotes atravessa a tela (com o Reator) | Contra-relógio: três tiros de bike, um em cada faixa da rua (com o Reator) |
| Esc ou Enter | Menu de pausa: continuar, golpes, opções, escolher outro personagem, recomeçar ou menu inicial | igual | igual | igual | igual | igual |
| M | Som | igual | igual | igual | igual | igual |

Nos menus: setas escolhem, Enter confirma, Esc volta; o mouse também funciona. Em Opções dá para mudar o volume da música e dos efeitos, o tremor e a tela cheia (as escolhas ficam salvas).

Controle de videogame também é aceito.

Nos menus, as setas escolhem, Enter confirma e Esc volta. O mouse também funciona. Durante a história, Enter avança e Esc pula para o menu.

O código também aceita controle de videogame padrão (Gamepad API): A pula, X soca, B chuta, Y arma, LB fúria, RB especial, RT corre e Start pausa.

## Jogar em grupo

De 2 a 4 jogadores no mesmo computador, na mesma tela. No menu, escolha **Jogar em grupo (2 a 4)**. Cada pessoa aperta o soco do seu teclado ou controle para entrar, escolhe um herói (sem repetir) e confirma.

![Sala do jogo em grupo](docs/prints/grupo-sala.png)
![Quatro jogadores na fase 1](docs/prints/grupo.png)

| Ação | Teclado 1 | Teclado 2 | Controles 1 a 4 |
| --- | --- | --- | --- |
| Andar | WASD | Setas | Direcional ou analógico |
| Soco | J | 1 do numérico ou vírgula | X |
| Chute | K | 2 do numérico ou ponto | B |
| Arma | L | 3 do numérico ou barra (tecla ; em ABNT2) | Y |
| Especial | I | 4 do numérico ou a tecla ao lado do L | RB |
| Fúria | U | 5 do numérico ou a segunda tecla ao lado do L | LB |
| Pular | Espaço ou H | 0 do numérico ou Shift direito | A |

O teclado serve dois jogadores: para jogar em 3 é preciso um controle, e em 4, dois.

- Cada um tem a sua vida, energia e três vidas. O placar é do time.
- Quem perde todas as vidas volta com uma vida quando os amigos limpam a área. O jogo só acaba se todos caírem.
- Melhorias (Luva, Crocs, Lente e Reator) valem para o time todo. Comida é de quem pegar.
- O especial de um jogador trava a tela para todos.
- Com mais gente vêm mais robôs, e eles e os chefões têm mais vida.
- Todos comemoram juntos depois do chefão.

## Configuração

Em **Opções**, no menu inicial ou na pausa:

| Opção | O que faz |
| --- | --- |
| Música | Volume de 0 a 5 |
| Efeitos | Volume de 0 a 5 |
| Tremor da tela | Liga ou desliga |
| Tela cheia | Liga ou desliga |

Volumes e tremor ficam salvos no próprio navegador (`localStorage`). O jogo não envia dados para lugar nenhum e não depende de internet.

Para mudar a dificuldade, edite as fichas: `PERS` e `GOLPES` (heróis, em `js/jogador.js`), `FICHA` (monstros, em `js/inimigos.js`) e `CHEFES` (chefões, em `js/chefoes.js` e `js/digital.js`).

## A história

| | |
|---|---|
| ![Escritório](docs/prints/intro-escritorio.png) | ![Ataque a Manaus](docs/prints/intro-ataque.png) |
| ![A luz](docs/prints/intro-luz.png) | ![Final](docs/prints/final.png) |

**Introdução.** De madrugada, em um escritório do centro de Manaus, PH, Gabriel, Carsio, Breno, Dino e Gustavo trabalham. As telas ficam vermelhas, a energia cai e o Overlord ataca a cidade com um exército de máquinas. O escritório é atingido e os seis caem. Uma luz desconhecida entra pelo rombo da parede, acorda todos, explica o que está acontecendo e dá poderes diferentes a cada um. Os quadros de poder não são animações gravadas: cada um roda o golpe de verdade do jogo.

**Fase 5 para a 6.** O Overlord não explode. Ele cai de joelhos, o peito se abre e uma luz verde puxa o herói para dentro dele.

**Final (contém spoiler).** Com o último chefão destruído, a luz do começo revela quem é: Aurora, a inteligência artificial que o Overlord mantinha presa. Ela resgata o herói, agradece por salvarem Manaus, e os seis veem o sol nascer.

A introdução pode ser revista em **Ver a história**, no menu.

## Heróis e golpes

![Seleção de personagem](docs/prints/selecao.png)

| Herói | Papel | Estilo |
| --- | --- | --- |
| **PH** | Desenvolvedor | Boxe, futebol, Crocs que explodem, laser pelo olho e muita aura |
| **Gabriel** | QA do time | O soco acha o bug, o capacete em chamas explode o bug, agarrões e moto |
| **Carsio** | Desenvolvedor | Luta com o Mac: bola de energia, robôs hackeados e código que explode a tela |
| **Breno** | Desenvolvedor | Comanda mini agentes que atacam, atiram e formam um enxame |
| **Dino** | Desenvolvedor e streamer | Microfone, flash, cadeira de live e o chat inteiro do lado dele: quanto mais acerta, mais público e mais força |
| **Gustavo** | Desenvolvedor e triatleta | Nada, pedala e corre em cima dos robôs: quanto mais se mexe, mais rápido fica, e o especial é um ciclone |

| | |
|---|---|
| ![Farmar aura do PH](docs/prints/poder-ph.png) | ![Capacete do Gabriel](docs/prints/poder-gabriel.png) |
| ![Programa do Carsio](docs/prints/poder-cassio.png) | ![Enxame do Breno](docs/prints/poder-breno.png) |
| ![Live do Dino](docs/prints/poder-dino.png) | ![Ciclone do Gustavo](docs/prints/poder-gustavo.png) |

Nos combos abaixo, J é soco, K é chute e L é a arma.

### Golpes do PH

- J J J J: soco, direto, rajada de socos e gancho do dragão, que sobe em chamas
- J J K: golaço. A bola em chamas faz tabela e passa por até 5 robôs. J J L: ciranda de Crocs (duas Crocs giram em volta dele batendo)
- K K: embaixadinha. Ele controla o robô no joelho três vezes e chuta em cima dos outros (o chefe não entra). K J: lançador. K L: crocada na cara
- J K J: elevador. J K K: furacão. J K L: joelhada e crocada
- Correndo: J ombrada, K voadora que solta 3 Crocs explosivas. No pulo: J mergulho, K bicicleta, que chuta uma bola explosiva para baixo
- L: laser simples, que acerta o primeiro robô da frente. São 2 disparos, que recarregam sozinhos. Com a Lente de Rubi o laser fica duplo e atravessa todos
- I: farmar aura. Ele fica de frente alternando os punhos junto ao peito e dobrando os joelhos no ritmo, cada vez mais rápido, enquanto a barra de aura enche. No poder total os olhos acendem e a própria aura explode, crescendo até pegar a tela inteira. A música é original, no estilo do brega funk

### Golpes do Gabriel

- Ele é o testador QA do time. O soco (J, J J) acha o bug do robô: ele fica marcado, falha e apanha 30% mais (chefão, 15%)
- J J J J: gira o capacete em chamas (dá para andar) e termina na marretada, que explode o bug. O capacete queima quem encosta
- J J K: gravata. J J L: boliche (o capacete rola no chão; ele precisa ir buscar)
- Com o robô agarrado: J J J três testadas, K balão para trás, frente + K arremessa, L pilão giratório, Espaço solta
- Correndo: J carrinho, K gravata. No pulo: J hélice, K peixinho

### Golpes do Carsio

- J J J J: Tela Azul. J J K: superbola de energia, que atravessa todos. J J L: firewall, que barra tiros e empurra robôs
- K K K: rajada de bolas de energia
- Correndo: J surfa no Mac, K superbola. No pulo: J flutua no cooler, K solta um bug que persegue e explode
- São 2 pendrives, que recarregam sozinhos. Os monstros pesados só são hackeados depois de apanhar um pouco (com o item Vírus, sempre). O chefe não é hackeado

### Golpes do Breno

- Três mini agentes andam com ele e atacam sozinhos de vez em quando; no meio dos golpes eles entram junto
- J J J J: barrigada, agente-foguete saindo do punho, ataque mandado e deploy (todos atacam). J J K: os agentes jogam o robô para cima. J J L: abraço coletivo (todos grudam no mesmo robô)
- Correndo: J trem de agentes, K tobogã de barriga. No pulo: J chuva de agentes, K barrigada do alto
- Na luta são no máximo 3 agentes: a sentinela é um deles e volta para a equipe quando termina. O item Sentinela Turbo faz ela atirar mais rápido e durar mais
- No especial vêm 32 agentes (46 com o Contexto Gigante) e eliminam os inimigos um por um

### Golpes do Dino

- Ele está sempre ao vivo: cada golpe que acerta aumenta o público, e a casa cheia dá até 30% mais força. Quem apanha perde público
- J J J J: microfonada, pau de selfie, chute e **mic drop** (o microfone cai e a onda derruba todos em volta). J J K: super like, um joinha gigante que joga o robô para cima. J J L: dancinha viral, os robôs em volta dançam sem parar
- K: grito no microfone. K K: grito forte, que também derruba tiros
- L: flash. São 2 baterias, que recarregam sozinhas
- Correndo: J corrida de cadeira gamer, K giro com o pau de selfie. No pulo: J unboxing (uma caixa que explode), K pisão no botão Inscreva-se

### Golpes do Gustavo

- O coração embaixo da vida é o ritmo dele: sobe correndo e acertando, e quanto maior, mais rápido ele anda. Cheio, vem o **segundo fôlego**, que também recupera vida aos poucos. Quem apanha perde ritmo
- J J J J: soco, braçadas de nado crawl e o **tsunami** (nado borboleta que solta uma onda). J J K: tiro de largada, ele agacha e dispara atravessando os robôs. J J L: a roda da bike vai até a ponta da tela e volta batendo
- K: joelhada. K K: chute alto. K K K: subida da serra, uma sequência de chutes
- L: garrafinha. São 2, que enchem de novo sozinhas
- Correndo: J atropela de bike, K mergulho de largada. No pulo: J nada no ar por cima da rua, K salto bomba

## Comemorações

Quando o chefão cai, cada herói comemora do seu jeito antes do placar (Enter pula):

| Herói | Comemoração |
|---|---|
| **PH** | Gol: escorrega de joelhos, vibra e sai pulando |
| **Gabriel** | Joga o capacete para o alto, pega, veste e carimba APROVADO |
| **Carsio** | Gira o Mac na ponta do dedo, joga, dá uma volta e pega: BUILD OK! |
| **Breno** | Os agentes jogam ele para o alto três vezes |
| **Dino** | Dança com os seguidores e tira a foto da vitória |
| **Gustavo** | Rompe a fita de chegada, sobe no pódio e morde a medalha |

| | |
|---|---|
| ![Gol do PH](docs/prints/festa-ph.png) | ![Aprovado do Gabriel](docs/prints/festa-gabriel.png) |
| ![Mac do Carsio](docs/prints/festa-cassio.png) | ![Agentes do Breno](docs/prints/festa-breno.png) |
| ![Foto do Dino](docs/prints/festa-dino.png) | ![Pódio do Gustavo](docs/prints/festa-gustavo.png) |

## Fases e chefões

| Fase | Lugar | Chefão | Golpe especial |
|---|---|---|---|
| 1 | Teatro Amazonas | Gigas-Mech | Bombardeio de mísseis |
| 2 | Ponte Rio Negro | Tread-Juggernaut | Barragem de tiros |
| 3 | Ponta Negra | Cyber-Samurai Titan | Mil cortes |
| 4 | Igapó | Arachne-Core | Teia de laser |
| 5 | Encontro das Águas | Overlord-Phantom | Julgamento |
| 6 | Dentro do CODE.EXE | Nexus Leviathan | Tempestade de Código |

| | | |
|---|---|---|
| ![Fase 1](docs/prints/fase1.png) | ![Fase 2](docs/prints/fase2.png) | ![Fase 3](docs/prints/fase3.png) |
| ![Fase 4](docs/prints/fase4.png) | ![Fase 5](docs/prints/fase5.png) | ![Fase 6](docs/prints/fase6.png) |

Cada chefão tem três etapas: conforme perde vida, ganha golpes e fica mais rápido.

## Monstros

As cinco primeiras fases têm 10 monstros cada, e a sexta tem 6. Cada um tem o seu próprio ataque.

- **Teatro Amazonas**: Olho-vigia, Tanquinho, Auxiliar, Esfera, Quadri-foguete, Blindado, Quatro-patas, Cargueiro, Drone rasante, Estivador
- **Ponte Rio Negro**: Soldado, Metralhador, Sombria, Jato, Mercenário, Atirador, Astronauta, Incendiário, Boxeador, Comandante
- **Ponta Negra**: Sintético, Batedor, Feiticeira, Arqueira, Pistoleiro, Cavaleiro, Espreitador, Dançarina, Orbital, Lebre
- **Igapó**: Onça, Sucuri, Harpia, Jacaré, Piranha, Sapo-curare, Tarântula, Tamanduá, Tatu-bola, Arara
- **Encontro das Águas**: Guerreiro, Caranguejo, Asura, Colosso, Oráculo, Serrador, Lançador, Viúva, Ronin, Guardião
- **Dentro do CODE.EXE**: Vírus de Plasma, Fera do Raio, Serpente de Dados, Horror Glitch, Golem Firewall e Ciber-Fantasma

Blindado e Guardião defendem golpe fraco pela frente: bata forte ou insista até abrir a guarda.

## Itens

- **Coxinha** e **açaí** recuperam vida; a **pilha** recupera energia.
- Quatro melhorias aparecem ao longo das fases, com nome e efeito próprios para cada herói. Uma reforça os golpes de mão, outra a arma, outra o especial, e o **Reator de Androide** libera a fúria (tecla U).

## Como foi feito

O jogo foi construído em conversa: PH dirigiu (ideia, personagens, golpes, chefões, história e aprovação de cada etapa) e o Claude Code escreveu o código, montou a arte e testou. A ordem foi esta:

1. **Base e fase 1.** Movimento, combos, inimigos, itens e o primeiro chefão, com o PH.
2. **Os outros heróis.** Gabriel, Carsio, Breno, Dino e, por último, Gustavo entraram um de cada vez, sempre com golpes diferentes dos demais, e veio a tela de seleção.
3. **Menus e especiais.** Menu inicial, pausa no Esc, opções e especiais que travam a tela.
4. **Fases 1 a 5.** Cinco lugares de Manaus, 50 monstros e cinco chefões, a partir das artes conceituais do PH.
5. **Arte unificada.** Monstros e chefões foram redesenhados, e tudo passou pelo mesmo acabamento.
6. **Caça a falhas.** Robôs de teste jogaram o jogo e as falhas achadas foram corrigidas.
7. **Fase 6 e final.** O interior do Overlord, o Nexus Leviathan e o resgate pela Aurora.
8. **Introdução.** O escritório, o ataque, a luz, os quadros de poder e os ajustes do Gabriel como QA.

Os commits separam o projeto por assunto. Eles foram feitos com o jogo já pronto, então mostram as partes que o compõem, e não a data em que cada uma nasceu.

### Código

- **JavaScript puro em HTML5 Canvas**, sem framework, sem compilação e sem dependências. Os arquivos são carregados em ordem pelo `index.html`, e por isso o jogo abre até com dois cliques.
- **Tela lógica de 384 x 216**, ampliada por número inteiro sempre que há espaço, para o pixel ficar quadrado.
- **Passo fixo de 60 atualizações por segundo**, separado do desenho: a velocidade é a mesma em qualquer monitor.
- **Profundidade de beat 'em up**: cada personagem tem `x`, `y` (a faixa da rua) e `z` (a altura do pulo), e o desenho é ordenado pelo `y`.
- **Som sem arquivos de áudio**: efeitos e músicas são sintetizados na hora com a Web Audio API.
- **Fonte própria de 5 x 7 pontos**, com os acentos do português.

### Arte

- **PH e Gabriel** partem das folhas do repositório PersonagensPH e são animados por peças, em Python.
- **Carsio** parte de um desenho pronto, recortado e animado por peças.
- **Breno, Dino, Gustavo, agentes, monstros, chefões e Aurora** foram gerados localmente com o FLUX.2 klein, no ComfyUI, e depois convertidos para a grade de pontos do jogo.
- **Cenários, ruas, prédios e telas da história** foram redesenhados no gerador local a partir da composição original, com o mesmo detalhe dos personagens (dois pontos por ponto do jogo). Os pedaços de cada cidade são emendados em Python.
- **Acabamento único**: uma paleta, contorno escuro de 1 ponto e tons chapados, para ninguém parecer de outro jogo.

## Ferramentas utilizadas

| Ferramenta | Para quê |
| --- | --- |
| [Claude Code](https://claude.com/claude-code) | Programação, roteiro, montagem da arte e testes |
| HTML5 Canvas, JavaScript, Web Audio e Gamepad API | O jogo |
| Python 3.12, Pillow 13.0 e NumPy 2.5 | Sprites, cenários, animações e acabamento |
| [ComfyUI](https://github.com/comfyanonymous/ComfyUI) | Geração de imagem no próprio computador |
| FLUX.2 klein 4B (`flux-2-klein-4b-fp8`), Qwen 3 4B (texto) e FLUX.2 VAE | Modelos usados no ComfyUI |
| [Gepetto](https://github.com/abreuph/plugins/tree/main/plugins/gepetto) | Direção de arte e fidelidade dos personagens |
| [Izanami](https://github.com/abreuph/plugins/tree/main/plugins/izanami) | Ciclo de busca e correção de falhas |
| Node.js | Conferência de sintaxe dos arquivos JavaScript |

## Estrutura e onde mexer

```text
code.exe/
├── index.html          # abre o jogo
├── js/                 # código do jogo
├── assets/             # sprites, cenários e os dados deles (sprites.js e fases.js)
├── docs/prints/        # imagens deste README
└── ferramentas/        # scripts de arte e robôs de teste (o jogo não usa)
    └── fontes/         # desenhos de origem e scripts de geração
```

- `js/nucleo.js`: tela, carregamento das imagens, fonte, teclado e controle
- `js/som.js`: efeitos e músicas sintetizados na hora
- `js/efeitos.js`: estado do jogo (`J`), partículas, explosões e projéteis
- `js/jogo.js`: laço principal, desenho do mundo, título, seleção e placar
- `js/jogador.js`: golpes (`GOLPES`) e ficha dos heróis (`PERS`: vida, velocidade, combos, textos)
- `js/ph.js`: golaço, embaixadinha, ciranda de Crocs, bicicleta e dragão
- `js/gabriel.js`: soco que acha bug, capacete em chamas, agarrões, foguete e boliche
- `js/moto.js`: especial do Gabriel
- `js/trava.js`: travada de tela dos especiais
- `js/aura.js`: laser simples e o especial farmar aura, do PH
- `js/cassio.js`: bola de energia, pendrive, firewall, bugs, clones e o programa que explode a tela
- `js/breno.js`: mini agentes, sentinela, agente gigante e enxame
- `js/grupo.js`: jogo em grupo (sala, controles de cada jogador, placar do time)
- `js/comemora.js`: a comemoração de cada herói depois do chefão
- `js/dino.js`: microfone, flash, público da live, raid e o especial ao vivo
- `js/gustavo.js`: ritmo, nado, bike, garrafinha, contra-relógio e o ciclone
- `js/menu.js`: menu inicial, opções, pausa, fim de jogo e vitória
- `js/fase.js`: ondas de inimigos, caixotes, itens e melhorias
- `js/inimigos.js`: vida, velocidade e dano dos 50 monstros (`FICHA`)
- `js/golpes.js`: o ataque de cada monstro (`GOLPE`) e os tiros deles
- `js/chefoes.js`: vida, golpes e especial dos cinco chefões (`CHEFES` e `ATAQUES`)
- `js/digital.js`: tudo da fase 6 (cena do Overlord, monstros digitais, Nexus Leviathan e cenário vivo)
- `js/intro.js`: a abertura (falas e ordem das cenas em `PARTES`)
- `js/final.js`: a cena final
- `js/cenas.js`: ruínas, carros e clima de cada fase

## Refazer a arte

Só é preciso para mudar desenhos; para jogar, não.

```bash
pip install pillow numpy
```

1. **Heróis.** `ferramentas/gerar_personagens.py` monta PH, Gabriel, moto e objetos, e junta Carsio e Breno. Precisa da pasta `PersonagensPH` ao lado de `code.exe`.
2. **PH, Dino e Gustavo.** `ferramentas/passos_ph.py` acrescenta ao PH os quadros do farmar aura (desenhos em `ferramentas/fontes/ph_aura`). `ferramentas/comemora.py` monta as comemorações dos seis. `ferramentas/fontes/dino/animar_dino.py <pasta assets>` monta o Dino, os objetos da live e os ícones dele; `ferramentas/fontes/gustavo/animar_gustavo.py <pasta assets>` faz o mesmo com o Gustavo.
3. **Acabamento dos heróis.** Copie os desenhos novos para `herois_antes/` e rode `ferramentas/fontes/gepetto/herois.py`. Não rode o passo 1 direto sobre `assets/` sem este passo, ou os heróis perdem o acabamento.
4. **Monstros e chefões.** `gerar.py` cria os desenhos no ComfyUI (em `127.0.0.1:8188`) e `montar.py` põe na grade e monta as animações.
5. **Cenários.** Em `ferramentas/fontes/gepetto/`: `cidades.py` refaz fundos, ruas e objetos no ComfyUI, `cidade_telas.py` faz as telas da história, e `cidade_monta.py --instala` emenda, acerta as cores e põe no jogo. Os scripts de `ferramentas/fontes/fases/` são os do desenho antigo, que serve de guia da composição.
6. **Instalar.** `python ferramentas/instalar_fases.py <pasta pixel_chars>` leva monstros, chefões e cenários para `assets/`.

Os scripts de `fontes/` são cópias da pasta de trabalho original (`pixel_chars`). Alguns apontam para pastas dela, e as imagens brutas geradas no ComfyUI e as fotos de referência **não** estão no repositório. Para rodá-los em outro computador, ajuste os caminhos no começo de cada arquivo.

## Testes

`python ferramentas/confere.py` confere se nenhum nome se repete entre os arquivos (precisa do Node). `ferramentas/filma.js` põe os quadros de uma comemoração ou do farmar aura lado a lado, para revisar o movimento. `ferramentas/robo.js` joga sozinho. Com o jogo aberto por um servidor local, cole no console do navegador:

```js
document.head.append(Object.assign(document.createElement('script'), { src: 'ferramentas/robo.js' }))
```

| Comando | O que faz |
| --- | --- |
| `testaFase('ph', 0)` | Joga uma fase inteira (fases de 0 a 5) |
| `testaGolpes('gabriel')` | Confere cada golpe do herói |
| `testaMonstros()` | Confere cada monstro sozinho |
| `testaEtapas('samurai')` | Troca a etapa do chefão em cada instante de cada golpe |
| `testaCaos('breno', 2)` | Aperta botões ao acaso e procura travamentos |
| `testaCaosChefe('ph', 0)` | O mesmo, direto no chefão |
| `testaGrupo(4, 0)` | Joga uma fase com 2 a 4 robôs, cada um com o seu controle; com `'caos'` no fim, aperta tudo ao acaso |
| `testaControles()` | Jogo em grupo com controles simulados: entrar, pausar, voltar, trocar de herói |
| `testaRestos()` | Confere o que sobra quando um golpe é interrompido no meio |
| `await testaCarga()` | Falha uma imagem de propósito: o jogo tenta de novo |
| `await testaOpcoes()` | Abre o jogo com opções salvas estragadas |
| `testaPasseio(6000, 1)` | Passeia ao acaso por menus, seleção, luta, pausa e fim de jogo |
| `fotoMonstros(0)` e `fotoChefe('gigas')` | Mostram as poses de ataque |

`ferramentas/folha_intro.js` fotografa partes da introdução lado a lado.

## O que ainda não foi testado

Os testes automáticos não substituem gente jogando. Ainda falta conferir a dificuldade com jogadores de verdade, o controle de videogame (também no jogo em grupo), a tela cheia e outros navegadores além de Chrome e Edge.
