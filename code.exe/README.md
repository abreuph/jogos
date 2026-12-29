# CODE.EXE - Os Quebradores de Códigos

Beat 'em up 2D em pixel art, no estilo Final Fight, que se passa em Manaus no ano de 2064. Cinco desenvolvedores e o QA do time enfrentam o Overlord, um código corrompido que tomou as máquinas da cidade, e resgatam pelo caminho quatro amigos capturados.

São **10 heróis** (6 desde o começo e 4 para resgatar), **6 fases e uma fase extra**, **7 chefões**, **62 monstros**, **4 níveis de dificuldade**, uma introdução e dois finais. Roda direto no navegador, sem instalar nada.

**[Jogar agora](https://abreuph.github.io/jogos/code.exe/)**

![Menu do jogo](docs/prints/menu.png)

## Sumário

- [Como jogar](#como-jogar)
- [Dificuldade](#dificuldade)
- [Jogar em grupo](#jogar-em-grupo)
- [Configuração](#configuração)
- [A história](#a-história)
- [O resgate](#o-resgate)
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

1. Abra **[abreuph.github.io/jogos/code.exe/](https://abreuph.github.io/jogos/code.exe/)** no Chrome ou no Edge.
2. Aperte Enter ou clique. Isso também libera o som, que os navegadores bloqueiam até a primeira tecla.

Para jogar sem internet, baixe ou clone este repositório e abra `code.exe/index.html` no navegador. O progresso fica guardado em cada endereço: o da internet e o do computador são separados.

Apesar do nome, `code.exe` é uma pasta, e não um programa: não há nada para instalar ou executar.

Se preferir usar um servidor local, rode dentro da pasta `code.exe` e abra `http://localhost:8064`:

```bash
python ferramentas/servidor.py 8064
```

### Controles

| Tecla | PH | Gabriel | Carsio | Breno | Dino | Gustavo |
| --- | --- | --- | --- | --- | --- | --- |
| Setas ou WASD | Andar (dois toques ou Shift: correr) | igual | igual | igual | igual | igual |
| Espaço, H ou cima duas vezes | Pular | igual | igual | igual | igual | igual |
| J ou Z | Soco | Soco que acha o bug do robô | Bate com o Mac | Barrigada | Bate com o microfone | Soco e braçadas de nado |
| K ou X | Cinco chutes seguidos: em cada um voa uma Crocs, que explode em quem acertar | Agarra o robô | Abre o Mac e solta uma bola de energia | Manda um agente grudar no robô, dar choque e explodir | Grito no microfone, que empurra todos na frente; o segundo derruba tiros | Joelhada de corrida; insistindo, dois chutes |
| L ou C | Laser simples, por um olho só | Cabeçada-foguete | Pendrive: hackeia o robô, que luta por ele e depois explode | Deixa um agente sentinela, que atira sozinho | Flash: tira uma foto e prende os robôs dentro dela; bater na foto dói mais | Garrafinha: estoura no robô e deixa uma poça; quem pisa escorrega e entra em curto |
| I ou B | Farmar aura: a tela trava, a música toca, ele fica de frente alternando os punhos junto ao peito e, quando a aura enche, ela explode e pega a tela inteira | Trava a tela e chama a moto (J empina, K cavalo de pau, Espaço ou I desce); no fim ela ataca todos sozinha e explode | Programa no Mac e explode a tela toda | Trava a tela e um enxame de agentes elimina todos os inimigos | Trava a tela e abre uma live: o chat manda presentes que explodem os robôs, até viralizar e a placa de ouro cair em todos | Trava a tela e corre em voltas cada vez mais rápidas, até virar um ciclone que engole todos os inimigos e joga longe |
| U ou V | Chama o urubu, que se divide e ataca todos os robôs da tela ao mesmo tempo | Borrachão | Ctrl+C Ctrl+V: um exército de clones | Agentes, unidos!: viram um agente gigante | Raid: uma multidão de emotes atravessa a tela | Contra-relógio: três tiros de bike, um em cada faixa da rua |
| Esc ou Enter | Menu de pausa: continuar, golpes, opções, escolher outro personagem, recomeçar ou menu inicial | igual | igual | igual | igual | igual |
| M | Som | igual | igual | igual | igual | igual |

Os quatro resgatados usam as mesmas teclas:

| Tecla | Marcelo | Matheus | Carlão | Valcinei |
| --- | --- | --- | --- | --- |
| J ou Z | Frigideirada | Golpe de rosa, e a caneca no fim do combo | Soco | Chicotada de cachecol |
| K ou X | Flambado: a frigideira solta fogo | Beijo que procura o robô e o deixa tonto | Equalizador: barras sobem do chão | Sinalizador, que deixa fumaça |
| L ou C | Panela de pressão: apita e explode cará para todo lado | Carta de amor: o robô se apaixona e luta por ele | Vinil que pula de robô em robô | Gambá: pula na cara de um, arranha e vai para o próximo |
| I ou B | Banquete: a tela trava, cai um caldeirão de caldo de cará e os robôs viram ingrediente; o time recupera vida | Rodada de chopp: a tela trava, ele brinda, bebe, e uma caneca gigante vira na rua; a onda de chopp leva todos os robôs | Festival: a tela trava, sobe a cabine de DJ e o drop acaba com todos | Vai Corinthians!: a tela trava e a torcida invade a rua e bate em todos |
| U ou V | Rodízio de cará | Serenata do cupido | Globo de espelhos | Poropopó |

Nos menus: setas escolhem, Enter confirma, Esc volta; o mouse também funciona. Em Opções dá para mudar o volume da música e dos efeitos, o tremor e a tela cheia (as escolhas ficam salvas).

Controle de videogame também é aceito.

Nos menus, as setas escolhem, Enter confirma e Esc volta. O mouse também funciona. Durante a história, Enter avança e Esc pula para o menu.

O código também aceita controle de videogame padrão (Gamepad API): A pula, X soca, B chuta, Y arma, LB fúria, RB especial, RT corre e Start pausa.

## Dificuldade

Antes de cada partida, sozinho ou em grupo, o jogo pergunta o nível. A última escolha fica salva.

![Menu de dificuldade](docs/prints/dificuldade.png)

| Nível | Vida dos monstros | Vida dos chefões | Dano | O que mais muda |
| --- | --- | --- | --- | --- |
| Fácil | 75% | 75% | 60% | Mais lentos, avisam mais antes do golpe e descansam mais |
| Normal | 100% | 100% | 100% | |
| Difícil | 130% | 125% | 135% | Mais rápidos, um a mais em cada grupo e até três atacando juntos |
| Insano | 150% | 145% | 160% | Bem mais rápidos, dois a mais em cada grupo e até quatro atacando juntos |

### Recarga dos poderes

- **Especial (I):** todo herói começa com a barra cheia. Ao usar, ela esvazia e volta a encher aos poucos, em 20 segundos (15 com a melhoria do especial). Fica **azul** enquanto carrega, mostrando os segundos que faltam, e **dourada, piscando**, quando já dá para usar. A pilha enche quase metade dela.
- **Fúria (U):** usa a barra de **Tokens**, embaixo da do especial, e recarrega em 15 segundos. Fica **roxa** enquanto carrega e **vermelha, piscando**, quando já dá para usar. Não gasta a barra do especial.
- **Ataques de poder:** no chão, o L (a arma de cada herói) gasta 20% da barra de Tokens e o K que solta poder gasta 8%. A barra não precisa estar cheia: fica **laranja** enquanto dá para usar os dois. Sem Tokens, o L espera e o K vira o golpe simples. Combos que começam no J, golpes no ar e golpes de corrida não gastam nada (só a Superbola do Carsio na corrida, que é poder). O golpe do U pede a barra cheia.
- **Golpe de corrida:** sai uma vez por corrida. Segurando a seta, os próximos apertos seguem o combo normal; para repetir, solte e corra de novo.

| Pronto para usar | Carregando |
| --- | --- |
| ![Barra dourada](docs/prints/especial-pronto.png) | ![Barra azul](docs/prints/especial-recarga.png) |

## Jogar em grupo

De 2 a 4 jogadores, no mesmo computador ou [cada um no seu](#jogar-pela-internet). Dá para misturar teclado, controles e amigos pela internet na mesma partida. No menu, escolha **Jogar em grupo**. Cada pessoa aperta o soco do seu teclado ou controle para entrar, escolhe um herói (sem repetir) e confirma.

![Sala do jogo em grupo](docs/prints/grupo-sala.png)
![Quatro jogadores na fase 1](docs/prints/grupo.png)

### Jogar pela internet

1. Em **Jogar em grupo**, aperte **O** (ou clique na linha azul no alto). A sala abre e o link é copiado.
2. Mande o link para até três amigos. Quem abre aperta **Enter** e já aparece em uma vaga, com o teclado inteiro ou um controle só para si.
3. O link vale também no meio da luta. Se alguém sair, o herói dele deixa a partida e os outros continuam.

![Tela de quem abre o link](docs/prints/online-convite.png)

- O jogo roda só no computador de quem abriu a sala. Os amigos recebem a imagem e o som e mandam os botões, direto de navegador para navegador (WebRTC). No canto da tela de cada convidado aparece o atraso.
- Quem abriu a sala precisa deixar o jogo à vista: se minimizar ou trocar de aba, a partida pausa para todos. Só essa pessoa pausa e mexe nos menus.
- Um serviço público e gratuito, o PeerJS, apresenta os computadores. Ele recebe o código sorteado da sala e os dados de conexão, que incluem o endereço de rede; os participantes também veem o endereço uns dos outros. Entre na sala só com quem você conhece.
- O link aponta para o endereço em que o jogo foi aberto. Para jogar com quem está em outra casa, abra a sala pelo [endereço da internet](https://abreuph.github.io/jogos/code.exe/): aberto do próprio computador (`localhost` ou o arquivo), o link não funciona para os outros. Na mesma rede, use `python ferramentas/servidor.py --rede` e abra o endereço que ele mostrar.
- Algumas redes, como as de empresa e de celular, bloqueiam a conexão direta.

### Entrar no meio da partida

Não precisa combinar antes: comece sozinho e, a qualquer momento da luta, outra pessoa pode entrar, até completar quatro. As vagas aparecem apagadas no alto da tela (2P, 3P e 4P).

1. Aperte **2** no teclado ou **Start** em um controle livre.
2. Escolha o herói no alto da tela, com os lados. O jogo não para.
3. Confirme com o soco (**1** no teclado 2, **X** no controle). O chute desiste.

Quem entra recebe três vidas, o especial cheio e as melhorias que o time já pegou. Quando dois dividem o teclado, o primeiro passa a usar só WASD e J K L I U, e as setas ficam com o segundo.

![Segundo jogador escolhendo o herói durante a luta](docs/prints/entrar.png)

### Teclas de cada um

| Ação | Teclado 1 | Teclado 2 | Controles 1 a 4 |
| --- | --- | --- | --- |
| Andar | WASD | Setas | Direcional ou analógico |
| Soco | J | 1 ou vírgula | X |
| Chute | K | 2 ou ponto | B |
| Arma | L | 3 ou barra (tecla ; em ABNT2) | Y |
| Especial | I | 4 ou a tecla ao lado do L | RB |
| Fúria | U | 5 ou a segunda tecla ao lado do L | LB |
| Pular | Espaço ou H | 0 ou Shift direito | A |
| Correr | Shift esquerdo ou direção duas vezes | 6 ou direção duas vezes | RT ou direção duas vezes |

Estas são as teclas de fábrica; dá para [mudar todas](#mudar-os-controles).

Os números valem tanto na fileira de cima quanto no teclado numérico. O teclado serve dois jogadores: para jogar em 3 é preciso um controle, e em 4, dois.

- Cada um tem a sua barra de vida, a sua barra de especial e três vidas. O placar é do time.
- Quem perde todas as vidas volta com uma vida quando os amigos limpam a área. O jogo só acaba se todos caírem. E se o chefão já caiu, ninguém perde: quem caiu junto levanta para comemorar.
- Melhorias (Luva, Crocs e Lente) valem para o time todo. Comida é de quem pegar.
- O especial de um jogador trava a tela para todos.
- Cada pessoa que entra aumenta a luta: vêm mais robôs por grupo (dois a mais com 2 jogadores, três com 3 e quatro com 4), eles e os chefões têm mais vida e batem 35% mais forte por jogador a mais. Quem entra no meio traz um robô na hora; quando alguém sai, a luta diminui.
- Todos comemoram juntos depois do chefão.

## Configuração

Em **Opções**, no menu inicial ou na pausa:

| Opção | O que faz |
| --- | --- |
| Música | Volume de 0 a 5 |
| Efeitos | Volume de 0 a 5 |
| Tremor da tela | Liga ou desliga |
| Tela cheia | Liga ou desliga |
| Liberar os capturados (em **Extras**, no menu inicial) | Permite escolher os quatro sem resgate |
| Controles | Escolhe as teclas e os botões de cada jogador |

### Mudar os controles

Em **Opções > Controles**, no menu inicial ou na pausa, cada jogador tem a sua aba. Escolha a ação, aperte Enter (ou clique) e depois a tecla ou o botão novo.

![Tela de controles](docs/prints/controles.png)

- Os jogadores 1 e 2 têm teclado e controle; os jogadores 3 e 4 jogam só com controle.
- Se a tecla já era de outra ação, as duas trocam de lugar: nenhuma ação fica sem tecla.
- O que você mudou aparece na cor do jogador. **Voltar ao de fábrica** desfaz só os dele.
- No controle, andar é sempre no direcional ou no analógico, e Start pausa.
- Quem joga sozinho no teclado usa as teclas do jogador 1, e as setas também andam.
- Os menus usam sempre as teclas de fábrica, para ninguém ficar preso.

Volumes, tremor e controles ficam salvos no próprio navegador (`localStorage`). Fora da sala online, o jogo não envia dados para lugar nenhum e funciona sem internet.

Para mudar os níveis de dificuldade, edite `DIFICULDADES`, em `js/dificuldade.js`; para o tempo de recarga, `RECARGA`, em `js/jogador.js`. Para mexer em cada um separadamente, edite as fichas: `PERS` e `GOLPES` (heróis, em `js/jogador.js`), `FICHA` (monstros, em `js/inimigos.js`) e `CHEFES` (chefões, em `js/chefoes.js` e `js/digital.js`).

## A história

| | |
|---|---|
| ![Escritório](docs/prints/intro-escritorio.png) | ![Ataque a Manaus](docs/prints/intro-ataque.png) |
| ![A luz](docs/prints/intro-luz.png) | ![Final](docs/prints/final.png) |
| ![A cozinha](docs/prints/intro-cozinha.png) | ![Matheus e o código](docs/prints/intro-codigo.png) |
| ![A festa](docs/prints/intro-festa.png) | ![A captura](docs/prints/intro-jaulas.png) |

**Introdução.** De madrugada, em um escritório do centro de Manaus, o time que cuida do código da cidade ainda trabalha. Valcinei, o líder, avisa PH, Gabriel, Carsio, Breno, Dino e Gustavo: tem que entregar tudo hoje, e depois tem festa. Na cozinha, Marcelo prepara uma panela de cará roxo; na sala do telão, Matheus tenta corrigir um erro no galanteio; no salão, Carlão já arruma a festa. As telas ficam vermelhas, a energia cai e o Overlord ataca a cidade com um exército de máquinas. Como só quem cria código pode quebrá-lo, ele manda prender o time: Marcelo, Matheus, Carlão e Valcinei são levados em jaulas. O escritório é atingido e os seis caem. Uma luz desconhecida entra pelo rombo da parede, acorda todos, explica o que está acontecendo e dá um poder diferente a cada um. A luz também chega aos quatro presos, e a história mostra os poderes dos dez heróis. Os quadros de poder não são animações gravadas: cada um roda o golpe de verdade do jogo.

**Fase 5 para a 6.** O Overlord não explode. Ele cai de joelhos, o peito se abre e uma luz verde puxa o herói para dentro dele.

**Final (contém spoiler).** Com o último chefão destruído, a luz do começo revela quem é: Aurora, a inteligência artificial que o Overlord mantinha presa. Ela resgata o herói, agradece por salvarem Manaus, e todos veem o sol nascer: os seis e quem foi resgatado.

**A fase extra e o final verdadeiro (contém spoiler).** Depois do nascer do sol, uma luz muito forte sai de dentro do Teatro Amazonas: o Overlord ainda está vivo e mostra a verdadeira face. O time volta com as mesmas vidas (no mínimo três) e os mesmos pontos, atravessa o teatro tomado por raízes e chega ao palco, onde a Aurora está caída, sem forças, e pede ajuda mais uma vez. Vencer ali leva ao final verdadeiro.

| | |
|---|---|
| ![A luz no teatro](docs/prints/extra-luz.png) | ![A verdadeira face](docs/prints/extra-face.png) |
| ![A Aurora pede ajuda](docs/prints/extra-aurora.png) | ![A luta no palco](docs/prints/extra-chefe.png) |
| ![A noite de gala](docs/prints/extra-gala.png) | ![A manhã seguinte](docs/prints/extra-manha.png) |

A introdução pode ser revista em **Extras > Ver a história**, no menu.

## O resgate

![O resgate na Ponte Rio Negro](docs/prints/resgate.png)

Da fase 2 à fase 5 há um amigo preso em cada uma, perto do fim. Na tela de escolha, quem ainda está preso aparece na sombra, com a fase onde está.

| Fase | Quem está preso |
| --- | --- |
| 2. Ponte Rio Negro | Marcelo |
| 3. Ponta Negra | Matheus |
| 4. Igapó | Carlão |
| 5. Encontro das Águas | Valcinei |

1. Derrote todos os guardas. Antes disso a jaula não abre.
2. Bata na jaula até quebrar. O caminho só abre depois do resgate.
3. O time recupera vida, enche o especial e ganha o novo herói na tela de escolha, no jogo em grupo e para quem entra no meio da partida.

O resgate fica salvo no navegador (`localStorage`, chave `code-exe-resgates`). Quem já foi solto não volta para a jaula.

### Jogar com os quatro sem resgatar

No menu inicial, em **Extras**, a opção **Liberar os capturados: SIM** deixa escolher Marcelo, Matheus, Carlão e Valcinei desde a primeira fase. Quem for escolhido está solto; **os outros continuam presos**, cada um na sua fase, e podem ser resgatados (com a opção ligada, isso vale também para quem já tinha sido salvo). No jogo em grupo, todos os que estiverem jogando estão soltos. Com a opção em **NÃO**, volta a valer só quem já foi resgatado.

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
| **Marcelo** (resgate) | Desenvolvedor e cozinheiro | Frigideira, faca, rolo de massa, fogo e cará roxo, que recupera a vida do time |
| **Matheus** (resgate) | Desenvolvedor galanteador e bom de chopp | Rosa, tango, beijo e carta de amor: robô apaixonado luta do lado dele. No especial, a rodada de chopp é por conta dele |
| **Carlão** (resgate) | Desenvolvedor e DJ | Trance e techno a 128 batidas por minuto: golpe dado na batida bate mais forte |
| **Valcinei** (resgate) | Líder de todo o time | Corintiano: bandeira, bumbo, gambá e a torcida, que deixa o time inteiro mais forte |

| | |
|---|---|
| ![Farmar aura do PH](docs/prints/poder-ph.png) | ![Capacete do Gabriel](docs/prints/poder-gabriel.png) |
| ![Programa do Carsio](docs/prints/poder-cassio.png) | ![Enxame do Breno](docs/prints/poder-breno.png) |
| ![Live do Dino](docs/prints/poder-dino.png) | ![Ciclone do Gustavo](docs/prints/poder-gustavo.png) |
| ![Banquete do Marcelo](docs/prints/poder-marcelo.png) | ![Rodada de chopp do Matheus](docs/prints/poder-matheus.png) |
| ![Festival do Carlão](docs/prints/poder-carlao.png) | ![Vai Corinthians do Valcinei](docs/prints/poder-valcinei.png) |
| ![Urubu do PH, no fim do combo](docs/prints/poder-ph-urubu.png) | ![Saideira do Matheus, no fim do combo](docs/prints/golpe-matheus-caneca.png) |

Nos combos abaixo, J é soco, K é chute e L é a arma.

### Golpes do PH

- J J J J: soco, direto, rajada de socos e gancho em chamas. **Todo combo dele termina com um urubu** rubro-negro, que mergulha com as garras no robô e pega quem estiver perto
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

### Golpes do Marcelo

- Cada golpe tempera a panela (barra embaixo da vida). Cheia, sai um prato de **cará roxo**, que recupera a vida de todo o time
- J J J J: frigideirada, corte rápido, vira o robô como panqueca e termina com a frigideira de ferro. J J K: bafo de pimenta, uma rajada de fogo. J J L: chuva de sal, que dá curto e deixa os robôs parados
- L: panela de pressão. São 2, que voltam sozinhas
- Correndo: J garçom apressado, K rolo de massa, que passa por cima de todos. No pulo: J três facas, K panela na cabeça, que deixa o robô tampado

### Golpes do Matheus

- Cada golpe enche o charme. Cheio, o próximo robô acertado se apaixona na hora
- Ele anda sempre com a caneca de chopp na mão
- J J J J J: rosa, piscada, tango, o passo final e a **saideira**, a canecada que fecha o combo. J J K: **olé!**, com a jaqueta, que joga para trás quem vem pela frente. J J L: pedido de casamento, e todos param sem saber o que responder
- L: carta de amor. O robô muda de lado por alguns segundos e depois fica de coração partido. Chefão não se apaixona, mas sente o golpe
- Correndo: J desliza de joelhos com a rosa, K chute do galã. No pulo: J flechas do cupido, K buquê no chão

### Golpes do Carlão

- O equalizador embaixo da vida marca a batida: a bolinha branca acende na hora certa. Golpe no tempo dá 35% mais dano e enche o grave; com o grave no talo, o drop fica muito maior
- J J J J: soco, vinil, shuffle e **drop** no chão. J J K: chute no contratempo. J J L: caixa de som, que empurra os robôs a cada batida
- L: vinil, que pula em até 4 robôs. São 2, que voltam sozinhos
- Correndo: J deslize neon, K parede de grave, que apaga tiros. No pulo: J mosh, quicando em cima de cada um, K bumbo

### Golpes do Valcinei

- Cada golpe anima a Fiel, e a Fiel deixa **o time todo** até 25% mais forte. Com ela cantando, os amigos também carregam o especial mais rápido
- J J J J: cachecol, bandeirada, bandeirão girando e bumbo, cujo som anda pela rua. J J K: levanta a taça e o robô junto. J J L: cartão vermelho, que expulsa o robô mais próximo. K K: vai pra cima!
- L: gambá. Pula em 3 robôs, um depois do outro
- Correndo: J arrastão com a torcida, K peitada. No pulo: J mastro do alto, K pisada na raça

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
| **Marcelo** | Mexe a panela, prova e serve o prato do dia: cará roxo |
| **Matheus** | Dança tango, manda um beijo para Manaus e recebe uma chuva de pétalas |
| **Carlão** | A cabine sobe do chão e a rua vira pista |
| **Valcinei** | Levanta a taça no meio da torcida |

| | |
|---|---|
| ![Gol do PH](docs/prints/festa-ph.png) | ![Aprovado do Gabriel](docs/prints/festa-gabriel.png) |
| ![Mac do Carsio](docs/prints/festa-cassio.png) | ![Agentes do Breno](docs/prints/festa-breno.png) |
| ![Foto do Dino](docs/prints/festa-dino.png) | ![Pódio do Gustavo](docs/prints/festa-gustavo.png) |
| ![Cará do Marcelo](docs/prints/festa-marcelo.png) | ![Pétalas do Matheus](docs/prints/festa-matheus.png) |
| ![Cabine do Carlão](docs/prints/festa-carlao.png) | ![Taça do Valcinei](docs/prints/festa-valcinei.png) |

## Fases e chefões

| Fase | Lugar | Chefão | Golpe especial |
|---|---|---|---|
| 1 | Teatro Amazonas | Gigas-Mech | Bombardeio de mísseis |
| 2 | Ponte Rio Negro | Tread-Juggernaut | Barragem de tiros |
| 3 | Ponta Negra | Cyber-Samurai Titan | Mil cortes |
| 4 | Igapó | Arachne-Core | Teia de laser |
| 5 | Encontro das Águas | Overlord-Phantom | Julgamento |
| 6 | Dentro do CODE.EXE | Nexus Leviathan | Tempestade de Código |
| Extra | Teatro Amazonas por dentro | Overlord: a verdadeira face | Código Absoluto |

| | | |
|---|---|---|
| ![Fase 1](docs/prints/fase1.png) | ![Fase 2](docs/prints/fase2.png) | ![Fase 3](docs/prints/fase3.png) |
| ![Fase 4](docs/prints/fase4.png) | ![Fase 5](docs/prints/fase5.png) | ![Fase 6](docs/prints/fase6.png) |
| ![Fase extra](docs/prints/fase7.png) | | |

Cada chefão tem três etapas: conforme perde vida, ganha golpes e fica mais rápido.

## Monstros

As cinco primeiras fases têm 10 monstros cada, e a sexta e a extra têm 6 cada uma. Cada um tem o seu próprio ataque. No Normal, são cerca de 40 inimigos por fase antes do chefão.

- **Teatro Amazonas**: Olho-vigia, Tanquinho, Auxiliar, Esfera, Quadri-foguete, Blindado, Quatro-patas, Cargueiro, Drone rasante, Estivador
- **Ponte Rio Negro**: Soldado, Metralhador, Sombria, Jato, Mercenário, Atirador, Astronauta, Incendiário, Boxeador, Comandante
- **Ponta Negra**: Sintético, Batedor, Feiticeira, Arqueira, Pistoleiro, Cavaleiro, Espreitador, Dançarina, Orbital, Lebre
- **Igapó**: Onça, Sucuri, Harpia, Jacaré, Piranha, Sapo-curare, Tarântula, Tamanduá, Tatu-bola, Arara
- **Encontro das Águas**: Guerreiro, Caranguejo, Asura, Colosso, Oráculo, Serrador, Lançador, Viúva, Ronin, Guardião
- **Dentro do CODE.EXE**: Vírus de Plasma, Fera do Raio, Serpente de Dados, Horror Glitch, Golem Firewall e Ciber-Fantasma
- **Fase extra**: Maestro do Além, Bailarina de Corda, Lustre Vivo, Golem de Ruínas, Piranha do Camarim e Fera de Raiz

Blindado e Guardião defendem golpe fraco pela frente: bata forte ou insista até abrir a guarda.

## Itens

- **Coxinha** e **açaí** recuperam vida; a **pilha** enche quase metade da barra do especial.
- Três melhorias aparecem ao longo das fases, com nome e efeito próprios para cada herói. Uma reforça os golpes de mão, outra a arma e outra o especial. A fúria (tecla U) já vem liberada desde o início para todos.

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
9. **O resgate.** Marcelo, Matheus, Carlão e Valcinei, capturados na introdução e soltos nas fases 2 a 5.
10. **A fase extra.** O teatro por dentro, a verdadeira face do Overlord e o final verdadeiro.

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
- **Breno, Dino, Gustavo, os quatro resgatados, a torcida, agentes, monstros, chefões e Aurora** foram gerados localmente com o FLUX.2 klein, no ComfyUI, e depois convertidos para a grade de pontos do jogo.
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
- `js/ph.js`: golaço, embaixadinha, ciranda de Crocs, bicicleta e o urubu
- `js/gabriel.js`: soco que acha bug, capacete em chamas, agarrões, foguete e boliche
- `js/moto.js`: especial do Gabriel
- `js/trava.js`: travada de tela dos especiais
- `js/aura.js`: laser simples e o especial farmar aura, do PH
- `js/cassio.js`: bola de energia, pendrive, firewall, bugs, clones e o programa que explode a tela
- `js/breno.js`: mini agentes, sentinela, agente gigante e enxame
- `js/grupo.js`: jogo em grupo (sala, controles de cada jogador, placar do time)
- `js/online.js`: sala pela internet, dos dois lados (quem abre e quem entra pelo link)
- `js/comemora.js`: a comemoração de cada herói depois do chefão
- `js/dino.js`: microfone, flash, público da live, raid e o especial ao vivo
- `js/gustavo.js`: ritmo, nado, bike, garrafinha, contra-relógio e o ciclone
- `js/resgate.js`: os quatro capturados, a jaula, as falas do resgate e o que fica salvo
- `js/marcelo.js`: frigideira, fogo, panela de pressão, rodízio e o banquete de cará
- `js/matheus.js`: rosa, tango, robô apaixonado, serenata e a rodada de chopp
- `js/carlao.js`: batida de 128 bpm, vinil, equalizador, globo e o festival
- `js/valcinei.js`: torcida, bandeira, bumbo, gambá, poropopó e o Vai Corinthians
- `js/menu.js`: menu inicial, opções, pausa, fim de jogo e vitória
- `js/fase.js`: ondas de inimigos, caixotes, itens e melhorias
- `js/controles.js`: configuração de teclas e botões de cada jogador
- `js/entrada.js`: jogador novo no meio da partida e os avisos de vaga
- `js/dificuldade.js`: os quatro níveis de dificuldade (`DIFICULDADES`)
- `js/inimigos.js`: vida, velocidade e dano dos monstros (`FICHA`)
- `js/golpes.js`: o ataque de cada monstro (`GOLPE`) e os tiros deles
- `js/chefoes.js`: vida, golpes e especial dos cinco chefões (`CHEFES` e `ATAQUES`)
- `js/digital.js`: tudo da fase 6 (cena do Overlord, monstros digitais, Nexus Leviathan e cenário vivo)
- `js/intro.js`: a abertura (falas e ordem das cenas em `PARTES`)
- `js/final.js`: o primeiro final
- `js/teatro.js`: a fase extra inteira (monstros, chefão, Aurora no palco, a virada e o final verdadeiro)
- `js/cenas.js`: ruínas, carros e clima de cada fase

## Refazer a arte

Só é preciso para mudar desenhos; para jogar, não.

```bash
pip install pillow numpy
```

1. **Heróis.** `ferramentas/gerar_personagens.py` monta PH, Gabriel, moto e objetos, e junta Carsio e Breno. Precisa da pasta `PersonagensPH` ao lado de `code.exe`.
2. **PH, Dino e Gustavo.** `ferramentas/passos_ph.py` acrescenta ao PH os quadros do farmar aura (desenhos em `ferramentas/fontes/ph_aura`). `ferramentas/comemora.py` monta as comemorações dos seis. `ferramentas/fontes/dino/animar_dino.py <pasta assets>` monta o Dino, os objetos da live e os ícones dele; `ferramentas/fontes/gustavo/animar_gustavo.py <pasta assets>` faz o mesmo com o Gustavo, e `ferramentas/fontes/quarteto/animar.py <pasta assets>` com Marcelo, Matheus, Carlão, Valcinei, a torcida e os objetos deles.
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
| `testaFase('ph', 0)` | Joga uma fase inteira (fases de 0 a 6; a 6 é a extra) |
| `testaGolpes('gabriel')` | Confere cada golpe do herói |
| `testaMonstros()` | Confere cada monstro sozinho |
| `testaEtapas('samurai')` | Troca a etapa do chefão em cada instante de cada golpe |
| `testaCaos('breno', 2)` | Aperta botões ao acaso e procura travamentos |
| `testaCaosChefe('ph', 0)` | O mesmo, direto no chefão |
| `testaGrupo(4, 0)` | Joga uma fase com 2 a 4 robôs, cada um com o seu controle; com `'caos'` no fim, aperta tudo ao acaso |
| `await testaSala(3)` | Abre uma sala de verdade e chama três amigos: entrar, escolher, andar, sair, sala cheia (precisa de internet) |
| `testaControles()` | Jogo em grupo com controles simulados: entrar, pausar, voltar, trocar de herói |
| `testaEntradas()` | Jogadores entrando no meio da partida, por teclado e controles simulados |
| `testaConfig()` | Trocar teclas e botões e jogar com o que foi escolhido |
| `testaResgate()` | Os quatro resgates do começo ao fim: guardas, jaula, falas, prêmio e o que fica salvo |
| `testaArma()` | O golpe da arma (L) dos dez heróis acerta um robô parado na frente, de perto e de longe |
| `testaCapa()` | A tela inicial mostra os seis heróis da turma, e nenhum chefão |
| `testaMenus()` | Desenha todos os menus, com cada linha escolhida, sem erro |
| `testaMouse()` | Só com o mouse, do menu até a luta, com cada herói; quem está preso não pode ser escolhido |
| `testaEscolha()` | O mesmo só com o teclado, um toque por vez, com Enter, J e espaço |
| `testaInterrompe('ph')` | A jaula abre, ou o chefão cai, no meio de cada golpe: ninguém fica preso nem no ar |
| `testaQuedas()` | Quem fica sem vida cai de verdade, e a queda, a volta ou a saída de um jogador não mexe na arma do outro |
| `testaFimDeFase()` | Trocar de herói leva o placar, cair junto com o chefão ainda é vitória, quem levanta fica protegido e o grupo apanha mais |
| `testaApaixonado()` | Robô apaixonado pelo Matheus na beira da tela, com todos os monstros: ninguém some do mapa durante um especial |
| `testaDonos()` | Em grupo, cada objeto lançado continua sendo do herói que o lançou |
| `testaTextos(['ph'])` | Nenhum texto passa da borda da tela, em menus e lutas |
| `testaHistoria('ph')` | A introdução e os dois finais vão até o fim, sem texto cortado |
| `testaExtra(4)` | Da virada ao final verdadeiro, com 1 a 4 jogadores; com `true` no fim, pulando tudo |
| `testaInterrompeExtra('gabriel', ['SSL'])` | A Aurora chama, ou a cabeça cai, no meio de cada golpe: ninguém fica preso nem perde a arma |
| `testaCasosExtra()` | Casos soltos da fase extra: avisos da tela, ESC no fim, primeiro jogador sem vidas e gente entrando na conversa |
| `testaRestos()` | Confere o que sobra quando um golpe é interrompido no meio |
| `await testaCarga()` | Falha uma imagem de propósito: o jogo tenta de novo |
| `await testaOpcoes()` | Abre o jogo com opções salvas estragadas |
| `testaPasseio(6000, 1)` | Passeia ao acaso por menus, seleção, luta, pausa e fim de jogo |
| `fotoMonstros(0)` e `fotoChefe('gigas')` | Mostram as poses de ataque |

`ferramentas/fila.js` roda vários testes em sequência, sem congelar a página: `fila([['golpes', () => testaGolpes('ph')]])`, e o resultado fica em `LOTE.r`. `ferramentas/folha_jogo.js` fotografa instantes do jogo e `ferramentas/folha_intro.js` fotografa partes da introdução lado a lado. `ferramentas/quadros.js` faz o mesmo com golpes (`quadrosDe`) e com o resgate (`quadrosResgate`).

Os testes que jogam fases inteiras (`testaFase`, `testaGrupo`) também soltam os capturados de verdade. Para prender todos de novo: `localStorage.removeItem('code-exe-resgates')`.

## O que ainda não foi testado

Os testes automáticos não substituem gente jogando. Ainda falta conferir a dificuldade com jogadores de verdade, o controle de videogame (também no jogo em grupo), a sala online entre casas diferentes, a tela cheia e outros navegadores além de Chrome e Edge.
