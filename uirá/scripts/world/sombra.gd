class_name Sombra
extends Node2D
## Sombra de contato: escurece o chao logo abaixo do corpo e so onde ha chao, entao tambem mostra onde o pulo vai cair.
const ALCANCE := 170.0
const PASSO := 4
const LONGE := 720.0        # meia tela (480) e folga para a camera lenta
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
	var cam := get_viewport().get_camera_2d()      # fora da tela nao se desenha: eram dezenas de sombras por quadro, o maior custo do jogo
	visible = cam == null or absf(dono.global_position.x - cam.get_screen_center_position().x) < LONGE
	var salto := absf(position.x - dono.global_position.x) > 60.0
	position.x = dono.global_position.x
	if salto:
		reset_physics_interpolation()
	if visible:
		queue_redraw()

func _draw() -> void:
	if not is_instance_valid(dono):
		return
	var p := dono.global_position
	var forca: float = 0.5 * dono.spr.modulate.a
	if dono.spr.material is ShaderMaterial:
		var some = dono.spr.material.get_shader_parameter("some")
		forca *= 1.0 - (float(some) if some != null else 0.0)
	var bloco := -1
	var y := INF
	for dx in range(-int(raio), int(raio), PASSO):
		var b := floori((p.x + dx + PASSO * 0.5) / 32.0)
		if b != bloco:      # o chao so muda de altura de um bloco para o outro
			bloco = b
			y = mapa.chao_abaixo(p.x + dx + PASSO * 0.5, p.y - 6.0)
		var h := y - p.y
		if h > ALCANCE:
			continue
		var perto := 1.0 - maxf(h, 0.0) / ALCANCE
		var k := absf(dx + PASSO * 0.5) / (raio * (0.55 + 0.45 * perto))
		if k >= 1.0:
			continue
		var c := Color(0.01, 0.03, 0.03, forca * perto * (1.0 - k * k))
		draw_rect(Rect2(dx, y, PASSO, 3 if k > 0.6 else 5), c)
