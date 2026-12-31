# UIRÁ — O Último Guardião · Fases 1 a 5

**Jogar:** dois cliques em `JOGAR.bat`. Projeto Godot 4.8 (motor em `tools/godot`; fora do GitHub, veja o README).

| Ação | Teclado / mouse | Controle |
|---|---|---|
| Mover / pular / descer da tábua | A D ou setas / ESPAÇO / BAIXO + ESPAÇO | direcional / A |
| **Correr** | **dois toques na direção** (segure o segundo) | dois toques no direcional |
| Ataque leve / pesado (segure para carregar) | J ou mouse esq. / K ou mouse dir. | X / Y |
| Golpe descendente | BAIXO + J no ar | baixo + X |
| Defender e aparar | L (no instante do golpe apara) | LB |
| Esquivar / curar / interagir | SHIFT / Q / E | B / LT / RT |
| Passo Fantasma (Curupira) | U | RB |
| Usar poder / trocar de poder | F / TAB | analógico direito / BACK |
| Nadar (Iara) | direções dentro da água | direcional |
| Pausa / tela cheia | ESC / F11 | START |

Todas as teclas e os botões do controle podem ser trocados em **Opções → Controles**; as dicas do jogo mostram a tecla escolhida.

## As fases
| # | Região | Monstros | Guardião | O que ele devolve |
|---|---|---|---|---|
| 1 | Parque do Mindu | rastejante, vespa, caçador, flor, sentinela | **Curupira** | Passo Fantasma, Elmo |
| 2 | Reserva Adolpho Ducke | jaguar, macaco, besouro, aranha, gigante | **Mapinguari** | Fúria Ancestral, Ombreiras |
| 3 | Distrito Industrial | operário, salamandra, drone, autômato, colosso | **Boitatá** | Chama Espiritual, Braçadeiras |
| 4 | Porto dos Afogados | afogado, caranguejo, sereia, piranha, enguia | **Iara** | Bênção das Águas, Máscara |
| 5 | Ponta Negra | máscara, espectro, reflexo, metamorfo, guardião | **Boto** | Reflexo Espiritual, Luvas |

Cada fase tem 3 ou 4 santuários em área segura, baús, 3 memórias, um personagem para conversar e mecânica própria:
- **Ducke:** muralhas de raiz que só a Fúria quebra. O Mapinguari cai quando a boca do ventre é aparada.
- **Distrito:** jatos, prensas, plataformas móveis e braseiros que só a Chama acende. O Boitatá luta em duas formas: serpente de pedra e fogo, de uma cor só.
- **Porto:** maré que sobe e desce, correnteza, boias e trechos submersos. O canto da Iara pesa as pernas por alguns segundos; a Máscara Espiritual encurta esse tempo.
- **Ponta Negra:** espelhos que levam a outro cômodo, chão falso, pontes ocultas e placas para o reflexo. O Boto troca de lugar com os clones.
- **Arena da Iara:** rio fundo. Ela nada por baixo e salta para fora; Uirá luta pulando entre vitórias-régias, o barco e as margens. Quem cai boia, gasta fôlego e sai pulando. Os sinos do barco calam o canto dela (11 s de descanso).
- **Arena do Boto:** salão com dois fossos de água; ele mergulha em um e sai no outro. Um golpe derruba o lustre em cima de quem estiver embaixo (volta em 16 s). A água entrega o verdadeiro: as cópias não têm reflexo nem fazem onda.
- **Revide dos chefes:** depois de 5 golpes seguidos (4 na segunda forma), o chefe responde com um golpe avisado, no máximo a cada 6 s.

Também há menu com 3 arquivos, abertura ilustrada, evolução, viagem entre santuários, bestiário, essência perdida na morte e salvamento com cópia de segurança.

## O que ainda não existe
- Regiões e chefes depois da Ponta Negra, novas armas e as outras cinco peças da armadura.
- A armadura tem efeito, mas não aparece desenhada no corpo de Uirá.
- Não há ataque enquanto Uirá nada.
- Não foi jogado por uma pessoa com um controle físico, nem em outro computador.

## Decisões a confirmar com o autor
- O roteiro narrativo aprovado citado no prompt mestre não veio junto: **os diálogos das cinco fases são uma primeira versão** (`resources/dialogos/*.json`).

## Arquitetura
- `scripts/core` estado, salvamento, fluxo e consultas de combate · `player` Uirá · `ai` inimigos por tabela · `bosses` uma base comum e um arquivo por guardião
- `scripts/world` mapa e objetos · `scripts/ui` telas e HUD · `resources` mapa e textos em JSON
- `tools/arte` gera a arte (folhas do autor + FLUX.2 klein no ComfyUI local → recorte, animação e paleta) · `arte_fonte` originais e prévias
- O terreno é desenhado em imagens prontas a partir do JSON; mudou o mapa, rode `python tools/mapas.py` (gera e confere se tudo é alcançável) e `python tools/arte/monta_cenario.py mapa <região>`.
- Corrida e caminhada (Uirá, Curupira, Caçador, Sentinela) têm pernas articuladas; os golpes dos chefes e de vários monstros têm quadros próprios (`tools/arte/clipes.py` e `bichos_mov.py`, com o modelo aberto Wan2.1 VACE 1.3B, Apache 2.0, no ComfyUI local; `monta_clipes.py` escolhe os quadros). O resto usa poses-chave com deformação suave.
- `python tools/larguras.py` anota quanto cada quadro ocupa: rode depois de mudar uma folha. É o que impede o corpo de atravessar portão, parede ou beirada.

## Licenças
Godot (MIT) · Cormorant Garamond (OFL, licença em `assets/fonts`) · sons e músicas sintetizados para o projeto · personagens do autor.
