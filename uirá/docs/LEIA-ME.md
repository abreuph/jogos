# UIRÁ — O Último Guardião · Fase 1 (Parque do Mindu)

**Jogar:** dois cliques em `JOGAR.bat`. Projeto Godot 4.8 (motor em `tools/godot`; fora do GitHub, veja o README).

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

## Decisões a confirmar com o autor
- O roteiro narrativo aprovado citado no prompt mestre não veio junto: **os diálogos são uma primeira versão** (`resources/dialogos/mindu.json`).
- Os pés do Curupira seguem a folha de referência enviada, que não os mostra virados para trás.

## Arquitetura
- `scripts/core` estado, salvamento, fluxo e consultas de combate · `player` Uirá · `ai` inimigos por tabela · `bosses` Curupira
- `scripts/world` mapa e objetos · `scripts/ui` telas e HUD · `resources` mapa e textos em JSON
- `tools/arte` gera a arte (folhas do autor + FLUX.2 klein no ComfyUI local → recorte, animação e paleta) · `arte_fonte` originais e prévias
- O terreno é desenhado em imagens prontas a partir do JSON; mudou o mapa, rode `python tools/arte/monta_cenario.py mapa` nessa pasta.
- Corrida e caminhada (Uirá, Curupira, Caçador, Sentinela) têm pernas articuladas; as outras animações usam poses-chave com deformação suave.

## Licenças
Godot (MIT) · Cormorant Garamond (OFL, licença em `assets/fonts`) · sons e músicas sintetizados para o projeto · personagens do autor.
