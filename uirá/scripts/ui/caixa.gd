class_name Caixa
extends Control
## Dialogo com retrato, texto progressivo, avanco e pulo (segurar ESC).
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
	_n.position = Vector2(262, 372)
	add_child(_n)
	_l = Estilo.rotulo("", 23)
	_l.position = Vector2(262, 402)
	_l.size = Vector2(540, 90)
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
	Estilo.moldura(self, Rect2(130, 362, 700, 142))
	var c := "res://assets/ui/retrato_%s.png" % falas[mini(i, falas.size() - 1)][0]
	draw_rect(Rect2(144, 376, 104, 104), Color(0.08, 0.1, 0.1))
	draw_texture_rect(Util.tex(c), Rect2(146, 378, 100, 100), false)
	draw_rect(Rect2(144, 376, 104, 104), Color(Estilo.OURO, 0.8), false, 2.0)
	if _l and _l.visible_characters >= _l.text.length():
		var y := 486 + sin(_t * 5) * 2
		draw_colored_polygon(PackedVector2Array([Vector2(804, y - 6), Vector2(816, y - 6), Vector2(810, y + 2)]), Estilo.VERDE)
	draw_string(Estilo.fonte(), Vector2(130, 524), "ENTER  avançar      segure ESC  pular", HORIZONTAL_ALIGNMENT_RIGHT, 700, 14, Color(Estilo.FRACO, 0.8))
