class_name Opcoes
extends Control
## Volume, tremor, clarao, tela cheia e controles. Emite fechou.
signal fechou
var lista: Lista

func _ready() -> void:
	lista = Lista.new()
	lista.largura = 460
	lista.itens = _itens()
	add_child(lista)
	lista.escolheu.connect(func(id):
		if id == "voltar" or id == "pronto":
			Jogo.salva_cfg()
			fechou.emit()
		elif id == "controles":
			lista.visible = false
			var c := Controles.new()
			add_child(c)
			c.fechou.connect(func():
				c.queue_free()
				lista.visible = true
				lista._trava = 0.2)
		else:
			_muda(id, 1, true))
	lista.ajustou.connect(func(id, p): _muda(id, p, false))

func _itens() -> Array:
	var c := Jogo.cfg
	var pc := func(v): return "%d%%" % roundi(v * 100)
	return [["musica", "Música   ‹ %s ›" % pc.call(c.musica)], ["efeitos", "Efeitos   ‹ %s ›" % pc.call(c.efeitos)], ["tremor", "Tremor da câmera   ‹ %s ›" % pc.call(c.tremor)],
		["flashes", "Clarões   ‹ %s ›" % pc.call(c.flashes)], ["tela_cheia", "Tela cheia   ‹ %s ›" % ("sim" if c.tela_cheia else "não")], ["controles", "Controles"], ["pronto", "Voltar"]]

func _muda(id: String, p: int, gira: bool) -> void:
	if id == "pronto" or id == "controles":
		return
	if id == "tela_cheia":
		Jogo.cfg.tela_cheia = not Jogo.cfg.tela_cheia
		Jogo.aplica_cfg()
	else:
		var v: float = Jogo.cfg[id] + p * 0.1
		Jogo.cfg[id] = 0.0 if gira and v > 1.001 else clampf(v, 0.0, 1.0)
	Som.atualiza()
	Som.toca("menu", -8.0)
	lista.monta(_itens())
