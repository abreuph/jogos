class_name Lista
extends Control
## Menu vertical para teclado, mouse e controle. Itens: [id, texto, ativo]. Emite escolheu(id).
signal escolheu(id: String)
signal ajustou(id: String, passo: int)
var itens: Array = []
var i := 0
var tam := 26
var passo_y := 38
var largura := 340.0
var pode_voltar := true
var _rot: Array[Label] = []
var _t := 0.0
var _trava := 0.15

func _ready() -> void:
	monta(itens)

func monta(novos: Array) -> void:
	itens = novos
	for r in _rot:
		r.queue_free()
	_rot = []
	for k in itens.size():
		var l := Estilo.rotulo(itens[k][1], tam, Estilo.CLARO, true)
		l.size = Vector2(largura, passo_y)
		l.position = Vector2(-largura * 0.5, k * passo_y)
		add_child(l)
		_rot.append(l)
	i = clampi(i, 0, maxi(0, itens.size() - 1))

func _process(d: float) -> void:
	_t += d
	_trava -= d
	for k in _rot.size():
		var ativo: bool = itens[k].size() < 3 or itens[k][2]
		var c := Estilo.OURO if k == i else Estilo.CLARO
		_rot[k].add_theme_color_override("font_color", c if ativo else Color(0.4, 0.4, 0.38))
	queue_redraw()

func _draw() -> void:
	if itens.is_empty():
		return
	var y := i * passo_y + passo_y * 0.5
	var w := Estilo.fonte().get_string_size(itens[i][1], HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x * 0.5 + 22 + sin(_t * 4) * 2
	for s in [-1, 1]:
		var p := Vector2(s * w, y)
		draw_colored_polygon(PackedVector2Array([p + Vector2(0, -6), p + Vector2(6, 0), p + Vector2(0, 6), p + Vector2(-6, 0)]), Estilo.VERDE)

func _input(e: InputEvent) -> void:
	if not is_visible_in_tree() or _trava > 0.0 or itens.is_empty():
		return
	Teclas.viu(e)
	var antes := i
	if (Jogo.apertou(e, "menu_baixo") or Jogo.apertou(e, "baixo")):
		i = (i + 1) % itens.size()
	elif (Jogo.apertou(e, "menu_cima") or Jogo.apertou(e, "cima")):
		i = (i - 1 + itens.size()) % itens.size()
	elif (Jogo.apertou(e, "menu_esquerda") or Jogo.apertou(e, "esquerda")):
		ajustou.emit(itens[i][0], -1)
	elif (Jogo.apertou(e, "menu_direita") or Jogo.apertou(e, "direita")):
		ajustou.emit(itens[i][0], 1)
	elif e is InputEventMouseMotion:
		var k := _sob(e)
		if k >= 0:
			i = k
		if antes != i:
			Som.toca("menu", -12.0)
		return
	elif e is InputEventMouseButton:
		if e.pressed and e.button_index == MOUSE_BUTTON_LEFT and _sob(e) >= 0:
			i = _sob(e)
			_confirma()
		get_viewport().set_input_as_handled()
		return
	elif e.is_action_pressed("voltar") and pode_voltar:
		Som.toca("menu", -8.0, 0.8)
		get_viewport().set_input_as_handled()
		escolheu.emit("voltar")
		return
	elif e.is_action_pressed("confirmar"):
		_confirma()
	else:
		return
	if antes != i:
		Som.toca("menu", -12.0)
	get_viewport().set_input_as_handled()

func _sob(e: InputEventMouse) -> int:
	var p: Vector2 = make_input_local(e).position
	if absf(p.x) > largura * 0.5:
		return -1
	var k := int(floor(p.y / passo_y))
	return k if k >= 0 and k < itens.size() else -1

func _confirma() -> void:
	if itens[i].size() > 2 and not itens[i][2]:
		Som.toca("nega", -8.0)
		return
	Som.toca("confirma", -6.0)
	_trava = 0.12
	escolheu.emit(itens[i][0])
