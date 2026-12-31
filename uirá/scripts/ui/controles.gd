class_name Controles
extends Control
## Tela de controles: uma linha por acao, duas colunas (teclado e mouse, controle de videogame). Escolha, aperte a tecla nova e pronto.
signal fechou
const X0 := 142.0
const Y0 := 72.0
const PASSO := 20.0
const COL := [404.0, 612.0]
const LARG := 196.0
var i := 0
var col := 0
var captando := false
var _trava := 0.2
var _t := 0.0
var _nota := ""
var _nota_t := 0.0

func _ready() -> void:
	top_level = true
	process_mode = Node.PROCESS_MODE_ALWAYS
	position = Vector2.ZERO
	size = Vector2(960, 540)
	z_index = 60
	col = int(Teclas.no_controle)
	_nota = "Escolha uma ação e confirme para trocar"
	_nota_t = 4.0

func _n() -> int:
	return Teclas.ACOES.size()

func _process(d: float) -> void:
	_t += d
	_trava -= d
	_nota_t -= d
	queue_redraw()

func _escreve(p: Vector2, s: String, tam: int, c: Color, w := -1.0, meio := HORIZONTAL_ALIGNMENT_LEFT) -> void:
	draw_string(Estilo.fonte(), p, s, meio, w, tam, c)

func _linha(k: int) -> float:
	return Y0 + 24.0 + k * PASSO + (10.0 if k >= _n() else 0.0)

func _draw() -> void:
	draw_rect(Rect2(0, 0, 960, 540), Color(0, 0.02, 0.02, 0.78))
	Estilo.moldura(self, Rect2(X0 - 26, 20, 960 - 2 * (X0 - 26), 484))
	_escreve(Vector2(0, 58), "Controles", 30, Estilo.OURO, 960, HORIZONTAL_ALIGNMENT_CENTER)
	for c in 2:
		_escreve(Vector2(COL[c], Y0 + 12), ["Teclado e mouse", "Controle"][c], 16, Estilo.VERDE if c == col and i < _n() else Estilo.FRACO, LARG, HORIZONTAL_ALIGNMENT_CENTER)
	for k in _n():
		var y := _linha(k)
		if k == i:
			draw_rect(Rect2(X0 - 10, y, 960 - 2 * (X0 - 10), PASSO), Color(Estilo.OURO, 0.10))
		_escreve(Vector2(X0, y + 15), Teclas.ACOES[k][1], 17, Estilo.OURO if k == i else Estilo.CLARO)
		for c in 2:
			var aqui := k == i and c == col
			var r := Rect2(COL[c], y + 1, LARG, PASSO - 2)
			if aqui:
				draw_rect(r, Color(Estilo.VERDE, 0.30 + 0.14 * sin(_t * 7.0)) if captando else Color(Estilo.VERDE, 0.16))
				draw_rect(r, Color(Estilo.VERDE, 0.9), false, 1.0)
			var n := Teclas.nomes(Teclas.ACOES[k][0], c == 1)
			var s: String = "aperte a nova..." if aqui and captando else (" / ".join(n) if not n.is_empty() else "—")
			var tam := 15
			while tam > 9 and Estilo.fonte().get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x > LARG - 8:
				tam -= 1
			_escreve(Vector2(COL[c], y + 15), s, tam, Estilo.CLARO if aqui else Color(Estilo.CLARO, 0.8), LARG, HORIZONTAL_ALIGNMENT_CENTER)
	for k in 2:
		_escreve(Vector2(0, _linha(_n()) + k * 22.0 + 15), ["Restaurar padrão", "Voltar"][k], 20, Estilo.OURO if i == _n() + k else Estilo.CLARO, 960, HORIZONTAL_ALIGNMENT_CENTER)
	var pe := ("ESC cancela" if col == 1 else "ESC ou B cancela") if captando else (_nota if _nota_t > 0.0 else "Correr também funciona com dois toques na direção")
	_escreve(Vector2(0, 528), pe, 15, Estilo.VERDE if captando or _nota_t > 0.0 else Estilo.FRACO, 960, HORIZONTAL_ALIGNMENT_CENTER)

