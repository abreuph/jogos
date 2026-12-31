class_name AguaViva
extends Sprite2D
## Superficie da agua nas arenas da Iara e do Boto: cada coluna e uma mola. Passos, golpes e chefes fazem onda.
## Fica por cima de quem esta na agua (z 8); as copias do Boto ficam acima dela e por isso nao tem reflexo.
const N := 74
var ALT := 160.0
var funda := false       # rio de verdade: corpo inteiro visivel debaixo da superficie
var larg := 1152.0
var nivel := 12.0
var h := PackedFloat32Array()
var v := PackedFloat32Array()
var mapa: Mapa
var _t := 0.0
var _antes := {}
var _gota := 0.0

func _ready() -> void:
	add_to_group("agua_viva")
	if funda:
		ALT = nivel + 60.0
	h.resize(N)
	v.resize(N)
	var i := Image.create(4, 4, false, Image.FORMAT_RGBA8)
	i.fill(Color.WHITE)
	texture = ImageTexture.create_from_image(i)
	centered = false
	scale = Vector2(larg, ALT) / 4.0
	position = Vector2(0, -ALT)
	material = ShaderMaterial.new()
	material.shader = load("res://scripts/world/agua_viva.gdshader")
	material.set_shader_parameter("tam", Vector2(larg, ALT))
	material.set_shader_parameter("funda", 1.0 if funda else 0.0)
	if funda:
		_vida()

## Bolhas e poeira que boiam no fundo do rio.
func _vida() -> void:
	for q in [["fumaca", Color(0.7, 1, 0.95, 0.30), 26, 5.0, -9.0, 0.35], ["gota", Color(0.8, 1, 1, 0.55), 14, 3.4, -26.0, 0.5]]:
		var p := Vfx.particulas(q[0], q[1], q[2], q[3], false)
		p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
		p.emission_rect_extents = Vector2(larg * 0.48, nivel * 0.42)
		p.position = Vector2(larg * 0.5, -nivel * 0.45)
		p.gravity = Vector2(0, q[4])
		p.initial_velocity_max = 8.0
		p.scale_amount_min = q[5] * 0.5
		p.scale_amount_max = q[5]
		p.preprocess = 4.0
		p.z_index = 1
		get_parent().add_child.call_deferred(p)

func cores(c: Color, l: Color) -> void:
	material.set_shader_parameter("cor", c)
	material.set_shader_parameter("luz", l)

## Empurra a superficie em x (do mundo). f positivo levanta.
func toca(x: float, f: float, raio := 1) -> void:
	var c := int((x - (get_parent() as Node2D).global_position.x) / larg * (N - 1))
	for k in range(c - raio, c + raio + 1):
		if k >= 0 and k < N:
			v[k] += f * (1.0 - absf(k - c) / (raio + 1.0))

## Altura da superficie em x, em px acima do piso.
func altura(x: float) -> float:
	var c := clampi(int((x - (get_parent() as Node2D).global_position.x) / larg * (N - 1)), 0, N - 1)
	return nivel + h[c]

func _physics_process(d: float) -> void:
	_t += d
	_gota -= d
	if mapa == null or mapa.uira == null or absf(mapa.uira.global_position.x - (get_parent() as Node2D).global_position.x - larg * 0.5) > larg + 400.0:
		return
	var chao: float = (get_parent() as Node2D).global_position.y
	for q in [mapa.uira, mapa.chefe]:
		if not is_instance_valid(q):
			continue
		var pos: Vector2 = q.global_position
		var ant: Vector2 = _antes.get(q, pos)
		_antes[q] = pos
		var topo := chao - altura(pos.x)
		var dentro := pos.y > topo
		var pesa := 1.0 if q == mapa.uira else 1.7
		if q == mapa.chefe and q.flutua and absf(pos.y - topo) < (70.0 if not funda else 96.0):
			dentro = true
		var vx := (pos.x - ant.x) / d
		if dentro and absf(vx) > 40.0 and absf(vx) < 2000.0:
			toca(pos.x + signf(vx) * 18.0, minf(absf(vx) * 0.10, 60.0) * pesa)
			toca(pos.x - signf(vx) * 26.0, -minf(absf(vx) * 0.07, 40.0) * pesa)
			if absf(vx) > 190.0 and _gota <= 0.0:
				_gota = 0.11
				Vfx.jorro(mapa, Vector2(pos.x, topo), "gota", Color(0.75, 0.95, 1), 4, 170.0, {"dir": Vector2(-signf(vx) * 0.5, -1), "abre": 28.0, "g": 720.0, "vida": 0.55, "ext": Vector2(12, 2)})
		if (ant.y < topo - 1.0) != (pos.y < topo - 1.0) and absf(pos.y - ant.y) > 2.0:
			toca(pos.x, (-190.0 if pos.y > ant.y else 130.0) * pesa, 2)
			Vfx.espirro(mapa, Vector2(pos.x, topo), 0.7 * pesa)
	for n in mapa.get_children():
		if n is Projetil:
			if n.tipo == "onda":
				toca(n.global_position.x, 42.0, 2)
			elif n.tipo == "coluna" and n.t > n.espera - 0.35 and n.t < n.espera + n.dur:
				toca(n.global_position.x, (90.0 if n.t > n.espera else 26.0) * randf_range(-0.4, 1.0))
	for i in N:
		var e := h[i - 1] if i > 0 else h[i]
		var r := h[i + 1] if i < N - 1 else h[i]
		v[i] += (-26.0 * h[i] + 340.0 * (e + r - 2.0 * h[i])) * d
		v[i] *= 1.0 - 1.9 * d
	for i in N:
		h[i] = clampf(h[i] + v[i] * d, -nivel * 0.8, 34.0)

func _process(_d: float) -> void:
	material.set_shader_parameter("h", h)
	material.set_shader_parameter("nivel", nivel)
	material.set_shader_parameter("t", _t)
