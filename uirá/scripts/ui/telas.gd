class_name Telas
extends CanvasLayer
## Menu principal, abertura ilustrada e tela de fim da fase.
signal sair(p: String)
var modo := "menu"
var fundo: TextureRect
var antes: TextureRect
var lista: Lista
var extra: Node
var cena := -1
var falas: Array = []
var leg: Label
var _t := 0.0
var preto: ColorRect
var raiz: Control
var acabando := false
var titulo: Control

func _ready() -> void:
	Som.ambiente("mata" if modo == "menu" else "")
	raiz = Control.new()
	raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(raiz)
	fundo = _img("menu" if modo != "abertura" else "1")
	match modo:
		"menu": _menu()
		"abertura": _abertura()
		"fim": _fim()
	preto = ColorRect.new()
	preto.color = Color.BLACK
	preto.set_anchors_preset(Control.PRESET_FULL_RECT)
	preto.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(preto)
	create_tween().tween_property(preto, "color:a", 0.0, 0.8)

func _img(n: String) -> TextureRect:
	var t := TextureRect.new()
	t.texture = load("res://assets/ui/cena_%s.png" % n)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	t.size = Vector2(1056, 594)
	t.position = Vector2(-48, -27)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	raiz.add_child(t)
	return t

func _txt(s: String, tam: int, y: float, c := Estilo.CLARO, x := 0.0, w := 960.0) -> Label:
	var l := Estilo.rotulo(s, tam, c, true)
	l.position = Vector2(x, y)
	l.size = Vector2(w, tam * 1.4)
	raiz.add_child(l)
	return l

func _process(d: float) -> void:
	_t += d
	if modo != "abertura":
		fundo.position = Vector2(-48 + sin(_t * 0.13) * 22, -27 + cos(_t * 0.1) * 10)
	else:
		fundo.position.x += d * (5.0 if cena % 2 == 0 else -5.0)

func sai(p: String) -> void:
	if acabando:
		return
	acabando = true
	raiz.move_child(preto, -1)
	var t := create_tween()
	t.tween_property(preto, "color:a", 1.0, 0.6)
	t.tween_callback(func(): sair.emit(p))

# -------------------------------------------------- menu
func _menu() -> void:
	Som.musica("calma")
	titulo = Control.new()
	raiz.add_child(titulo)
	var a := _txt("UIRÁ", 104, 58, Estilo.OURO, 30, 480)
	a.add_theme_constant_override("outline_size", 10)
	_txt("O ÚLTIMO GUARDIÃO", 27, 184, Estilo.CLARO, 30, 480)
	_inicio()

func _inicio() -> void:
	var tem := false
	for n in [1, 2, 3]:
		tem = tem or not Jogo.espia(n).is_empty()
	_lista([["continuar", "Continuar", tem], ["novo", "Novo jogo"], ["opcoes", "Opções"]] + ([] if OS.has_feature("web") else [["fechar", "Sair"]]), _menu_escolhe)
	lista.i = 0 if tem else 1
	lista.pode_voltar = false

func _lista(it: Array, f: Callable) -> void:
	if lista:
		lista.queue_free()
	lista = Lista.new()
	lista.itens = it
	lista.position = Vector2(270, 270)
	lista.largura = 440
	lista.escolheu.connect(f)
	raiz.add_child(lista)

func _espacos() -> Array:
	var it := []
	for n in [1, 2, 3]:
		var d := Jogo.espia(n)
		it.append([str(n), ("%d.  arquivo ilegível" if Jogo.estragado(n) else "%d.  vazio") % n if d.is_empty() else "%d.  Nível %d   %d min%s" % [n, int(d.nivel), int(d.tempo / 60.0), "   " + Jogo.regioes()[d.get("mapa", "mindu")].curto], true])
	it.append(["voltar", "Voltar"])
	return it

func _menu_escolhe(id: String) -> void:
	match id:
		"continuar":
			var it := _espacos()
			for n in [1, 2, 3]:
				it[n - 1][2] = not Jogo.espia(n).is_empty()
			_lista(it, func(e):
				if e == "voltar":
					_inicio()
				elif Jogo.carrega(int(e)):
					sai("mapa"))
			while lista.i < 3 and not it[lista.i][2]:
				lista.i += 1
		"novo":
			_lista(_espacos(), _novo)
		"opcoes":
			lista.queue_free()
			lista = null
			var o := Opcoes.new()
			o.position = Vector2(270, 262)
			raiz.add_child(o)
			extra = o
			o.fechou.connect(func():
				extra.queue_free()
				_inicio())
		"fechar":
			get_tree().quit()