func _avisa(s: String) -> void:
	_nota = s
	_nota_t = 3.5

func _input(e: InputEvent) -> void:
	if not is_visible_in_tree():
		return
	Teclas.viu(e)      # as telas seguram o evento antes de ele chegar ao Jogo
	if captando:
		_capta(e)
		get_viewport().set_input_as_handled()
		return
	if _trava > 0.0:
		get_viewport().set_input_as_handled()
		return
	var total := _n() + 2
	var a := Vector2(i, col)
	if e is InputEventMouseMotion:
		_sob(e.position)
	elif e is InputEventMouseButton:
		if e.pressed and e.button_index == MOUSE_BUTTON_LEFT and _sob(e.position):
			_confirma()
	elif e.is_action_pressed("voltar") and not e.is_echo():      # antes das direcoes: elas podem estar no botao A ou B
		_fecha()
	elif Teclas.confirma(e):
		_confirma()
	elif Jogo.apertou(e, "menu_baixo", "baixo"):
		i = (i + 1) % total
	elif Jogo.apertou(e, "menu_cima", "cima"):
		i = (i - 1 + total) % total
	elif Jogo.apertou(e, "menu_esquerda", "esquerda") or Jogo.apertou(e, "menu_direita", "direita"):
		col = 1 - col
	if a != Vector2(i, col):
		Som.toca("menu", -12.0)
	get_viewport().set_input_as_handled()

func _sob(g: Vector2) -> bool:
	var p: Vector2 = get_global_transform_with_canvas().affine_inverse() * g
	for k in _n():
		if p.y >= _linha(k) and p.y < _linha(k) + PASSO and p.x > X0 - 10 and p.x < 970 - X0:
			i = k
			if p.x >= COL[0]:
				col = int(p.x >= COL[1])
			return p.x >= COL[0]
	for k in 2:
		var y := _linha(_n()) + k * 22.0
		if p.y >= y and p.y < y + 22.0 and absf(p.x - 480.0) < 110.0:
			i = _n() + k
			return true
	return false

func _confirma() -> void:
	Som.toca("confirma", -6.0)
	_trava = 0.15
	if i == _n():
		Teclas.restaura()
		Jogo.salva_cfg()
		_avisa("Controles de fábrica de volta")
	elif i == _n() + 1:
		_fecha()
	else:
		captando = true

func _capta(e: InputEvent) -> void:
	if _trava > 0.0:
		return
	if e is InputEventKey and e.pressed and e.physical_keycode == KEY_ESCAPE or col == 0 and e is InputEventJoypadButton and e.pressed and e.button_index == JOY_BUTTON_B:
		captando = false
		_trava = 0.2
		return
	var c := Teclas.codigo(e)
	if c == "":
		return
	if Teclas.do_controle(c) != (col == 1):
		_avisa("Esta coluna é do controle de videogame" if col == 1 else "Esta coluna é do teclado e do mouse")
		return
	if c == "k%d" % KEY_F11:
		_avisa("F11 é da tela cheia")
		return
	captando = false
	_trava = 0.25
	var orfa := Teclas.orfa(Teclas.ACOES[i][0], c)
	if orfa != "":
		Som.toca("nega", -8.0)
		_avisa("%s ficaria sem nada: troque %s primeiro" % [orfa, orfa])
		return
	var cedeu := Teclas.troca(Teclas.ACOES[i][0], c)
	Jogo.salva_cfg()
	Som.toca("poder", -12.0)
	_avisa("%s agora é %s" % [Teclas.ACOES[i][1], Teclas.nome_de(c)])
	for par in Teclas.ACOES:
		if par[0] == cedeu:
			_nota += ".  %s ficou com %s" % [par[1], " / ".join(Teclas.nomes(cedeu, col == 1)) if not Teclas.nomes(cedeu, col == 1).is_empty() else "nada"]

func _fecha() -> void:
	Som.toca("menu", -8.0, 0.8)
	Jogo.salva_cfg()
	fechou.emit()
