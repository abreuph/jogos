# UIRÁ — O ÚLTIMO GUARDIÃO

## Prompt mestre unificado — desenvolvimento completo do jogo 2D

**Primeira ação obrigatória:** criar uma pasta exclusiva `UIRA` para o novo jogo antes de iniciar a implementação. Preservar projetos e ferramentas existentes.

**Regra de precedência:** a imagem oficial dos dez chefões e o roteiro narrativo mais recente prevalecem sobre descrições anteriores conflitantes. Não inventar integrações, não usar APIs pagas e não declarar testes não executados.

## Sumário

1. Fundamentos e preparação
2. Universo, personagens e narrativa
3. Direção artística e produção
4. Jogabilidade e sistemas
5. Campanha: mapas, inimigos e chefões
6. Execução, qualidade e entrega

---

# Parte 1 — Fundamentos e preparação

## 01. MISSÃO PRINCIPAL

Atue como um estúdio profissional e multidisciplinar de desenvolvimento de jogos independentes.

Sua missão é planejar, criar, desenvolver, animar, implementar, testar e entregar um jogo 2D Soulslike com elementos de Metroidvania, ambientado em uma versão pós-apocalíptica da cidade de Manaus, Amazonas, Brasil.

O jogo deverá apresentar uma identidade amazônica original, combinando fantasia sombria, lendas regionais, exploração, combate estratégico, evolução de personagem e narrativa ambiental.

Utilize como referências de qualidade:

- Hollow Knight: exploração e mapas interconectados.
- Blasphemous: pixel art, atmosfera e identidade visual.
- Dark Souls: combate, dificuldade e progressão.
- Ender Lilies: ambientação e poderes adquiridos de inimigos.
- Dead Cells: fluidez e responsividade.
- Castlevania: equipamentos e exploração.
- Sekiro: defesa perfeita e quebra de postura.
- Nine Sols: combate 2D baseado em precisão.

Não copiar personagens, cenários, sprites, músicas, histórias ou recursos proprietários dessas referências.

O objetivo é desenvolver um jogo original e funcional, não apenas um protótipo visual.

## 02. IDENTIDADE DO JOGO

**Nome:** UIRÁ — O Último Guardião.

**Gênero:** Soulslike 2D, Action RPG e Metroidvania.

**Perspectiva:** Plataforma lateral.

**Estilo:** Pixel art de fantasia sombria.

**Ambientação:** Manaus pós-apocalíptica.

**Plataformas iniciais:** Windows e Linux.

**Idioma inicial:** Português brasileiro.

**Quantidade de mapas principais:** 10.

**Quantidade de chefões principais:** 10, incluindo o chefão final.

**Quantidade de poderes adquiridos dos chefões:** 10.

**Quantidade de peças da armadura lendária:** 10.

**Quantidade de finais da campanha:** 1 (canônico).

**Público:** Jogadores interessados em exploração, combate desafiador e evolução de personagens.

## 03. EQUIPE DE DESENVOLVIMENTO

Organize o trabalho em especialidades:

### Diretor criativo

Responsável por preservar a identidade do jogo, narrativa, atmosfera e coerência artística.

### Game designer

Responsável pelas mecânicas, progressão, combate, habilidades, equipamentos e balanceamento.

### Level designer

Responsável pelos mapas, atalhos, plataformas, segredos, obstáculos e arenas.

### Character designer

Responsável pela aparência, personalidade, proporções, silhueta e identidade dos personagens.

### Pixel artist

Responsável pela produção de sprites, tilesets, interfaces, objetos, equipamentos e cenários.

### Animation director — Gepetto

Responsável pelo planejamento, produção e integração das animações.

### Animation specialist — Fairy

Responsável por validar e aprimorar a fluidez, continuidade, consistência e qualidade das animações.

### Especialista em inteligência artificial

Responsável pelos comportamentos de inimigos, chefões, NPCs e criaturas.

### Desenvolvedor Godot

Responsável pela arquitetura, implementação e integração dos sistemas.

### Sound designer

Responsável pelos efeitos sonoros, músicas e ambientação.

### Quality assurance

Responsável pelos testes funcionais, visuais, técnicos e de desempenho.

Caso o ambiente suporte subagentes, distribuir as responsabilidades entre eles. Caso contrário, executar essas especialidades de maneira organizada, sem simular agentes inexistentes.

## 04. FERRAMENTAS OBRIGATÓRIAS

Utilizar e investigar as seguintes ferramentas existentes no ambiente:

### 3.1 Pixel Character Craft

Repositório de referência:

