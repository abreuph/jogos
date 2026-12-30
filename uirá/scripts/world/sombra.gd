class_name Sombra
extends Node2D
## Sombra de contato: escurece o chao logo abaixo do corpo e so onde ha chao, entao tambem mostra onde o pulo vai cair.
const ALCANCE := 170.0
const PASSO := 4
var dono: Node2D
var mapa: Node
var raio := 30.0

static func poe(de: Node2D, em: Node, r: float) -> void:
	var s := Sombra.new()
	s.dono = de
	s.mapa = em
	s.raio = r
	s.z_index = 2
	em.add_child.call_deferred(s)

func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_ON
	process_physics_priority = 5      # depois que o dono andou
	if is_instance_valid(dono):
		position.x = dono.global_position.x
	reset_physics_interpolation()

func _physics_process(_d: float) -> void:
	if not is_instance_valid(dono) or not dono.is_inside_tree():
		queue_free()
		return
	var salto := absf(position.x - dono.global_position.x) > 60.0
	position.x = dono.global_position.x
	if salto:
		reset_physics_interpolation()
	queue_redraw()

func _draw() -> void:
	if not is_instance_valid(dono):
		return
	var p := dono.global_position
	var forca: float = 0.5 * dono.spr.modulate.a
	if dono.spr.material is ShaderMaterial:
		var some = dono.spr.material.get_shader_parameter("some")
		forca *= 1.0 - (float(some) if some != null else 0.0)
	for dx in range(-int(raio), int(raio), PASSO):
		var y: float = mapa.chao_abaixo(p.x + dx + PASSO * 0.5, p.y - 6.0)
		var h := y - p.y
		if h > ALCANCE:
			continue
		var perto := 1.0 - maxf(h, 0.0) / ALCANCE
		var k := absf(dx + PASSO * 0.5) / (raio * (0.55 + 0.45 * perto))
		if k >= 1.0:
			continue
		var c := Color(0.01, 0.03, 0.03, forca * perto * (1.0 - k * k))
		draw_rect(Rect2(dx, y, PASSO, 3 if k > 0.6 else 5), c)
