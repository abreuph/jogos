class_name Painel
extends Control
## Pausa (com controles, bestiario e memorias) e altar do santuario (evoluir e viajar).
signal fechou(r: String)
const ATR := [["vitalidade", "Vitalidade", "mais vida"], ["forca", "Força", "mais dano"], ["resistencia", "Resistência", "mais fôlego"], ["espirito", "Energia espiritual", "mais energia"]]
var modo := "pausa"
var santuarios: Array = []
var atual := ""
var pagina := ""
var lista: Lista
var extra: Control
var titulo: Label
var texto: Label

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	set_anchors_preset(PRESET_FULL_RECT)
	titulo = Estilo.rotulo("", 36, Estilo.OURO, true)
	titulo.position = Vector2(180, 74)
	titulo.size = Vector2(600, 48)
	add_child(titulo)
	texto = Estilo.rotulo("", 19, Estilo.CLARO)
	texto.position = Vector2(220, 132)
	texto.size = Vector2(520, 250)
	texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(texto)
	_vai("")

func _draw() -> void:
	draw_rect(Rect2(0, 0, 960, 540), Color(0, 0.02, 0.02, 0.62))
	Estilo.moldura(self, Rect2(180, 56, 600, 428))

func _vai(p: String) -> void:
	pagina = p
	if extra:
		extra.queue_free()
		extra = null
	if lista:
		lista.queue_free()
	texto.text = ""
	var y := 160
	var it := []
	if modo == "pausa":
		match p:
			"":
				titulo.text = "Pausa"
				it = [["voltar", "Continuar"], ["controles", "Controles"], ["bestiario", "Bestiário"], ["memorias", "Memórias"], ["opcoes", "Opções"], ["sair", "Voltar ao menu"]]
			"controles":
				titulo.text = "Controles"
				texto.text = "Mover   A D  ou  setas\nPular   ESPAÇO          Descer da tábua   BAIXO + ESPAÇO\nAtaque leve   J  ou  mouse esquerdo\nAtaque pesado   K  ou  mouse direito  (segure para carregar)\nGolpe descendente   BAIXO + J  no ar\nDefender e aparar   L\nEsquivar   SHIFT          Curar   Q\nPasso Fantasma   U          Interagir   E\n\nControle de videogame também funciona."
				y = 420
				it = [["", "Voltar"]]
			"bestiario", "memorias":
				var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://resources/dialogos/mindu.json"))
				var linhas := []
				if p == "bestiario":
					titulo.text = "Bestiário"
					for k in d.bestiario:
						if Jogo.dados.bestiario.has(k):
							linhas.append("%s  (%d)\n   %s" % [d.bestiario[k][0], int(Jogo.dados.bestiario[k]), d.bestiario[k][1]])
						else:
							linhas.append("???")
					texto.add_theme_font_size_override("font_size", 17)
				else:
					titulo.text = "Memórias  %d / 3" % Jogo.dados.memorias.size()
					for k in Jogo.dados.memorias:
						linhas.append("%s\n   %s" % d.memorias[k])
					if linhas.is_empty():
						linhas = ["Nenhuma memória encontrada ainda."]
				texto.text = "\n".join(linhas)
				y = 438
				it = [["", "Voltar"]]
			"opcoes":
				titulo.text = "Opções"
				var o := Opcoes.new()
				o.position = Vector2(480, 160)
				add_child(o)
				extra = o
				o.fechou.connect(func(): _vai(""))
				lista = null
				return
	else:
		match p:
			"":
				titulo.text = "Santuário Ancestral"
				texto.text = "Vida, fôlego e frascos restaurados. Progresso salvo.\nNível %d      Essência  %d" % [Jogo.dados.nivel, Jogo.dados.essencia]
				y = 210
				it = [["evoluir", "Evoluir"], ["viajar", "Viajar", Jogo.dados.santuarios.size() > 1], ["voltar", "Levantar"]]
			"evoluir":
				titulo.text = "Evoluir"
				texto.text = "Nível %d      Essência  %d      Próximo nível  %d" % [Jogo.dados.nivel, Jogo.dados.essencia, Jogo.custo_nivel()]
				y = 180
				for a in ATR:
					it.append(["atr_" + a[0], "%s  %d   (%s)" % [a[1], Jogo.dados.atributos[a[0]], a[2]], Jogo.dados.essencia >= Jogo.custo_nivel()])
				it.append(["", "Voltar"])
			"viajar":
				titulo.text = "Viajar"
				for s in santuarios:
					if s[0] in Jogo.dados.santuarios:
						it.append(["ir_" + s[0], s[3], s[0] != atual])
				it.append(["", "Voltar"])
	if p != "bestiario":
		texto.add_theme_font_size_override("font_size", 19)
	var guarda := lista.i if lista and p == "evoluir" else 0
	lista = Lista.new()
	lista.largura = 520
	lista.itens = it
	lista.i = guarda
	lista.position = Vector2(480, y)
	lista.escolheu.connect(_escolheu)
	add_child(lista)

func _escolheu(id: String) -> void:
	if id == "voltar" and pagina != "":
		_vai("")
	elif id == "voltar":
		fechou.emit("")
	elif id == "sair":
		fechou.emit("sair")
	elif id.begins_with("atr_"):
		if Jogo.evolui(id.substr(4)):
			Som.toca("poder", -6.0)
		_vai("evoluir")
	elif id.begins_with("ir_"):
		fechou.emit(id.substr(3))
	else:
		_vai(id)
