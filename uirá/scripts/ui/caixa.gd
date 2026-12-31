class_name Caixa
extends Control
## Dialogo com retrato, texto progressivo, avanco e pulo (segurar ESC).
const CX := Rect2(120, 344, 720, 172)      # moldura
const M := 22.0                            # mesma margem dos quatro lados
const RET := 128.0                         # retrato no tamanho original, sem borrar
signal acabou
var falas: Array = []
var nomes: Dictionary = {}
var i := 0
var _l: Label
var _n: Label
var _t := 0.0
var _seg := 0.0
var _hist := false

func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	_n = Estilo.rotulo("", 24, Estilo.OURO)
	var x := CX.position.x + M + RET + M
	var larg := CX.end.x - M - x
	_n.position = Vector2(x, CX.position.y + 12)
	add_child(_n)
	_l = Estilo.rotulo("", 22)
	_l.add_theme_constant_override("line_spacing", -3)
	_l.position = Vector2(x, CX.position.y + 50)
	_l.size = Vector2(larg, 86)
	_l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_l.visible_characters_behavior = TextServer.VC_CHARS_AFTER_SHAPING      # a frase ja nasce no lugar: nada pula de linha enquanto aparece
	_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	add_child(_l)
	_mostra()

func _mostra() -> void:
	_n.text = nomes.get(falas[i][0], "")
	_l.text = falas[i][1]
	_l.visible_characters = 0
	_t = 0.0
	queue_redraw()

func _process(d: float) -> void:
	var antes := _l.visible_characters
	_t += d
	_l.visible_characters = mini(int(_t * 46.0), _l.text.length())
	if _l.visible_characters != antes and _l.visible_characters % 3 == 0:
		Som.toca("voz", -20.0, {"uira": 0.8, "taina": 1.7, "araci": 1.0, "curupira": 0.62}.get(falas[i][0], 1.0) + randf() * 0.1)
	_seg = _seg + d if Input.is_action_pressed("voltar") else 0.0
	if _seg > 0.6:
		acabou.emit()
		set_process(false)
	queue_redraw()

func _input(e: InputEvent) -> void:
	if _t < 0.12 or not is_processing():
		return
	if e.is_action_pressed("confirmar") or (e is InputEventMouseButton and e.pressed):
		get_viewport().set_input_as_handled()
		if _l.visible_characters < _l.text.length():
			_t = 999.0
			return
		i += 1
		if i >= falas.size():
			set_process(false)
			acabou.emit()
		else:
			_mostra()
	elif e.is_action_pressed("pausar"):
		get_viewport().set_input_as_handled()

func _draw() -> void:
	Estilo.moldura(self, CX)
	var r := Rect2(CX.position + Vector2(M, M), Vector2(RET, RET))
	var x := r.end.x + M
	var fim := CX.end.x - M
	var c := "res://assets/ui/retrato_%s.png" % falas[mini(i, falas.size() - 1)][0]
	draw_rect(r, Color(0.08, 0.1, 0.1))
	draw_texture_rect(Util.tex(c), r, false)
	draw_rect(r.grow(1), Color(Estilo.OURO, 0.8), false, 2.0)
	draw_line(Vector2(x, CX.position.y + 45), Vector2(fim, CX.position.y + 45), Color(Estilo.OURO, 0.35), 1.0)
	if _l and _l.visible_characters >= _l.text.length():
		var y := CX.end.y - 18 + sin(_t * 5) * 2
		draw_colored_polygon(PackedVector2Array([Vector2(fim - 12, y - 6), Vector2(fim, y - 6), Vector2(fim - 6, y + 2)]), Estilo.VERDE)
	draw_string(Estilo.fonte(), Vector2(x, CX.end.y - 14), Teclas.texto("{confirmar}  avançar      segure {voltar}  pular"), HORIZONTAL_ALIGNMENT_RIGHT, fim - x - 24, 14, Color(Estilo.FRACO, 0.8))
