# UIRÁ — O Último Guardião

Soulslike / Metroidvania 2D em pixel art, numa Manaus tomada pela floresta depois do Eclipse. Uirá, o último guardião, atravessa a cidade com uma lança antiga para libertar os guardiões corrompidos.

**Estado:** fase 1, Parque do Mindu, com o Curupira como chefe. Em avaliação antes das próximas regiões.

![Menu](docs/prints/menu.png)

| Trilha | Caverna |
| --- | --- |
| ![Santuário](docs/prints/santuario.png) | ![Caverna](docs/prints/caverna.png) |
| ![Coreto](docs/prints/coreto.png) | ![Curupira](docs/prints/curupira.png) |

## Como jogar (Windows)

1. Baixe o repositório.
2. Baixe o **Godot 4.8 Standard, Windows 64-bit** em [godotengine.org](https://godotengine.org/download/archive/). É gratuito e não precisa instalar. Ele não vem junto porque passa do limite de 100 MB por arquivo do GitHub.
3. Extraia `Godot_v4.8-stable_win64.exe` dentro de `tools/godot`.
4. Dois cliques em `JOGAR.bat`. Na primeira vez ele prepara as imagens e os sons, o que pode levar cerca de um minuto.

| Ação | Teclado / mouse |
|---|---|
| Mover / pular / descer da tábua | A D ou setas / ESPAÇO / BAIXO + ESPAÇO |
| Ataque leve / pesado (segure) | J ou mouse esq. / K ou mouse dir. |
| Golpe descendente | BAIXO + J no ar |
| Defender e aparar | L (no instante do golpe apara) |
| Esquivar / curar / interagir | SHIFT / Q / E |
| Passo Fantasma (após o chefe) | U |
| Pausa / tela cheia | ESC / F11 |

## O que existe
Menu com 3 arquivos, abertura ilustrada, parque com trilha, copas e caverna, 2 santuários (cura, evolução, viagem),
5 inimigos, Curupira em 2 fases com purificação, Passo Fantasma, Elmo dos Ancestrais, atalho, passagem oculta,
5 baús, 3 memórias, bestiário, essência perdida na morte, salvamento com cópia de segurança.

## O que ainda não existe
- Demais regiões, chefes, armas e peças da armadura. O portal final encerra a demonstração.
- O Elmo tem efeito, mas não aparece desenhado no corpo de Uirá.
- Versão `.exe` avulsa e versão Linux (exigem baixar os modelos de exportação do Godot).

## Arquitetura
- `scripts/core` estado, salvamento, fluxo e consultas de combate · `player` Uirá · `ai` inimigos por tabela · `bosses` Curupira
- `scripts/world` mapa e objetos · `scripts/ui` telas e HUD · `resources` mapa e textos em JSON
- `tools/arte` gera a arte (folhas do autor + FLUX.2 klein no ComfyUI local → recorte, animação e paleta) · `arte_fonte` originais e prévias
- O terreno é desenhado em imagens prontas a partir do JSON; mudou o mapa, rode `python tools/arte/monta_cenario.py mapa` nessa pasta.
- Corrida e caminhada (Uirá, Curupira, Caçador, Sentinela) têm pernas articuladas; as outras animações usam poses-chave com deformação suave.

## Testes

`bash tests/roda.sh <caso>` abre o jogo e um robô usa os mesmos comandos do jogador. `python tests/animacoes.py` confere todos os quadros das animações. Os casos e resultados estão em [docs/TESTES.md](docs/TESTES.md).

## Licenças
Godot (MIT) · Cormorant Garamond (OFL, licença em `assets/fonts`) · sons e músicas sintetizados para o projeto · personagens do autor.