[https://github.com/cayden970207/nb3-pixel-character-craft.git](https://github.com/cayden970207/nb3-pixel-character-craft.git)

Investigar:

- Estrutura do repositório.
- Funcionalidades existentes.
- Dependências.
- Formatos de entrada e saída.
- Geração de personagens.
- Personalização.
- Exportação de sprites.
- Suporte a spritesheets.
- Suporte a animações.
- Possibilidade de criar criaturas não humanoides.
- Possibilidade de criar chefões gigantes.
- Possibilidade de criar equipamentos em camadas.
- Licença e permissões de uso comercial.
- Integração com outras ferramentas.

Utilizar as funcionalidades efetivamente disponíveis.

Caso alguma funcionalidade necessária não exista, implementar uma extensão independente ou utilizar outra ferramenta gratuita compatível, sem prejudicar o funcionamento original do repositório.

### 3.2 Skill Gepetto

Utilizar a skill Gepetto como responsável pelo pipeline de animação.

Antes de iniciar:

- Localizar a skill instalada.
- Ler suas instruções.
- Identificar sua versão.
- Investigar suas ferramentas disponíveis.
- Verificar os modelos locais configurados.
- Identificar limitações.
- Validar sua integração com o pipeline de pixel art.

A Gepetto deverá coordenar:

- Animações do protagonista.
- Animações dos inimigos.
- Animações dos chefões.
- Animações de NPCs.
- Transformações.
- Movimentação ambiental.
- Efeitos especiais.
- Exportação de sequências.
- Preparação de spritesheets.
- Integração com o motor gráfico.

Não presumir que a Gepetto suporta diretamente todos esses recursos. Adaptar o pipeline quando necessário.

### 3.3 Subagente Fairy

Utilizar a Fairy para validação e aprimoramento das animações.

Responsabilidades:

- Verificar continuidade entre quadros.
- Identificar deformações.
- Evitar alterações involuntárias de rosto.
- Preservar proporções.
- Preservar armas e equipamentos.
- Evitar mudanças inconsistentes de cor.
- Corrigir movimentos rígidos.
- Validar movimentação dos pés.
- Identificar deslizamentos.
- Validar antecipação e impacto dos ataques.
- Verificar transições.
- Validar ciclos de animação.
- Identificar quadros duplicados desnecessários.
- Verificar alinhamento dos sprites.
- Validar a legibilidade das ações.

Não aprovar animações apenas porque foram geradas com sucesso.

A qualidade deverá ser verificada visualmente e dentro do jogo.

### 3.4 Cloud Studio

Localizar e identificar a ferramenta Cloud Studio disponível no ambiente.

Investigar suas funcionalidades reais, documentação, formatos suportados, possibilidades de automação e integração.

Utilizá-la, quando compatível, para:

- Produção de conceitos visuais.
- Organização de referências.
- Criação de personagens.
- Criação de cenários.
- Preparação de recursos gráficos.
- Edição de imagens.
- Organização de bibliotecas.
- Produção de materiais promocionais.
- Apoio à direção artística.

Não presumir funcionalidades que não estejam disponíveis.

### 3.5 Godot 4

Utilizar Godot 4 como motor gráfico principal.

Priorizar:

- GDScript.
- CharacterBody2D.
- AnimatedSprite2D.
- AnimationPlayer.
- AnimationTree quando necessário.
- TileMapLayer.
- Area2D.
- Recursos configuráveis.
- Máquinas de estados.
- Sinais.
- Cenas reutilizáveis.
- Shaders 2D.
- Partículas.
- Iluminação dinâmica.
- Sistemas de salvamento.

### 3.6 Restrições financeiras e de hardware

Utilizar somente ferramentas gratuitas, modelos gratuitos e recursos com licenças compatíveis.

Não utilizar APIs pagas.

Detectar automaticamente:

- Sistema operacional.
- Processador.
- Memória RAM.
- GPU.
- VRAM disponível.
- Aceleração gráfica.
- Dependências instaladas.

O ambiente deverá funcionar, quando tecnicamente viável, em uma RTX 5050 com 8 GB de VRAM, mas não deverá ficar limitado a esse hardware.

Adaptar resolução, processamento, modelos, quantidade de quadros e tamanho dos lotes conforme os recursos disponíveis.

Evitar carregar modelos pesados simultaneamente.

Não comprometer a qualidade visual sem informar a limitação encontrada.

## 05. ARQUITETURA DO PROJETO

Organizar o projeto de forma modular.

Estrutura sugerida:

```
UIRA/
  project.godot

  assets/
    characters/
      uira/
      npcs/
      enemies/
      bosses/
    animations/
    spritesheets/
    equipment/
    weapons/
    environments/
    tilesets/
    effects/
    ui/
    audio/
    fonts/

  scenes/
    player/
    npcs/
    enemies/
    bosses/
    levels/
    sanctuaries/
    refuge/
    ui/

  scripts/
    core/
    combat/
    player/
    ai/
    bosses/
    abilities/
    equipment/
    inventory/
    progression/
    world/
    quests/
    dialogue/
    save/
    audio/
    localization/

  resources/
    characters/
    enemies/
    bosses/
    weapons/
    armor/
    abilities/
    items/

  tools/
    pixel_art/
    gepetto/
    fairy/
    cloud_studio/
    asset_pipeline/
    validation/

  tests/
    unit/
    integration/
    gameplay/
    performance/

  docs/
    GDD.md
    STORY.md
    ART_BIBLE.md
    CHARACTER_BIBLE.md
    ENEMY_BESTIARY.md
    BOSS_DESIGN.md
    LEVEL_DESIGN.md
    ANIMATION_GUIDE.md
    ASSET_PIPELINE.md
    ARCHITECTURE.md
    ROADMAP.md
    TEST_REPORT.md
    LICENSES.md
```

Antes de gerar qualquer arquivo, criar uma pasta exclusiva `UIRA` no diretório de trabalho escolhido. Se já existir, inspecionar seu conteúdo e não sobrescrever arquivos sem necessidade. Todo o novo jogo deve ficar nessa pasta. Não alterar outros projetos.

Adaptar a estrutura conforme o ambiente existente.

Não mover ou modificar repositórios externos sem necessidade.


---

# Parte 2 — Universo, personagens e narrativa

## 06. HISTÓRIA PRINCIPAL

Durante séculos, guardiões espirituais mantiveram o equilíbrio entre a natureza, a humanidade e o mundo ancestral.

Uma entidade fictícia chamada Nharok, o Deus do Eclipse, desperta após o rompimento de seu aprisionamento.

Sua influência espalha uma corrupção sobrenatural por Manaus.

O céu escurece.

Os rios tornam-se perigosos.

A floresta invade construções e ruas.

Criaturas inspiradas nas lendas amazônicas perdem o equilíbrio e passam a atacar os sobreviventes.

Os antigos guardiões desaparecem.

A humanidade se refugia em pequenas comunidades.

Uirá, um jovem guerreiro indígena adulto, descobre que possui uma conexão com a energia ancestral responsável por proteger a região.

Ele deverá recuperar dez fragmentos de uma armadura lendária, derrotar dez grandes entidades e dominar seus poderes.

Durante sua jornada, descobrirá que muitas criaturas não são originalmente malignas, mas foram corrompidas pela influência do Eclipse.

Sua missão não será apenas destruir monstros, mas compreender a corrupção, proteger os sobreviventes e restaurar o equilíbrio.

A história deverá ser revelada progressivamente por meio de:

- Diálogos.
- Memórias.
- Cenários.
- Inscrições.
- Itens.
- Personagens.
- Eventos.
- Missões secundárias.
- Transformações ambientais.
- Encontros com espíritos.

As culturas indígenas reais deverão ser tratadas com respeito.

Criar uma comunidade fictícia para o protagonista e pesquisar cuidadosamente referências culturais antes de incorporar elementos específicos de povos reais.

Não apresentar povos indígenas como um grupo cultural homogêneo.

## 07. PROTAGONISTA — UIRÁ

### 6.1 Identidade

Nome: Uirá.

Título: O Último Guardião.

Idade: 28 anos.

Origem: comunidade indígena fictícia da região amazônica.

Personalidade:

- Corajoso.
- Determinado.
- Protetor.
- Observador.
- Respeitoso com a natureza.
- Inicialmente desconfiado.
- Disposto a proteger os sobreviventes.
- Conflituoso diante da necessidade de enfrentar criaturas corrompidas.

Uirá não deverá ser invencível.

Seu crescimento deverá ocorrer durante a jornada.

### 6.2 Características físicas

- Homem indígena adulto.
- Pele morena.
- Cabelos pretos, compridos e parcialmente presos.
- Corpo atlético e funcional.
- Olhos castanhos.
- Expressão determinada.
- Cicatriz discreta próxima à sobrancelha.
- Silhueta facilmente reconhecível.
- Postura firme.
- Movimentação ágil.
- Aparência progressivamente transformada pelos equipamentos.

As características são específicas do personagem fictício, não uma representação universal de pessoas indígenas.

### 6.3 Visual inicial

- Vestimenta de sobrevivência adaptada à floresta e às ruínas urbanas.
- Proteções leves de couro e fibras vegetais.
- Braçadeiras simples.
- Cinturão.
- Calçados resistentes.
- Pequeno amuleto familiar.
- Lança ancestral inicial.
- Detalhes visuais verdes, marrons e dourados.

O visual deverá transmitir a combinação de guerreiro ancestral e sobrevivente de uma cidade devastada.

Evitar excesso de adornos que prejudiquem a leitura visual.

### 6.4 Evolução visual

Estágio 1: Sobrevivente.

Equipamentos simples, aparência vulnerável e poucos detalhes espirituais.

Estágio 2: Guerreiro da Floresta.

Primeiras peças de armadura e marcas espirituais discretas.

Estágio 3: Guardião dos Rios.

Equipamentos aprimorados e efeitos elementais.

Estágio 4: Guardião Ancestral.

Armadura quase completa, presença espiritual intensa.

Estágio 5: Último Guardião.

Armadura completa, efeitos luminosos e transformação especial.

A evolução deverá ser visível dentro do jogo, não apenas nas telas de inventário.

### 6.5 Habilidades iniciais

- Caminhar.
- Correr.
- Saltar.
- Agachar quando aplicável.
- Atacar.
- Executar ataques pesados.
- Defender.
- Realizar parry.
- Esquivar.
- Interagir.
- Utilizar recursos de cura.
- Equipar armas.
- Absorver essência espiritual.

### 6.6 Atributos

- Vitalidade.
- Força.
- Agilidade.
- Resistência.
- Energia espiritual.
- Precisão.
- Defesa.
- Postura.

Os atributos deverão influenciar diretamente a jogabilidade.

### 6.7 Animações obrigatórias

Criar:

- Idle normal.
- Idle de combate.
- Idle cansado.
- Caminhada.
- Corrida.
- Início da corrida.
- Parada.
- Agachamento.
- Preparação do salto.
- Subida.
- Ápice do salto.
- Queda.
- Aterrissagem leve.
- Aterrissagem pesada.
- Esquiva frontal.
- Esquiva traseira.
- Ataque leve 1.
- Ataque leve 2.
- Ataque leve 3.
- Ataque pesado.
- Ataque carregado.
- Ataque aéreo.
- Ataque descendente.
- Defesa.
- Defesa perfeita.
- Contra-ataque.
- Quebra de postura.
- Recebimento de dano.
- Dano crítico.
- Atordoamento.
- Cura.
- Interação.
- Coleta de item.
- Escalada.
- Natação.
- Salto duplo.
- Planar.
- Uso de cada poder.
- Transformação ancestral.
- Vitória.
- Morte.

Cada categoria de arma deverá possuir animações próprias quando necessário.

## 08. PERSONAGENS SECUNDÁRIOS

Criar personagens originais com funções narrativas e mecânicas.

### 7.1 Maíra — A Artesã dos Guardiões

Aparência:

- Mulher indígena adulta.
- Cabelos escuros presos.
- Roupas práticas de artesã.
- Avental reforçado.
- Ferramentas presas ao cinturão.
- Luvas de trabalho.

Personalidade:

- Inteligente.
- Pragmática.
- Bem-humorada.
- Determinada.

Funções:

- Aprimorar armas.
- Reparar equipamentos quando aplicável.
- Restaurar fragmentos da armadura.
- Criar novos equipamentos.
- Explicar materiais encontrados.

Animações:

- Martelar.
- Examinar equipamentos.
- Trabalhar na bancada.
- Entregar objetos.
- Conversar.

### 7.2 Araci — A Guardiã das Memórias

Aparência:

- Mulher indígena idosa.
- Cabelos grisalhos compridos.
- Vestimentas discretas.
- Cajado de madeira.
- Pequenos adornos de origem fictícia.

Personalidade:

- Sábia.
- Paciente.
- Misteriosa.
- Protetora.

Funções:

- Orientar Uirá.
- Revelar partes da história.
- Identificar memórias ancestrais.
- Oferecer missões.
- Auxiliar na recuperação das memórias necessárias ao final canônico.

Animações:

- Caminhar lentamente.
- Meditar.
- Conversar.
- Utilizar o cajado.
- Revelar memórias.

### 7.3 Bento — O Comerciante Sobrevivente

Aparência:

- Homem de meia-idade.
- Barba curta.
- Mochila grande.
- Roupas urbanas desgastadas.
- Bolsas de suprimentos.

Personalidade:

- Comunicativo.
- Engraçado.
- Cauteloso.
- Oportunista sem ser necessariamente desonesto.

Funções:

- Vender consumíveis.
- Comercializar materiais.
- Vender mapas regionais.
- Oferecer informações sobre áreas perigosas.

Animações:

- Organizar mercadorias.
- Carregar mochila.
- Conversar.
- Negociar.

### 7.4 Yaraí — A Exploradora

Aparência:

- Mulher indígena adulta.
- Cabelos curtos.
- Equipamentos de exploração.
- Arco leve.
- Bolsa de mapas.

Personalidade:

- Curiosa.
- Independente.
- Competitiva.
- Corajosa.

Funções:

- Revelar atalhos.
- Indicar segredos.
- Oferecer desafios de exploração.
- Participar de encontros narrativos.
- Auxiliar sobreviventes.

Animações:

- Correr.
- Saltar.
- Examinar mapas.
- Utilizar arco.
- Escalar.

### 7.5 Tainá — O Espírito Guia

Aparência:

- Pequena entidade luminosa fictícia.
- Forma inspirada em uma ave amazônica.
- Asas translúcidas.
- Partículas verdes e douradas.

Personalidade:

- Curiosa.
- Brincalhona.
- Leal.
- Misteriosa.

Funções:

- Acompanhar Uirá em momentos específicos.
- Indicar interações.
- Auxiliar no tutorial.
- Revelar informações sobre criaturas.
- Reagir à corrupção.
- Ajudar a identificar segredos quando o jogador possui os equipamentos necessários.

Não transformar Tainá em uma solução automática para todos os desafios.

Animações:

- Flutuar.
- Voar.
- Pousar.
- Brilhar.
- Reagir ao perigo.
- Desaparecer.
- Reaparecer.

### 7.6 Raul — O Último Sentinela

Aparência:

- Homem adulto.
- Equipamentos improvisados de proteção.
- Roupas urbanas danificadas.
- Escudo artesanal.
- Expressão cansada.

Personalidade:

- Disciplinado.
- Desconfiado.
- Honrado.
- Protetor dos refugiados.

Funções:

- Ensinar técnicas de combate.
- Oferecer desafios.
- Proteger o refúgio.
- Apresentar mecânicas de defesa e parry.

Animações:

- Patrulhar.
- Defender.
- Atacar.
- Treinar.
- Conversar.

### 7.7 O Refúgio

Criar uma região central segura onde os personagens secundários possam ser encontrados.

O refúgio deverá evoluir conforme Uirá resgata sobreviventes e restaura regiões.

Adicionar:

- Ferreiro.
- Comerciante.
- Área de treinamento.
- Santuário.
- Biblioteca de memórias.
- Espaço para exposição de conquistas.
- Novos sobreviventes.
- Alterações visuais conforme a progressão.

## 09. NARRATIVA E FINAL CANÔNICO

O Amanhecer da Amazônia é o único final da campanha principal. Os dois finais alternativos do planejamento anterior ficam fora do escopo. A armadura completa e as memórias essenciais devem ser obtidas pela progressão principal, sem depender de missões opcionais.

### Requisitos narrativos detalhados
Incorporar integralmente o roteiro narrativo aprovado (fornecido separadamente no histórico do projeto), contendo o prólogo, os dez capítulos, os diálogos de entrada e derrota dos chefões, as memórias ancestrais, o confronto final, o epílogo e a cena pós-créditos.
Utilizar a imagem oficial dos dez chefões fornecida pelo responsável pelo projeto como referência visual principal.
1. Preservação da identidade
Não alterar arbitrariamente:

* Aparência dos dez chefões.
* Ordem dos chefões.
* Identidade do protagonista.
* História de Aritana.
* Motivação de Nharok.
* Poderes adquiridos.
* Peças da armadura.
* Diálogos fundamentais.
* Revelações narrativas.
* Sacrifício final de Aritana.

Os chefões deverão ser tratados como personagens com motivações, personalidade, passado e importância narrativa.
2. Cinemáticas
Produzir as seguintes sequências:

* Introdução de Manaus antes da destruição.
* História dos dez guardiões.
* Despertar do Eclipse.
* Destruição de Manaus.
* Apresentação de Uirá.
* Encontro inicial com Araci.
* Entrada de cada região.
* Introdução individual dos dez chefões.
* Transições de fase dos chefões.
* Derrota e purificação dos chefões.
* Aquisição dos poderes.
* Memórias de Aritana.
* Encontro espiritual com a mãe.
* Despertar da armadura completa.
* Revelação da identidade de Nharok.
* Três fases da batalha final.
* Libertação de Aritana.
* Despedida entre pai e filho.
* Renascimento de Manaus.
* Destino dos guardiões.
* Última cena de Uirá.
* Créditos.
* Cena pós-créditos.

Priorizar cinematográficas 2D integradas ao próprio jogo, utilizando sprites, cenários, iluminação, movimentos de câmera, partículas e animações.
Utilizar vídeos pré-renderizados somente quando tecnicamente apropriado.
3. Gepetto e Fairy
Utilizar Gepetto para coordenar a produção das cinematográficas e Fairy para validar sua qualidade.
Garantir:

* Continuidade visual.
* Consistência dos personagens.
* Expressões corporais.
* Movimentação natural.
* Sincronização entre ações e diálogos.
* Transições de câmera.
* Ritmo narrativo.
* Consistência das armas.
* Consistência das armaduras.
* Fluidez das transformações.
* Impacto emocional.

Não modificar o design aprovado dos chefões durante a geração das animações.
4. Pixel Character Craft e Cloud Studio
Utilizar as ferramentas conforme suas funcionalidades efetivamente verificadas para produzir:

* Sprites dos personagens.
* Retratos de diálogo.
* Expressões.
* Poses cinematográficas.
* Spritesheets.
* Cenários narrativos.
* Ilustrações de memórias.
* Efeitos espirituais.
* Transformações dos chefões.
* Variações corrompidas e purificadas.
* Recursos de interface.

Criar referências visuais adicionais para cada personagem, mantendo fidelidade à imagem oficial.
5. Sistema de diálogos
Implementar um sistema de diálogos reutilizável no Godot.
Cada diálogo deverá possuir:

* Identificador.
* Capítulo.
* Personagem.
* Texto.
* Retrato.
* Expressão.
* Evento de ativação.
* Condições narrativas.
* Animação associada.
* Efeito sonoro.
* Controle de câmera.
* Próxima fala.
* Evento de conclusão.

Permitir:

* Avançar diálogos.
* Exibição progressiva do texto.
* Ajustar velocidade.
* Pular cinematográficas.
* Consultar histórico.
* Utilizar legendas.
* Internacionalização futura.

Armazenar diálogos em recursos ou arquivos de dados separados da lógica principal.
Não fixar todos os textos diretamente no código.
6. Comportamento narrativo dos chefões
Cada chefão deverá possuir:

1. Introdução cinematográfica.
2. Diálogo antes da batalha.
3. Animação de preparação.
4. Entrada da barra de vida.
5. Primeira fase.
6. Transições de fase.
7. Falas contextuais durante o combate.
8. Animação de derrota.
9. Purificação.
10. Diálogo após a derrota.
11. Entrega voluntária do poder espiritual.
12. Registro da memória ancestral.
13. Alteração ambiental da região.
14. Atualização do bestiário.
15. Atualização da progressão narrativa.

Os nove guardiões não deverão morrer definitivamente na campanha principal.
Sua derrota representa a destruição da corrupção e a recuperação de sua consciência.
Nharok deverá possuir um tratamento narrativo diferente.
7. Memórias ancestrais
Criar um sistema de memórias colecionáveis.
As memórias deverão revelar progressivamente:

* A existência de Aritana.
* A relação entre Aritana e Uirá.
* A doença e morte da mãe.
* A tentativa de negociação com Nharok.
* A abertura parcial da prisão.
* O sacrifício de Aritana.
* A utilização de seu corpo como hospedeiro.
* A conexão espiritual de Uirá com o Eclipse.
* A verdadeira finalidade da armadura.
* A solução para encerrar a corrupção.

As revelações não deverão ser antecipadas indevidamente por diálogos, itens ou descrições.
8. Transformação ambiental
Após a derrota de cada guardião, modificar progressivamente a região correspondente.
Exemplos:

* Parque do Mindu: vegetação recupera suas cores.
* Reserva Ducke: animais retornam.
* Distrito Industrial: incêndios diminuem.
* Porto: águas se tornam mais tranquilas.
* Ponta Negra: ilusões desaparecem.
* Encontro das Águas: correntezas são estabilizadas.
* Cemitério: almas são libertadas.
* Floresta dos Ecos: pesadelos desaparecem.
* Centro Histórico: raízes deixam de destruir construções.
* Teatro Amazonas: Eclipse é encerrado.

Manter inimigos residuais quando necessário para exploração e progressão, justificando narrativamente a corrupção remanescente.
9. Falas dinâmicas
Criar falas adicionais para:

* Primeira entrada na arena.
* Retorno após morte.
* Mudança de fase.
* Vida baixa.
* Ataques especiais.
* Vitória do chefão.
* Derrota do chefão.
* Purificação.
* Encontros posteriores.

Evitar repetição excessiva.
Após a primeira tentativa contra um chefão, permitir introduções reduzidas para preservar o ritmo Soulslike.
10. Final principal
O final canônico deverá ser O Amanhecer da Amazônia.
O jogador deverá compreender que:

* Nharok não é simplesmente uma entidade maligna.
* Seu desejo de eliminar a morte tornou-se uma obsessão pelo controle.
* Aritana tentou salvar sua esposa.
* Uirá possui uma conexão com a corrupção.
* A armadura permite controlar essa energia.
* Os nove guardiões foram libertados.
* Aritana precisa fechar a prisão pelo outro lado.
* Uirá aceita a despedida e encerra o ciclo iniciado pelo pai.
* Manaus começa a ser reconstruída.
* Uirá passa a ensinar uma nova geração de guardiões.

Preservar o impacto emocional da despedida.
11. Pós-jogo
Após o encerramento:

* Desbloquear Ascensão Ancestral.
* Permitir exploração das regiões restauradas.
* Permitir concluir missões pendentes.
* Permitir recuperar peças opcionais quando aplicável.
* Permitir conversar com os guardiões libertados.
* Apresentar novos diálogos dos sobreviventes.
* Permitir iniciar New Game+.
* Disponibilizar modo de revanche contra chefões quando implementado.

Não ressuscitar Aritana arbitrariamente.
Não desfazer a vitória de Uirá apenas para justificar uma continuação.
12. Documentação
Criar e manter:

* STORY.md
* PROLOGUE.md
* CHAPTERS.md
* CHARACTER_LORE.md
* BOSS_DIALOGUES.md
* ANCESTRAL_MEMORIES.md
* CUTSCENES.md
* ENDING.md
* DIALOGUE_SYSTEM.md
* NARRATIVE_TESTS.md

13. Validação
Testar:

* Ordem das revelações.
* Ativação dos diálogos.
* Cinematográficas.
* Transições de fase.
* Repetição após morte.
* Salvamento durante eventos.
* Desbloqueio das memórias.
* Purificação dos chefões.
* Entrega dos poderes.
* Alterações ambientais.
* Continuidade narrativa.
* Condições do final.
* Créditos.
* Cena pós-créditos.

Não declarar uma cinematográfica concluída apenas porque suas imagens foram geradas.
Validar a sequência completa dentro do jogo.
O objetivo é fazer com que cada batalha tenha significado narrativo e emocional, transformando UIRÁ — O Último Guardião em uma experiência memorável, e não apenas em uma sequência de combates.


---

# Parte 3 — Direção artística e produção

## 10. DIREÇÃO ARTÍSTICA

Criar uma identidade visual original baseada em fantasia sombria amazônica.

### Paleta principal

- Verde floresta.
- Verde espiritual.
- Marrom madeira.
- Preto profundo.
- Cinza urbano.
- Dourado envelhecido.
- Vermelho corrupção.
- Azul fluvial.
- Roxo sobrenatural.

### Características

- Pixel art detalhada.
- Silhuetas marcantes.
- Iluminação atmosférica.
- Cenários em múltiplas camadas.
- Paralaxe.
- Vegetação animada.
- Chuva.
- Névoa.
- Partículas.
- Reflexos.
- Sombras.
- Ruínas urbanas.
- Arquitetura inspirada em Manaus.
- Contraste entre natureza e destruição.

### Resoluções de referência

Adotar inicialmente:

- Tiles: 32 × 32 pixels.
- Protagonista: célula de referência de 64 × 96 pixels.
- Inimigos pequenos: 32 × 32 a 64 × 64 pixels.
- Inimigos médios: 64 × 96 a 128 × 128 pixels.
- Inimigos grandes: 128 × 128 a 256 × 256 pixels.
- Chefões gigantes: resolução variável conforme suas dimensões.
- Ícones: 32 × 32 ou 64 × 64 pixels.

Esses valores são referências iniciais.

Validar as proporções em uma cena real antes de estabelecer o padrão definitivo.

Não redimensionar sprites arbitrariamente de maneira que a densidade dos pixels fique inconsistente.

## 11. PIPELINE DE PRODUÇÃO DE PERSONAGENS

Utilizar Pixel Character Craft, Gepetto, Fairy e Cloud Studio conforme suas capacidades verificadas.

Para cada personagem:

1. Criar ficha de identidade.
2. Definir aparência.
3. Definir personalidade.
4. Definir função narrativa.
5. Definir proporções.
6. Criar conceito visual.
7. Criar referências frontal, lateral e traseira quando úteis.
8. Definir paleta.
9. Criar sprite base.
10. Criar equipamentos.
11. Criar animações.
12. Validar com Fairy.
13. Corrigir inconsistências.
14. Exportar spritesheets.
15. Gerar metadados.
16. Configurar pivôs.
17. Configurar colisões.
18. Configurar hitboxes.
19. Configurar estados.
20. Integrar ao Godot.
21. Executar testes dentro do jogo.
22. Registrar versão e aprovação.

Cada personagem deverá possuir um identificador único.

Preservar referências visuais para impedir que futuras animações alterem sua aparência.

Exportar, quando possível:

- PNG com transparência.
- Spritesheets.
- Quadros individuais.
- JSON de metadados.
- Paleta de cores.
- Arquivo-fonte editável.
- Prévia animada.
- Informações de licença.

## 12. PIPELINE DE ANIMAÇÃO

A Gepetto deverá planejar e coordenar a produção.

A Fairy deverá validar e corrigir.

### Princípios obrigatórios

- Antecipação.
- Ação.
- Impacto.
- Recuperação.
- Continuidade.
- Peso.
- Equilíbrio.
- Legibilidade.
- Consistência anatômica.
- Consistência de equipamentos.
- Fluidez.

### Referências iniciais de quadros

| Animação          | Quadros sugeridos     |
| ----------------- | --------------------- |
| Idle              | 6–10                  |
| Caminhada         | 8–12                  |
| Corrida           | 8–12                  |
| Salto             | 6–10                  |
| Esquiva           | 6–10                  |
| Ataque leve       | 8–12                  |
| Ataque pesado     | 12–20                 |
| Parry             | 6–10                  |
| Dano              | 4–8                   |
| Morte             | 12–24                 |
| Transformação     | 20–40                 |
| Ataques especiais | Conforme complexidade |

Não fixar esses valores como obrigação.

Adaptar quantidade de quadros, duração e ritmo conforme cada ação.

O jogo deverá buscar 60 FPS de execução, mas as animações em pixel art poderão utilizar taxas próprias de reprodução.

Não confundir FPS do jogo com FPS das animações.

Evitar interpolação que produza borrões ou destrua a estética pixel art.

### Critérios de rejeição

Rejeitar animações que apresentem:

- Mudanças de rosto.
- Alterações involuntárias de roupa.
- Armas desaparecendo.
- Membros extras.
- Proporções inconsistentes.
- Deslizamento excessivo dos pés.
- Quadros desalinhados.
- Tremulação.
- Mudanças arbitrárias de cor.
- Movimentos rígidos.
- Ataques sem antecipação.
- Impactos sem peso.
- Loops com saltos visuais.

Não depender exclusivamente de geração de vídeo para produzir sprites utilizáveis.

Quando necessário, utilizar edição manual, animação por camadas, técnicas tradicionais de pixel art e ferramentas gratuitas complementares.

## 13. SISTEMA DE PRODUÇÃO E CATÁLOGO DE ASSETS

Criar um catálogo central de recursos.

Registrar:

- Identificador.
- Nome.
- Categoria.
- Personagem associado.
- Região.
- Ferramenta utilizada.
- Arquivo-fonte.
- Arquivo exportado.
- Resolução.
- Quantidade de quadros.
- Paleta.
- Licença.
- Versão.
- Status.
- Resultado da validação.

Estados possíveis:

- Planejado.
- Em produção.
- Gerado.
- Em revisão.
- Reprovado.
- Corrigido.
- Aprovado.
- Integrado.
- Testado.

Criar scripts para verificar:

- Arquivos ausentes.
- Sprites duplicados.
- Dimensões inconsistentes.
- Transparência.
- Nomenclatura.
- Metadados.
- Referências quebradas.
- Licenças não identificadas.

Permitir regenerar apenas um recurso específico sem reconstruir toda a biblioteca.

Preservar os recursos já aprovados.

## 14. SISTEMA DE ÁUDIO

Criar identidade sonora própria.

### Ambientes

- Chuva.
- Floresta.
- Rios.
- Vento.
- Insetos.
- Animais.
- Ruínas.
- Máquinas.
- Ecos.
- Corrupção espiritual.

### Personagens

- Passos.
- Corrida.
- Salto.
- Aterrissagem.
- Respiração.
- Ataques.
- Defesa.
- Parry.
- Dano.
- Morte.

### Chefões

Cada chefão deverá possuir:

- Tema musical próprio.
- Som de entrada.
- Sons de ataque.
- Sons de transformação.
- Sons de mudança de fase.
- Tema de vitória.

Utilizar músicas originais ou devidamente licenciadas.

Evitar reproduzir músicas protegidas de outros jogos.

Pesquisar referências culturais com cuidado, sem utilizar cantos ou práticas sagradas reais de maneira inadequada.


---

# Parte 4 — Jogabilidade e sistemas

## 15. SISTEMA DE COMBATE

Implementar combate Soulslike 2D responsivo e estratégico.

### Recursos

- Vida.
- Stamina.
- Energia espiritual.
- Postura.
- Recursos de cura.

### Mecânicas

- Ataques leves.
- Ataques pesados.
- Combos.
- Ataques carregados.
- Ataques aéreos.
- Ataques descendentes.
- Defesa.
- Parry.
- Contra-ataque.
- Esquiva.
- Quebra de postura.
- Dano crítico.
- Vulnerabilidades.
- Resistências.
- Dano elemental.
- Efeitos temporários.

### Responsividade

Implementar:

- Input buffering.
- Coyote time.
- Hitstop.
- Janelas configuráveis de invulnerabilidade.
- Cancelamento controlado de animações.
- Feedback de impacto.
- Tremor de câmera configurável.
- Efeitos de partículas.
- Sons distintos de acerto e defesa.

Cada ataque deverá possuir:

- Preparação.
- Janela ativa.
- Recuperação.
- Dano.
- Consumo de stamina.
- Alcance.
- Hitbox.
- Dano de postura.
- Possíveis efeitos adicionais.

Sincronizar os eventos de combate com as animações.

Não utilizar a imagem do sprite como substituta direta de uma hitbox bem definida.

## 16. SISTEMA DE ARMAS

### Lança ancestral

Arma inicial.

Características:

- Alcance elevado.
- Velocidade intermediária.
- Estocadas.
- Ataques precisos.

Habilidade especial: perfuração espiritual.

### Tacape

Características:

- Dano elevado.
- Velocidade reduzida.
- Alto dano de postura.

Habilidade especial: esmagamento ancestral.

### Arco espiritual

Características:

- Combate à distância.
- Disparos carregados.
- Consumo de recursos configurável.

Habilidade especial: flecha espiritual perfurante.

### Lâminas duplas

Características:

- Alta velocidade.
- Alcance reduzido.
- Combos extensos.

Habilidade especial: dança das lâminas.

### Machado ancestral

Características:

- Ataques amplos.
- Dano elevado.
- Consumo maior de stamina.

Habilidade especial: ruptura circular.

### Espada do Guardião

Características:

- Equilíbrio entre velocidade, alcance e dano.
- Boa capacidade defensiva.

Habilidade especial: corte espiritual.

Cada arma deverá possuir:

- Sprite.
- Ícone.
- Animações.
- Estatísticas.
- Níveis de aprimoramento.
- Materiais necessários.
- Descrição narrativa.
- Efeitos.
- Sons.
- Habilidades.

## 17. SISTEMA DE INTELIGÊNCIA ARTIFICIAL

Criar uma arquitetura reutilizável de comportamentos.

Estados comuns:

- Idle.
- Patrulha.
- Investigação.
- Detecção.
- Perseguição.
- Preparação de ataque.
- Ataque.
- Defesa.
- Esquiva.
- Recuperação.
- Atordoamento.
- Retirada.
- Morte.

Arquétipos:

- Inimigo terrestre.
- Inimigo aéreo.
- Inimigo aquático.
- Inimigo de longo alcance.
- Inimigo blindado.
- Inimigo de emboscada.
- Inimigo invocador.
- Inimigo regenerativo.
- Inimigo de elite.
- Chefão.

Cada inimigo deverá possuir:

- Vida.
- Dano.
- Velocidade.
- Alcance de percepção.
- Alcance de ataque.
- Resistências.
- Fraquezas.
- Postura.
- Tempo de recuperação.
- Recompensas.
- Comportamentos configuráveis.
- Animações.
- Sons.

Chefões deverão possuir:

- Controlador de fases.
- Seleção contextual de ataques.
- Transições.
- Janelas de vulnerabilidade.
- Controle de arena.
- Invocações.
- Condições de vitória.
- Eventos narrativos.

Evitar repetição excessiva do mesmo ataque.

A inteligência artificial não deverá ler diretamente os comandos do jogador para realizar contra-ataques injustos.

## 18. SISTEMA DE HABILIDADES DOS CHEFÕES

Cada chefão derrotado concede uma habilidade permanente.

| Chefão       | Habilidade          | Combate               | Exploração                      |
| ------------ | ------------------- | --------------------- | ------------------------------- |
| Curupira     | Passo Fantasma      | Esquiva espiritual    | Travessia de obstáculos         |
| Mapinguari   | Fúria Ancestral     | Ataque pesado         | Destruir barreiras              |
| Boitatá      | Chama Espiritual    | Dano de fogo          | Ativar mecanismos               |
| Iara         | Bênção das Águas    | Mobilidade aquática   | Exploração submersa             |
| Boto         | Reflexo Espiritual  | Distrair inimigos     | Ativar mecanismos               |
| Cobra Grande | Força dos Rios      | Projétil espiritual   | Mecanismos hidráulicos          |
| Matinta      | Asas da Noite       | Mobilidade aérea      | Salto duplo e planar            |
| Jurupari     | Domínio das Sombras | Mobilidade espiritual | Atravessar barreiras            |
| Aramã        | Coração da Floresta | Regeneração           | Interações vegetais específicas |
| Nharok       | Ascensão Ancestral  | Transformação         | Conteúdo pós-jogo               |

Permitir equipar poderes ativos em espaços configuráveis.

Habilidades essenciais de exploração deverão permanecer disponíveis após desbloqueadas, evitando que o jogador fique preso por trocar seu conjunto de combate.

Implementar custos, duração e recarga quando apropriado.

## 19. ARMADURA LENDÁRIA

Nome: Armadura dos Dez Guardiões.

Cada peça deverá possuir aparência, atributo, habilidade, descrição narrativa, ícone e animação de equipar.

### 01 — Elmo dos Ancestrais

Visual: proteção de madeira ancestral fictícia com detalhes dourados.

Habilidade: revela passagens secretas.

### 02 — Ombreiras do Jaguar

Visual: proteção inspirada na silhueta de um felino.

Habilidade: aumenta dano crítico.

### 03 — Braçadeiras do Sol

Visual: braçadeiras douradas com energia flamejante.

Habilidade: fortalece ataques elementais.

### 04 — Máscara Espiritual

Visual: máscara original com detalhes luminosos.

Habilidade: resistência a maldições.

### 05 — Luvas do Guardião

Visual: luvas reforçadas com inscrições fictícias.

Habilidade: melhora defesa perfeita.

### 06 — Peitoral da Terra

Visual: proteção robusta com madeira, metal e detalhes verdes.

Habilidade: redução de dano físico.

### 07 — Botas do Vento

Visual: calçados leves com detalhes espirituais.

Habilidade: redução do consumo de stamina na esquiva.

### 08 — Cinturão das Raízes

Visual: fibras vegetais entrelaçadas com núcleo luminoso.

Habilidade: aumenta stamina.

### 09 — Grevas da Tempestade

Visual: proteção de pernas com detalhes azulados.

Habilidade: aumenta velocidade.

### 10 — Amuleto da Vida

Visual: cristal espiritual protegido por uma estrutura dourada.

Habilidade: melhora recuperação de vida.

### Bônus de conjunto

Duas peças: resistência adicional.

Quatro peças: melhoria da recuperação de stamina.

Seis peças: fortalecimento de habilidades espirituais.

Oito peças: aumento de resistência à corrupção.

Dez peças: desbloqueio da Forma do Guardião Ancestral.

### Transformação ancestral

Alterações visuais:

- Armadura luminosa.
- Olhos brilhantes.
- Aura verde e dourada.
- Partículas.
- Rastros espirituais.
- Animações especiais.
- Efeitos próprios nas armas.

Alterações mecânicas:

- Aumento temporário de poder.
- Melhoria da resistência.
- Ataques espirituais aprimorados.
- Combinações especiais.

A transformação deverá possuir custo, duração e recarga.

Não tornar o jogador permanentemente invencível.

## 20. EQUIPAMENTOS VISÍVEIS NO PERSONAGEM

Implementar sistema de equipamentos em camadas sempre que tecnicamente viável.

Camadas possíveis:

- Corpo.
- Cabeça.
- Cabelo.
- Vestimenta.
- Peitoral.
- Ombreiras.
- Braçadeiras.
- Luvas.
- Cinturão.
- Grevas.
- Botas.
- Máscara.
- Amuleto.
- Arma.
- Efeitos.

Sincronizar todas as camadas com o quadro atual da animação.

Utilizar pivôs e pontos de ancoragem padronizados.

Evitar produzir manualmente todas as combinações possíveis de equipamentos quando uma arquitetura modular puder resolver o problema.

Caso Pixel Character Craft não ofereça suporte adequado, investigar uma solução complementar de composição de sprites.

## 21. SISTEMA DE PROGRESSÃO

Criar a moeda Essência Ancestral.

O jogador poderá obtê-la ao:

- Derrotar inimigos.
- Derrotar chefões.
- Explorar.
- Concluir missões.
- Encontrar recursos espirituais.

Permitir evoluir:

- Vitalidade.
- Força.
- Agilidade.
- Resistência.
- Energia espiritual.
- Precisão.
- Defesa.

Criar três caminhos de especialização.

### Caminho do Guerreiro

Foco em força, defesa, armas pesadas e postura.

### Caminho do Caçador

Foco em velocidade, esquiva, ataques críticos e armas leves.

### Caminho do Guardião Espiritual

Foco em energia espiritual, poderes elementais e regeneração.

Permitir combinações entre especializações.

## 22. MORTE E RECUPERAÇÃO

Ao morrer:

- Executar animação de morte.
- Registrar o local.
- Retornar ao último santuário.
- Restaurar recursos conforme as regras.
- Deixar essência recuperável no local da morte.

O jogador poderá retornar e recuperar a essência.

Uma nova morte antes da recuperação poderá eliminar a essência anterior.

Não remover:

- Armas permanentes.
- Armaduras.
- Poderes adquiridos.
- Progresso narrativo.
- Chefões derrotados.

Evitar situações em que a essência fique permanentemente inacessível por falha de posicionamento.

## 23. SANTUÁRIOS ANCESTRAIS

Criar pontos de descanso espalhados pelos mapas.

Funções:

- Salvar progresso.
- Recuperar vida.
- Restaurar stamina.
- Recuperar recursos de cura.
- Evoluir atributos.
- Equipar habilidades.
- Alterar equipamentos.
- Teletransportar entre santuários desbloqueados.

Ao descansar, inimigos comuns poderão reaparecer.

Chefões derrotados não deverão reaparecer na campanha normal.

Criar animação de descanso, efeitos espirituais e sons exclusivos.

## 24. SISTEMA DE EXPLORAÇÃO

Criar mapas interconectados.

Não estruturar o jogo apenas como dez fases lineares.

Cada região deverá possuir:

- Caminho principal.
- Caminhos secundários.
- Segredos.
- Atalhos.
- Áreas bloqueadas.
- Plataformas.
- Santuários.
- Baús.
- Recursos.
- Inimigos.
- Miniarenas.
- Arena do chefão.
- Peça da armadura.

Criar conexões desbloqueadas por habilidades.

Exemplos:

- Barreiras quebráveis com Fúria Ancestral.
- Áreas submersas com Bênção das Águas.
- Plataformas elevadas com Asas da Noite.
- Portais com Domínio das Sombras.
- Mecanismos de fogo com Chama Espiritual.

Garantir que nenhuma habilidade essencial dependa de acessar previamente uma área bloqueada por ela mesma.

## 25. SISTEMA DE ITENS

Criar categorias:

- Armas.
- Armaduras.
- Consumíveis.
- Materiais.
- Relíquias.
- Itens de missão.
- Fragmentos de memória.
- Mapas.
- Recursos espirituais.

Exemplos:

- Frasco de essência vital.
- Resina espiritual.
- Fragmento de cristal.
- Madeira ancestral.
- Metal corrompido.
- Escama espiritual.
- Flor luminosa.
- Pedra do Eclipse.

Cada item deverá possuir:

- Identificador.
- Nome.
- Descrição.
- Ícone.
- Raridade.
- Categoria.
- Valor.
- Efeito.
- Origem.
- Quantidade máxima quando aplicável.

## 26. INTERFACE DO JOGO

Criar HUD minimalista.

Exibir:

- Vida.
- Stamina.
- Energia espiritual.
- Recursos de cura.
- Habilidades equipadas.
- Essência acumulada.

Durante chefões:

- Nome.
- Título.
- Barra de vida.
- Indicadores de fase quando apropriado.

Criar telas:

- Menu principal.
- Novo jogo.
- Continuar.
- Seleção de arquivo salvo.
- Inventário.
- Equipamentos.
- Atributos.
- Árvore de habilidades.
- Mapa.
- Bestiário.
- Diário.
- Missões.
- Configurações.
- Créditos.
- Pausa.
- Morte.
- Vitória.
- Final canônico, epílogo e cena pós-créditos.

A identidade visual deverá combinar madeira escura, dourado envelhecido, verde espiritual e elementos discretos de corrupção.

Não poluir a tela com informações desnecessárias.

## 27. BESTIÁRIO

Criar um bestiário desbloqueado progressivamente.

Cada criatura deverá possuir:

- Nome.
- Ilustração.
- Sprite animado quando possível.
- Região.
- Descrição.
- Comportamento.
- Fraquezas descobertas.
- Resistências conhecidas.
- Materiais obtidos.
- Quantidade derrotada.
- Informações narrativas.

Para chefões, incluir:

- História.
- Fases.
- Habilidade adquirida.
- Registro da vitória.
- Informações descobertas durante a batalha.

Não revelar automaticamente todos os segredos de inimigos ainda não encontrados.

## 28. SISTEMA DE SALVAMENTO

Implementar:

- Salvamento automático.
- Salvamento em santuários.
- Múltiplos arquivos.
- Registro de progresso.
- Inventário.
- Equipamentos.
- Atributos.
- Habilidades.
- Chefões derrotados.
- Missões.
- Regiões descobertas.
- Configurações.
- Versão do arquivo salvo.

Utilizar gravação segura e mecanismos de recuperação quando possível.

Testar interrupções durante salvamento.

Não perder progresso silenciosamente.

## 29. ACESSIBILIDADE E CONFIGURAÇÕES

Implementar:

- Teclado e mouse.
- Controle.
- Remapeamento.
- Volume individual.
- Legendas.
- Ajuste de tamanho de texto.
- Redução de tremor de câmera.
- Redução de flashes.
- Opções de contraste.
- Modo janela.
- Tela cheia.
- Resolução.
- Limite de FPS.
- Qualidade de partículas.
- Qualidade de iluminação.
- Configurações de desempenho.

Preservar a identidade Soulslike sem utilizar efeitos visuais que tornem ataques desnecessariamente ilegíveis.

## 30. NEW GAME+

Após concluir o jogo, permitir iniciar uma nova jornada preservando elementos previamente definidos.

Possibilidades:

- Manter armas.
- Manter equipamentos.
- Manter atributos.
- Manter poderes de combate.
- Desbloquear Ascensão Ancestral.
- Aumentar dificuldade.
- Introduzir padrões adicionais.
- Adicionar recompensas exclusivas.

Reavaliar habilidades de exploração para evitar quebra da progressão narrativa.

Criar opcionalmente um modo de revanche contra chefões.


---

# Parte 5 — Campanha: mapas, inimigos e chefões

## 31. MAPA 01 — PARQUE DO MINDU

### Ambientação

Floresta urbana devastada.

Trilhas destruídas, pontes quebradas, árvores gigantes, construções abandonadas e vegetação corrompida.

### Mecânicas

- Tutorial.
- Plataformas básicas.
- Armadilhas.
- Caminhos secretos.
- Primeiros atalhos.
- Introdução ao combate.

### Inimigos

#### Rastejante de Raízes

Aparência: pequena criatura vegetal com quatro membros e olhos vermelhos.

Comportamento: rasteja pelo chão e realiza investidas curtas.

Função: ensinar esquiva e ataques baixos.

Fraqueza: recuperação após investidas.

#### Caçador Corrompido

Aparência: humanoide tomado por raízes, com lança improvisada.

Comportamento: patrulha, aproxima-se e executa estocadas.

Função: ensinar distância de combate e parry.

#### Vespa da Névoa

Aparência: inseto voador com asas translúcidas e abdômen luminoso.

Comportamento: circula o jogador e realiza mergulhos.

Função: ensinar ataques aéreos.

#### Flor Devoradora

Aparência: planta carnívora gigante com espinhos.

Comportamento: permanece fixa e ataca quando o jogador se aproxima.

Função: ensinar observação e controle de espaço.

#### Sentinela de Madeira

Aparência: criatura humanoide formada por troncos.

Comportamento: ataques lentos, pesados e previsíveis.

Função: ensinar quebra de postura.

### Peça da armadura

Elmo dos Ancestrais.

### Chefão 01 — CURUPIRA, O GUARDIÃO CORROMPIDO

Aparência:

- Humanoide ágil.
- Cabelos vermelhos flamejantes.
- Pés voltados para trás.
- Corpo marcado pela corrupção.
- Olhos luminosos.
- Garras espirituais.

Personalidade:

- Protetor da floresta.
- Confuso pela corrupção.
- Territorial.
- Imprevisível.

Tamanho: aproximadamente 1,3 vez a altura de Uirá.

Estilo de combate: velocidade e ilusão.

Ataques:

- Investida veloz.
- Corte duplo.
- Salto sobre o jogador.
- Armadilha de raízes.
- Clone ilusório.
- Ataque pelas costas.

Fase 1: ataques rápidos e previsíveis.

Fase 2: aumento de velocidade, clones e combinações.

Fraqueza: recuperação após ataques combinados.

Animações exclusivas:

- Corrida sobrenatural.
- Criação de clones.
- Invocação de raízes.
- Desaparecimento.
- Reaparecimento.
- Libertação da corrupção.

Recompensa: Passo Fantasma.

Permite esquiva espiritual e travessia de obstáculos específicos.

Dificuldade: 3/10.

## 32. MAPA 02 — RESERVA ADOLPHO DUCKE

### Ambientação

Floresta densa, cavernas, árvores colossais, plataformas naturais e áreas subterrâneas.

### Mecânicas

- Exploração vertical.
- Inimigos camuflados.
- Obstáculos destrutíveis.
- Caminhos alternativos.

### Inimigos

#### Jaguar Sombrio

Felino corrompido que utiliza emboscadas, saltos e ataques velozes.

#### Aranha das Copas

Aranha gigante que lança teias, desce de árvores e restringe movimentos.

#### Macaco Espectral

Criatura ágil que salta entre plataformas e lança objetos.

#### Besouro Blindado

Inseto de carapaça resistente, vulnerável após investidas.

#### Gigante de Musgo

Criatura pesada formada por pedras e vegetação, com ataques de esmagamento.

### Peça da armadura

Ombreiras do Jaguar.

### Chefão 02 — MAPINGUARI, O DEVORADOR

Aparência:

- Criatura colossal.
- Pelagem escura.
- Olho central.
- Boca monstruosa no abdômen.
- Braços longos.
- Garras enormes.
- Marcas de corrupção.

Personalidade:

- Territorial.
- Agressivo.
- Dominado pela fome sobrenatural.

Tamanho: aproximadamente quatro vezes a altura de Uirá.

Ataques:

- Esmagamento frontal.
- Investida.
- Agarrão.
- Rugido.
- Onda de impacto.
- Golpe duplo.

Fase 1: força bruta.

Fase 2: ataques encadeados e maior agressividade.

Fraqueza: recuperação após esmagamentos.

Animações exclusivas:

- Rugido.
- Agarrão.
- Investida.
- Esmagamento.
- Atordoamento.
- Libertação espiritual.

Recompensa: Fúria Ancestral.

Permite ataques pesados capazes de destruir determinadas barreiras.

Dificuldade: 4/10.

## 33. MAPA 03 — DISTRITO INDUSTRIAL

### Ambientação

Fábricas abandonadas, estruturas metálicas, tubulações, máquinas possuídas, fogo e vegetação invasora.

### Mecânicas

- Plataformas móveis.
- Calor.
- Máquinas perigosas.
- Mecanismos industriais.
- Barreiras destrutíveis.

### Inimigos

#### Operário Corrompido

Humanoide com equipamentos industriais danificados e ataques pesados.

#### Autômato de Sucata

Máquina possuída formada por peças metálicas, capaz de realizar investidas.

#### Salamandra de Cinzas

Criatura flamejante que lança pequenas rajadas de fogo.

#### Drone Possuído

Máquina voadora que patrulha e dispara energia corrompida.

#### Colosso Industrial

Inimigo pesado com proteção metálica e golpes de grande impacto.

### Peça da armadura

Braçadeiras do Sol.

### Chefão 03 — BOITATÁ, A SERPENTE DAS CINZAS

Aparência:

- Serpente gigantesca.
- Corpo formado por escamas flamejantes.
- Olhos luminosos.
- Rastros de fogo.
- Núcleo espiritual visível.

Personalidade:

- Antigo protetor.
- Consumido por uma chama corrompida.
- Agressivo enquanto dominado.

Ataques:

- Rajada de fogo.
- Investida serpentina.
- Explosão circular.
- Chuva de brasas.
- Rastro flamejante.
- Ataque subterrâneo.

Fase 1: controle de espaço.

Fase 2: transformação em serpente de fogo espiritual.

Fraqueza: núcleo exposto após determinados ataques.

Animações exclusivas:

- Movimento serpentino.
- Enrolamento.
- Investida.
- Expansão das chamas.
- Explosão.
- Purificação.

Recompensa: Chama Espiritual.

Permite ataques de fogo e ativação de mecanismos específicos.

Dificuldade: 5/10.

## 34. MAPA 04 — PORTO DOS AFOGADOS

### Ambientação

Porto de Manaus parcialmente submerso, barcos abandonados, plataformas instáveis e armazéns inundados.

### Mecânicas

- Plataformas flutuantes.
- Correntezas.
- Variação do nível da água.
- Inimigos aquáticos.
- Áreas submersas desbloqueáveis.

### Inimigos

#### Afogado

Humanoide corrompido que emerge da água e tenta agarrar o jogador.

#### Piranha Espiritual

Peixe agressivo que realiza saltos e ataques em grupo.

#### Caranguejo de Ferro

Criatura blindada com pinças enormes e ataques laterais.

#### Sereia Menor

Espírito aquático que utiliza projéteis e encantamentos temporários.

#### Enguia da Tempestade

Criatura elétrica que energiza pequenas regiões da água.

### Peça da armadura

Máscara Espiritual.

### Chefão 04 — IARA, A VOZ DO ABISMO

Aparência:

- Entidade aquática.
- Cabelos longos flutuantes.
- Cauda coberta por escamas escuras.
- Olhos luminosos.
- Adornos espirituais.
- Presença simultaneamente majestosa e ameaçadora.

Personalidade:

- Melancólica.
- Misteriosa.
- Corrompida pela influência do Eclipse.

Ataques:

- Ondas.
- Canto espiritual.
- Projéteis aquáticos.
- Invocação de criaturas.
- Correntes de água.
- Ataque em mergulho.

Fase 1: magia e controle de distância.

Fase 2: elevação do nível da água e ataques aquáticos combinados.

Fraqueza: interrupção ou esquiva correta de determinados encantamentos.

Animações exclusivas:

- Natação.
- Canto.
- Mergulho.
- Invocação.
- Transformação.
- Purificação.

Recompensa: Bênção das Águas.

Permite respirar e explorar áreas subaquáticas.

Dificuldade: 6/10.

## 35. MAPA 05 — PONTA NEGRA

### Ambientação

Praia devastada, hotéis abandonados, estruturas destruídas, névoa e ilusões.

### Mecânicas

- Caminhos ilusórios.
- Inimigos metamorfos.
- Espelhos espirituais.
- Plataformas ocultas.

### Inimigos

#### Reflexo Perdido

Cópia espectral que imita determinados movimentos do jogador.

#### Metamorfo

Criatura que alterna entre forma humanoide e monstruosa.

#### Espectro da Névoa

Inimigo que desaparece temporariamente e reaparece com sinalização visual.

#### Máscara Flutuante

Entidade espiritual que dispara projéteis.

#### Guardião Ilusório

Guerreiro espectral que utiliza cópias e ataques falsos.

### Peça da armadura

Luvas do Guardião.

### Chefão 05 — BOTO, O SENHOR DAS MÁSCARAS

Aparência inicial:

- Humanoide elegante.
- Roupas claras desgastadas.
- Chapéu.
- Máscara espiritual.
- Olhos rosados luminosos.

Aparência transformada:

- Criatura híbrida aquática.
- Membros alongados.
- Escamas.
- Energia ilusória.

Personalidade:

- Carismático.
- Manipulador enquanto corrompido.
- Enigmático.

Ataques:

- Criação de clones.
- Teletransporte.
- Projéteis ilusórios.
- Ataques falsos.
- Transformação.
- Investida aquática.

Fase 1: ilusão e manipulação.

Fase 2: forma monstruosa e ataques físicos combinados com clones.

Fraqueza: identificar o corpo verdadeiro por pistas visuais e sonoras.

Animações exclusivas:

- Criação de reflexos.
- Troca de posição.
- Transformação.
- Desaparecimento.
- Purificação.

Recompensa: Reflexo Espiritual.

Permite criar uma cópia temporária para distrair inimigos e ativar mecanismos compatíveis.

Dificuldade: 6,5/10.

## 36. MAPA 06 — ENCONTRO DAS ÁGUAS

### Ambientação

Região fluvial gigantesca, águas escuras e claras, ruínas submersas, ilhas e estruturas flutuantes.

### Mecânicas

- Natação.
- Correntezas.
- Exploração subaquática.
- Plataformas destrutíveis.
- Mudanças ambientais.

### Inimigos

#### Serpente Fluvial

Criatura aquática que realiza investidas rápidas.

#### Peixe Abissal

Monstro de grande boca que ataca em áreas profundas.

#### Jacaré Corrompido

Predador pesado com ataques de mordida e cauda.

#### Guardião Submerso

Entidade humanoide que utiliza lança e magia aquática.

#### Polvo Espiritual

Criatura fictícia de tentáculos que controla determinadas plataformas e passagens.

### Peça da armadura

Peitoral da Terra.

### Chefão 06 — COBRA GRANDE, A DEVORADORA DOS RIOS

Aparência:

- Serpente colossal.
- Escamas negras e douradas.
- Olhos gigantes.
- Marcas espirituais.
- Corpo parcialmente submerso.

Personalidade:

- Antiga entidade dos rios.
- Dominada por uma corrupção intensa.

Escala: muito superior ao protagonista.

O corpo poderá ocupar múltiplas áreas da arena.

Ataques:

- Mordida colossal.
- Onda de água.
- Esmagamento.
- Golpe de cauda.
- Redemoinho.
- Destruição de plataformas.

Fase 1: combate em plataformas.

Fase 2: arena parcialmente destruída e combate dinâmico entre água e terra.

Fraqueza: pontos espirituais expostos durante ataques.

Animações exclusivas:

- Movimento segmentado.
- Emergência da água.
- Mergulho.
- Golpe de cauda.
- Destruição ambiental.
- Purificação.

Recompensa: Força dos Rios.

Permite lançar energia espiritual concentrada e ativar mecanismos hidráulicos.

Dificuldade: 7/10.

## 37. MAPA 07 — CEMITÉRIO DAS ALMAS

### Ambientação

Inspirado no Cemitério São João Batista.

Mausoléus, criptas, túneis, árvores secas e espíritos aprisionados.

### Mecânicas

- Maldições.
- Plataformas verticais.
- Inimigos aéreos.
- Passagens espirituais.
- Criptas secretas.

### Inimigos

#### Esqueleto Sentinela

Guerreiro espectral com espada e escudo.

#### Corvo da Morte

Criatura voadora que ataca em mergulho.

#### Alma Aprisionada

Espírito que dispara energia e atravessa determinados obstáculos.

#### Guardião da Cripta

Inimigo blindado com ataques lentos e pesados.

#### Marionete Funerária

Criatura controlada por fios espirituais, com movimentos irregulares.

### Peça da armadura

Botas do Vento.

### Chefão 07 — MATINTA, O PRESSÁGIO DA MORTE

Aparência:

- Entidade feminina sobrenatural.
- Vestimentas escuras.
- Penas negras.
- Máscara semelhante ao bico de uma ave.
- Asas espirituais.

Personalidade:

- Misteriosa.
- Ameaçadora.
- Melancólica.
- Corrompida pelo Eclipse.

Ataques:

- Mergulho.
- Penas espirituais.
- Assobio sobrenatural.
- Onda sonora.
- Maldição.
- Invocação de corvos.

Fase 1: combate aéreo.

Fase 2: alternância entre forma humanoide e ave gigantesca.

Fraqueza: vulnerabilidade após mergulhos e ataques sonoros.

Animações exclusivas:

- Voo.
- Pouso.
- Transformação.
- Assobio.
- Invocação.
- Purificação.

Recompensa: Asas da Noite.

Permite salto duplo e planar temporariamente.

Dificuldade: 8/10.

## 38. MAPA 08 — FLORESTA DOS ECOS

### Ambientação

Região espiritual fictícia.

Árvores impossíveis, caminhos mutáveis, ruínas ancestrais fictícias e dimensões paralelas.

### Mecânicas

- Barreiras espirituais.
- Alterações de cenário.
- Plataformas ocultas.
- Ilusões.
- Exploração dimensional.

### Inimigos

#### Sombra Errante

Entidade escura que persegue o jogador.

#### Máscara Ancestral Corrompida

Criatura flutuante que lança energia espiritual.

#### Guerreiro do Pesadelo

Humanoide que utiliza ataques rápidos e teletransporte sinalizado.

#### Devorador de Memórias

Criatura fictícia que provoca efeitos temporários na energia espiritual.

#### Aranha Dimensional

Criatura que alterna entre planos espirituais.

### Peça da armadura

Cinturão das Raízes.

### Chefão 08 — JURUPARI, O ECO DOS PESADELOS

Aparência:

- Manifestação ficcional de uma entidade espiritual corrompida.
- Corpo formado por sombras.
- Máscara original de madeira.
- Membros alongados.
- Energia violeta.

Não reproduzir objetos sagrados reais sem pesquisa e autorização apropriada.

Personalidade:

- Enigmática.
- Intimidadora.
- Distorcida pela corrupção.

Ataques:

- Teletransporte.
- Lâminas sombrias.
- Invocação de pesadelos.
- Distorção espacial.
- Clones.
- Ondas espirituais.

Fase 1: combate contra manifestação física.

Fase 2: alteração da arena e manifestações espirituais.

Fraqueza: núcleo espiritual revelado após determinados ataques.

Manter a legibilidade dos padrões mesmo durante distorções.

Recompensa: Domínio das Sombras.

Permite atravessar determinadas barreiras espirituais.

Dificuldade: 8,5/10.

## 39. MAPA 09 — CENTRO HISTÓRICO

### Ambientação

Ruas históricas de Manaus tomadas por raízes gigantescas.

Construções abandonadas, praças destruídas, ruínas e vegetação sobrenatural.

### Mecânicas

- Combinação de habilidades anteriores.
- Exploração avançada.
- Atalhos complexos.
- Inimigos de elite.
- Plataformas verticais.

### Inimigos

#### Cavaleiro das Raízes

Guerreiro blindado formado por madeira e metal.

#### Guardião do Musgo

Criatura regenerativa que utiliza ataques pesados.

#### Arqueiro Corrompido

Inimigo de longo alcance com flechas espirituais.

#### Flor Titânica

Planta gigantesca que lança espinhos e controla o espaço.

#### Colosso das Ruínas

Inimigo formado por pedras, raízes e fragmentos de construções.

### Peça da armadura

Grevas da Tempestade.

### Chefão 09 — ARAMÃ, O TITÃ DAS RAÍZES

Entidade original criada para o jogo.

Aparência:

- Gigante formado por troncos.
- Raízes enormes.
- Pedras incorporadas ao corpo.
- Núcleo espiritual.
- Olhos verdes corrompidos.
- Vegetação viva.

Personalidade:

- Antigo protetor da natureza.
- Incapaz de controlar sua própria corrupção.

Ataques:

- Esmagamento.
- Raízes subterrâneas.
- Chuva de espinhos.
- Regeneração.
- Invocação de criaturas.
- Transformação da arena.

Fase 1: ataques físicos.

Fase 2: integração parcial do corpo com o cenário.

Fase 3: exposição do núcleo e ataques mais intensos.

Fraqueza: interrupção da regeneração e exposição do núcleo.

Animações exclusivas:

- Crescimento de raízes.
- Regeneração.
- Transformação ambiental.
- Esmagamento.
- Purificação.

Recompensa: Coração da Floresta.

Permite regeneração temporária mediante consumo de energia espiritual.

Dificuldade: 9/10.

## 40. MAPA 10 — TEATRO DO ECLIPSE

### Ambientação

Versão sobrenatural e devastada do Teatro Amazonas.

Arquitetura distorcida, palco colossal, raízes, sombras, dimensões espirituais e céu eclipsado.

### Mecânicas

- Combinação de todos os poderes.
- Desafios avançados.
- Inimigos de elite.
- Obstáculos complexos.
- Segredos narrativos.
- Preparação para a batalha final.

### Inimigos

#### Cavaleiro do Eclipse

Guerreiro sombrio com ataques precisos e defesa avançada.

#### Arauto da Corrupção

Entidade que utiliza magia e fortalece outros inimigos.

#### Reflexo de Uirá

Manifestação corrompida que reproduz parte das habilidades do protagonista.

#### Guardião do Vazio

Criatura de elite com ataques físicos e espirituais.

#### Fragmento de Nharok

Manifestação parcial do chefão final.

### Peça da armadura

Amuleto da Vida.

A última peça deverá poder ser encontrada antes da batalha final.

### Chefão 10 — NHAROK, O DEUS DO ECLIPSE

Entidade completamente original.

#### Aparência — Fase 1

- Guerreiro ancestral fictício.
- Armadura negra.
- Detalhes dourados corrompidos.
- Elmo sombrio.
- Espada espiritual.
- Olhos vermelhos.

#### Aparência — Fase 2

- Entidade colossal.
- Armadura fragmentada.
- Braços espirituais.
- Raízes sombrias.
- Núcleo luminoso.

#### Aparência — Fase 3

- Manifestação do Eclipse.
- Corpo parcialmente formado por energia.
- Silhueta sobrenatural.
- Círculo eclipsado.
- Fragmentos dos poderes anteriores.

#### Personalidade

- Arrogante.
- Manipulador.
- Inteligente.
- Convencido de que a corrupção representa uma nova forma de equilíbrio.

#### Fase 1 — O Guerreiro

Ataques:

- Combos de espada.
- Parry.
- Contra-ataques.
- Investidas.
- Cortes espirituais.

#### Fase 2 — A Entidade

Ataques:

- Esmagamentos.
- Ondas de energia.
- Invocação de sombras.
- Raízes.
- Ataques de grande alcance.

#### Fase 3 — O Eclipse

Ataques:

- Versões corrompidas das habilidades dos nove chefões anteriores.
- Distorção da arena.
- Clones.
- Ataques elementais combinados.
- Transformações ambientais.

O combate deverá exigir domínio das mecânicas aprendidas durante o jogo.

Não criar ataques inevitáveis ou combinações impossíveis de interpretar.

Recompensa: Ascensão Ancestral.

Disponível no conteúdo pós-jogo e New Game+.

Dificuldade: 10/10.


---

# Parte 6 — Execução, qualidade e entrega

## 41. ETAPAS DE DESENVOLVIMENTO

### Fase 0 — Investigação

- Identificar ambiente.
- Localizar Pixel Character Craft.
- Localizar Gepetto.
- Localizar Fairy.
- Localizar Cloud Studio.
- Identificar versões.
- Verificar licenças.
- Verificar hardware.
- Verificar dependências.
- Testar funcionalidades reais.
- Elaborar relatório de viabilidade.

Não inventar resultados.

### Fase 1 — Pré-produção

Criar:

- Game Design Document.
- Bíblia narrativa.
- Bíblia visual.
- Bíblia de personagens.
- Catálogo dos inimigos.
- Catálogo dos chefões.
- Mapa geral.
- Arquitetura.
- Roadmap.
- Pipeline de produção.

### Fase 2 — Criação do protagonista

Utilizar Pixel Character Craft e ferramentas compatíveis para criar Uirá.

Produzir:

- Conceito visual.
- Sprite base.
- Paleta.
- Arma inicial.
- Equipamentos iniciais.
- Animações fundamentais.

Utilizar Gepetto e Fairy para produção e validação.

Integrar ao Godot.

### Fase 3 — Protótipo de combate

Implementar:

- Movimentação.
- Salto.
- Corrida.
- Esquiva.
- Ataque.
- Defesa.
- Parry.
- Stamina.
- Vida.
- Inimigo básico.
- Câmera.
- Colisões.

Validar a sensação de controle antes de expandir o conteúdo.

### Fase 4 — Vertical Slice

Construir uma seção representativa do Parque do Mindu.

Incluir:

- Uirá.
- Tainá.
- Santuário.
- Cinco tipos de inimigos.
- Exploração.
- Uma peça de armadura.
- Chefão Curupira.
- Passo Fantasma.
- Uma passagem desbloqueada pelo poder.
- Interface.
- Áudio.
- Salvamento.

Entregar uma experiência jogável do início ao fim.

### Fase 5 — Sistemas completos

Implementar:

- Inventário.
- Equipamentos.
- Progressão.
- Armas.
- Habilidades.
- Mapa.
- Missões.
- NPCs.
- Refúgio.
- Bestiário.
- Salvamento completo.

### Fase 6 — Produção dos mapas

Construir os nove mapas restantes progressivamente.

Para cada mapa:

1. Criar conceito.
2. Criar tileset.
3. Criar cenário.
4. Criar inimigos.
5. Criar animações.
6. Criar chefão.
7. Implementar mecânicas.
8. Integrar armadura.
9. Integrar habilidade.
10. Testar.
11. Corrigir.
12. Aprovar.

### Fase 7 — Narrativa e final canônico

Implementar:

- Diálogos.
- Missões.
- Memórias.
- Eventos.
- Cenas narrativas.
- Final canônico, epílogo e cena pós-créditos.
- New Game+.

### Fase 8 — Polimento

Melhorar:

- Fluidez.
- Combate.
- Efeitos.
- Cenários.
- Iluminação.
- Sons.
- Música.
- Interface.
- Desempenho.
- Balanceamento.

### Fase 9 — Validação final

Executar testes completos.

Gerar builds para Windows e Linux.

Documentar instalação, controles, funcionalidades e limitações.

## 42. TESTES OBRIGATÓRIOS

### Testes de animação

- Consistência visual.
- Fluidez.
- Loops.
- Transições.
- Pivôs.
- Camadas de equipamentos.
- Sincronização de ataques.
- Transformações.

### Testes de combate

- Ataques leves.
- Ataques pesados.
- Combos.
- Defesa.
- Parry.
- Esquiva.
- Stamina.
- Dano.
- Postura.
- Vulnerabilidades.
- Habilidades.

### Testes de inteligência artificial

- Patrulha.
- Detecção.
- Perseguição.
- Ataques.
- Recuperação.
- Fases.
- Invocações.
- Navegação.
- Reação a obstáculos.

### Testes de progressão

- Desbloqueio dos dez mapas.
- Dez chefões.
- Dez poderes.
- Dez peças da armadura.
- Bônus de conjunto.
- Transformação.
- Atalhos.
- Segredos.
- Final canônico, epílogo e cena pós-créditos.
- New Game+.

### Testes técnicos

- FPS.
- Consumo de RAM.
- Consumo de VRAM.
- Carregamento.
- Travamentos.
- Vazamentos de memória.
- Salvamento.
- Recuperação de arquivos.
- Compatibilidade Windows.
- Compatibilidade Linux.

### Testes de integração

Validar o fluxo completo:

Pixel Character Craft → Produção visual → Gepetto → Fairy → Exportação → Godot → Teste jogável.

Integrar Cloud Studio nos pontos efetivamente suportados.

Não declarar o fluxo concluído sem executar uma validação real.

## 43. REGRAS DE DESENVOLVIMENTO

- Preservar funcionalidades existentes.
- Evitar alterações desnecessárias em ferramentas externas.
- Não remover recursos funcionais para facilitar a implementação.
- Não utilizar APIs pagas.
- Não inventar integrações.
- Não inventar resultados de testes.
- Não utilizar recursos sem licença verificada.
- Não apresentar placeholders como arte definitiva.
- Não apresentar imagens estáticas como animações funcionais.
- Não apresentar demonstrações visuais como sistemas implementados.
- Não produzir todos os mapas antes de validar o primeiro.
- Não aprovar animações sem validação visual.
- Não criar dependências desnecessárias.
- Não duplicar sistemas quando componentes reutilizáveis forem suficientes.
- Não sacrificar responsividade em favor de efeitos visuais.
- Não alterar personagens aprovados sem justificativa.
- Registrar decisões técnicas e artísticas.
- Registrar limitações e pendências.
- Manter documentação atualizada.

## 44. CRITÉRIOS DE QUALIDADE

O jogo deverá apresentar:

- Identidade visual própria.
- Protagonista memorável.
- Personagens consistentes.
- Inimigos diferenciados.
- Dez chefões com mecânicas exclusivas.
- Combate responsivo.
- Dificuldade progressiva.
- Exploração recompensadora.
- Animações fluidas.
- Evolução visual.
- Equipamentos funcionais.
- Mapas interconectados.
- Narrativa coerente.
- Interface organizada.
- Desempenho estável.
- Ausência de bloqueios de progressão.

A qualidade deverá ser avaliada por testes reais, não apenas pela aparência das imagens geradas.

## 45. ENTREGÁVEIS

Entregar progressivamente:

1. Documentação completa.
2. Relatório de investigação das ferramentas.
3. Projeto Godot organizado.
4. Biblioteca de personagens.
5. Biblioteca de inimigos.
6. Biblioteca de chefões.
7. Biblioteca de animações.
8. Biblioteca de equipamentos.
9. Biblioteca de armas.
10. Biblioteca de cenários.
11. Spritesheets.
12. Tilesets.
13. Efeitos visuais.
14. Recursos sonoros.
15. Catálogo de assets.
16. Dez mapas jogáveis.
17. Dez chefões funcionais.
18. Sistema de progressão.
19. Sistema de armadura.
20. Sistema de salvamento.
21. Final canônico, epílogo e cena pós-créditos.
22. New Game+.
23. Relatórios de testes.
24. Builds executáveis.
25. Manual de instalação e execução.

## 46. ORDEM INICIAL DE EXECUÇÃO

Comece imediatamente pela investigação do ambiente e pela identificação das ferramentas disponíveis.

Depois:

1. Produza a documentação inicial.
2. Defina a identidade visual.
3. Crie o conceito de Uirá.
4. Crie seu sprite base.
5. Produza suas animações fundamentais.
6. Valide com Gepetto e Fairy.
7. Integre ao Godot.
8. Implemente o combate inicial.
9. Crie o Parque do Mindu.
10. Crie os cinco inimigos da região.
11. Crie o Curupira.
12. Implemente suas duas fases.
13. Implemente Passo Fantasma.
14. Implemente a primeira peça da armadura.
15. Execute testes completos.
16. Apresente uma versão jogável.
17. Registre as pendências.
18. Expanda o projeto somente após validar essa base.

Não limite a entrega ao planejamento.

Avance para a implementação real, respeitando os recursos disponíveis e os critérios de qualidade.

**Objetivo final: construir um Soulslike 2D original, ambientado em Manaus, com uma identidade amazônica marcante, combate desafiador, personagens memoráveis, animações fluidas e um universo capaz de sustentar futuras expansões.**

**UIRÁ — O Último Guardião**

*Quando as lendas despertam, um guardião precisa se erguer.*


## Referências artísticas complementares

As referências externas abaixo servem apenas para inspiração, não como assets licenciados ou designs oficiais.

[Pixel Arts - Album on Imgur](https://images.openai.com/static-rsc-4/tldCje15D37NFHNTgXa5vHShUKS3ps8e26XeF8uwDIjT7hOUCAMDNuZY8RvBSC4gJnzU03Qn8TbMT9VKjokNB9DhXMq3qvq70QQdhBCVYVLrtFnA1ZVQCYHBZBJbsxActtMd7pvAx_JW-CNyLhdM0oq4MhdK_io1XkFnjjY5co0?purpose=inline)
[Pixilart - Vorxian tribal by Jack-Roll](https://images.openai.com/static-rsc-4/wE1bx8KL61O-iuzYkbxdAGBvQfhz5340z_tqwNY1x5NKEMfdgvzNKdLriBHJgEhbDCoyMRfmv53eZPcM02s27Lx9ug64QErYrVkvQWpWpCyY24HFh__nkGQP38xu1L6ELS7aFRarzheBiiePcgeMdUDAPwacO9oosuT7DULBy5o?purpose=inline)
[Tupi: The Legend of Arariboia | BitSummit](https://images.openai.com/static-rsc-4/s8dnnwO08mH-zRvaxUTguwkEEx5wfpWf3-7hlyV17HUQoWfTTxvCPqHaXeqcAZNEnNW_D2Xh2sxwuM48KVKkGofrGeNKz6iCi74dvCdlnsSUw3HB-YRTj5xcSDaeM7URSoQNalxK4IA4IWqGMb4LlTvjnuJBAZ3ZzZX8YoUm3JU?purpose=inline)
[さんすま 公式サイト ｜ 三国大戦スマッシュ！](https://images.openai.com/static-rsc-4/dYjm9_FovtFbIMqOsDtghd8hds2nQ8FOBu6gVcdS4XysouI-Hzd2sJz5hX4r-y0qTOLLDzcH0C0tIBiEHXJTdjWbMdt9lsq_Qa29Q9Bwrfh1L5BcVJYP-B2DLhw5JRw46rwi7El22f1HGWQrGm-eKUC9S6aQXlMHcTXHIA7kwgk?purpose=inline)
[The Last Brazilian (2026) | TechPlay](https://images.openai.com/static-rsc-4/AkctPJ8wrxqErn4iY2evSI4JxyR-U4-7RN4AUidXHOECKz7UrvMq0BlTpSjLbNqlGR4V0PXxuzu-4lv4zWZ4nseYOq6-sD7OOJLl6tC4azScBqz3iW0BNcfXTPcs-Z7spla4glMHsFicoFjt73UdIfLuJ01n4jy0lLn9aQXWduQ?purpose=inline)
[Nintendo Switch Castle of Heart Retold (EU) — GAMELINE](https://images.openai.com/static-rsc-4/IyV0j0Gk82_ytS_ZwgAtCdCWoVG3fHcaYmBNoDs4ntKAI3kGZSkGA35txdFHvPPBFzflIwCpA1fP-NjMl2Y9LPuksaFRMexnS_lUP7D-fbmbehU3AghIJ9TSdV21ZGF3TkSEWQOd9BdJbpw3uJ838iUv6iiSIaTmEVk829EAIxM?purpose=inline)
[Buy cheap Skycore CD Key 🏷️ Best Price | GG.deals](https://images.openai.com/static-rsc-4/9r74p0qHVaX0dRHeeHZf7iO8kAJSM09FPewM4XH__M3vSIA5_MUanDRKG99jJF-ruT-R7CdSEjYHnQIW1exBXlrhUUfAQR9L2JE_Ef0b7fI1qiBFfZ9G05A3amiFL-PyfUNfivPH0bR6p8I_2MgRAF98pRA6tLlV82XtYMgaAi0?purpose=inline)
[Elderand for Nintendo Switch, Nintendo Switch 2](https://images.openai.com/static-rsc-4/GEVJ49p135GiDiHHYKr3WsUMR-cAjdQNiA2tGYWGM2Z8Xed5xNe61ibAmsPb2jWDVLHdi-zk1B1DHtOTJ5nGcITrqhTdeQ-UbimNOMrHcWTgB0FNlJ2LCF6FJHaubD6FcCHg_yYHvOqxxjEjSyTRP2Ws2onB2qLCjQr1EqodG8E?purpose=inline)