func _novo(e: String) -> void:
	if e == "voltar":
		_inicio()
		return
	var n := int(e)
	if Jogo.espia(n).is_empty() and not Jogo.estragado(n):
		_comeca(n)
	else:
		_lista([["voltar", "Não, voltar"], ["sim", "Sim, apagar o arquivo %d" % n]], func(r):
			if r == "sim":
				_comeca(n)
			else:
				_menu_escolhe("novo"))

func _comeca(n: int) -> void:
	Jogo.apaga(n)
	Jogo.espaco = n
	Jogo.novo()
	Jogo.salva()
	sai("abertura")

# -------------------------------------------------- abertura
func _abertura() -> void:
	Som.musica("calma")
	falas = JSON.parse_string(FileAccess.get_file_as_string("res://resources/dialogos/mindu.json")).cenas.abertura
	var f := ColorRect.new()
	f.color = Color(0, 0, 0, 0.72)
	f.position = Vector2(0, 432)
	f.size = Vector2(960, 108)
	raiz.add_child(f)
	leg = Estilo.rotulo("", 24, Estilo.CLARO, true)
	leg.position = Vector2(90, 440)
	leg.size = Vector2(780, 72)
	leg.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	leg.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	raiz.add_child(leg)
	_txt(Teclas.texto("{confirmar}  avançar      {voltar}  pular"), 14, 514, Estilo.FRACO)
	_prox()

func _prox() -> void:
	cena += 1
	if cena >= falas.size():
		sai("mapa")
		return
	if cena > 0:
		var novo := _img(str(cena + 1))
		raiz.move_child(novo, fundo.get_index() + 1)
		novo.modulate.a = 0
		var velho := fundo
		fundo = novo
		var t := create_tween()
		t.tween_property(novo, "modulate:a", 1.0, 0.9)
		t.tween_callback(velho.queue_free)
	if cena == 2:
		Som.toca("rugido", -8.0, 0.6)
	leg.text = falas[cena][1]
	leg.modulate.a = 0
	create_tween().tween_property(leg, "modulate:a", 1.0, 0.7)
	_t = 0.0

func _unhandled_input(e: InputEvent) -> void:
	if acabando or modo == "menu":
		return
	if modo == "abertura":
		if e.is_action_pressed("pausar"):
			sai("mapa")
		elif (e.is_action_pressed("confirmar") or (e is InputEventMouseButton and e.pressed)) and _t > 0.4:
			_prox()
	elif modo == "fim" and _t > 1.2 and e.is_action_pressed("confirmar"):
		sai("menu")

# -------------------------------------------------- fim da fase
func _fim() -> void:
	Som.musica("calma")
	var f := ColorRect.new()
	f.color = Color(0, 0.02, 0.02, 0.62)
	f.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.add_child(f)
	var d := Jogo.dados
	var r := Jogo.regioes()
	var livres: Array = r.ordem.filter(func(x): return Jogo.feito(r[x].chefe))
	_txt("%s LIBERTADA" % r[d.mapa].nome.to_upper() if d.mapa in ["ducke", "ponta"] else "%s LIBERTADO" % r[d.mapa].nome.to_upper(), 46, 84, Estilo.OURO)
	var b := 0
	var total := 0
	var mem := 0
	for x in r.ordem:
		for o in Jogo.mapa_de(x).objetos:
			if o.t == "bau":
				total += 1
				b += 1 if Jogo.feito(o.id) else 0
			elif o.t == "memoria":
				mem += 1
	_txt("Tempo   %d min %02d s" % [int(d.tempo) / 60, int(d.tempo) % 60], 25, 176)
	_txt("Mortes   %d" % d.mortes, 25, 212)
	_txt("Baús   %d / %d          Memórias   %d / %d" % [b, total, d.memorias.size(), mem], 25, 248)
	_txt("Guardiões libertos   %d / 10          Armadura   %d / 10" % [livres.size(), d.armadura.size()], 25, 284)
	_txt("A jornada segue no Encontro das Águas, ainda em construção.\nSeu progresso foi salvo: use Continuar para voltar e explorar o que ficou para trás.", 21, 360, Estilo.FRACO.lightened(0.25)).size.y = 70
	_txt(Teclas.texto("{confirmar}  voltar ao menu"), 17, 480, Estilo.FRACO)
