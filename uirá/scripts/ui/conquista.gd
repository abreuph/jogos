class_name Conquista
extends Control
## Cartao de poder, armadura ou memoria encontrada.
signal acabou
var icone := ""
var titulo := ""
var texto := ""
var _t := 0.0

func _ready() -> void:
	set_anchors_preset(PRESET_FULL_RECT)
	modulate.a = 0
	var y := 292 if icone != "" else 206
	var a := Estilo.rotulo(titulo, 34, Estilo.OURO, true)
	a.position = Vector2(180, y)
	a.size = Vector2(600, 44)
	add_child(a)
	var b := Estilo.rotulo("", 22, Estilo.CLARO, true)
	b.position = Vector2(220, y + 48)
	b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	b.size = Vector2(520, 100)
	b.text = Teclas.texto(texto)      # so depois da quebra de linha: senao o rotulo nasce largo e vaza do cartao
	add_child(b)

func _process(d: float) -> void:
	_t += d
	modulate.a = minf(1, _t * 3)
	queue_redraw()

func _input(e: InputEvent) -> void:
	if e.is_action_pressed("confirmar") or (e is InputEventMouseButton and e.pressed):
		get_viewport().set_input_as_handled()
		if _t > 0.7:
			Som.toca("confirma", -6.0)
			acabou.emit()

func _draw() -> void:
	draw_rect(Rect2(0, 0, 960, 540), Color(0, 0.02, 0.02, 0.6))
	Estilo.moldura(self, Rect2(160, 100, 640, 372))
	if icone != "":
		draw_circle(Vector2(480, 210), 74 + sin(_t * 2) * 4, Color(0.25, 0.9, 0.5, 0.13))
		draw_texture_rect(Util.tex("res://assets/ui/%s.png" % icone), Rect2(420, 150, 120, 120), false)
		draw_rect(Rect2(420, 150, 120, 120), Estilo.OURO, false, 2.0)
	if _t > 0.7:
		draw_string(Estilo.fonte(), Vector2(160, 458), Teclas.texto("{confirmar}  continuar"), HORIZONTAL_ALIGNMENT_CENTER, 640, 16, Estilo.FRACO)
