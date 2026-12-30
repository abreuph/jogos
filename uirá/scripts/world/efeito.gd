class_name Efeito
extends Node2D
## Efeitos desenhados por codigo: rastro de estocada, arco de corte, faiscas, anel e fumaca.
var tipo := ""
var t := 0.0
var dur := 0.25
var cor := Color(0.35, 1.0, 0.65)
var tam := 100.0
var ang := 0.0
var lado := 1.0
var pts: Array = []

static func solta(pai: Node, onde: Vector2, tp: String, op := {}) -> Efeito:
	var e := Efeito.new()
	e.tipo = tp
	e.position = onde
	for k in op:
		e.set(k, op[k])
	e.z_index = 30
	pai.add_child(e)
	return e

func _ready() -> void:
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD if tipo != "poeira" else CanvasItemMaterial.BLEND_MODE_MIX
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED if tipo != "poeira" else CanvasItemMaterial.LIGHT_MODE_NORMAL
	material = m
	if tipo in ["faisca", "poeira", "essencia"]:
		for i in (14 if tipo != "poeira" else 7):
			var a := randf() * TAU
			var v := randf_range(0.35, 1.0) * tam
			pts.append([Vector2.from_angle(a) * v * (Vector2(1, 0.4) if tipo == "poeira" else Vector2.ONE), randf_range(1.0, 3.0)])

func _process(d: float) -> void:
	t += d
	if t >= dur:
		queue_free()
	queue_redraw()

func _draw() -> void:
	var k := clampf(t / dur, 0, 1)
	var f := 1.0 - k
	match tipo:
		"estocada":
			for i in 5:
				var y := (i - 2) * 7.0 * (0.4 + k)
				var c0 := tam * (0.15 + 0.3 * k) + absf(i - 2) * 8.0
				var c1 := tam * (1.0 + 0.12 * k) - absf(i - 2) * tam * 0.16
				_risco(Vector2(c0 * lado, y), Vector2(c1 * lado, y * 0.15), 5.0 * f, cor)
		"arco":
			var n := 18
			for camada in 3:
				var ext := PackedVector2Array(); var r := tam * (1.0 - camada * 0.07)
				for i in n + 1:
					var u := float(i) / n
					ext.append(Vector2.from_angle(lerpf(ang, ang + 2.5, u)) * r)
				for i in range(n, -1, -1):
					var u := float(i) / n
					ext.append(Vector2.from_angle(lerpf(ang, ang + 2.5, u)) * (r - sin(u * PI) * tam * 0.34 * f - 0.5))
				for i in ext.size():
					ext[i].x *= lado
				draw_colored_polygon(ext, Color(cor, 0.32 * f)) if f > 0.06 else null
		"faisca":
			for p in pts:
				var a: Vector2 = p[0] * (0.25 + 0.75 * sqrt(k))
				_risco(a * 0.7, a, p[1] * f + 0.5, cor)
		"essencia":
			for p in pts:
				var a: Vector2 = p[0] * sqrt(k) - Vector2(0, 40 * k)
				draw_rect(Rect2(a.round(), Vector2(2, 2)), Color(cor, f))
		"poeira":
			for p in pts:
				var a: Vector2 = p[0] * sqrt(k) - Vector2(0, 8 * k)
				draw_circle(a.round(), (3.0 + p[1] * 2.0) * (0.5 + k * 0.6), Color(0.45, 0.42, 0.34, 0.35 * f))
		"anel":
			draw_arc(Vector2.ZERO, tam * sqrt(k), 0, TAU, 48, Color(cor, f), 6.0 * f + 1.0)
			draw_arc(Vector2.ZERO, tam * sqrt(k) * 0.82, 0, TAU, 48, Color(cor, f * 0.4), 3.0 * f + 1.0)
		"feixe":
			_risco(Vector2(0, -tam), Vector2(0, 0), 16 * f + 1, cor)
			_risco(Vector2(0, -tam), Vector2(0, 0), 5 * f + 1, Color.WHITE)
		"guarda":
			var a := sin(minf(k * 3.0, 1.0) * PI * 0.5) * (1.0 - k * 0.6)
			draw_arc(Vector2.ZERO, tam, -1.15 if lado > 0 else PI - 1.15, 1.15 if lado > 0 else PI + 1.15, 18, Color(cor, a), 3.0)
			draw_arc(Vector2.ZERO, tam * 0.86, -0.8 if lado > 0 else PI - 0.8, 0.8 if lado > 0 else PI + 0.8, 14, Color(cor, a * 0.4), 2.0)
		"alerta":
			var s := tam * (1.3 - 0.5 * minf(k * 4.0, 1.0)); var a := sin(k * PI)
			_risco(Vector2(-s, 0), Vector2(s, 0), 3, Color(cor, a)); _risco(Vector2(0, -s), Vector2(0, s), 3, Color(cor, a))

func _risco(a: Vector2, b: Vector2, w: float, c: Color) -> void:
	var n := (b - a).orthogonal().normalized() * w * 0.5
	draw_colored_polygon(PackedVector2Array([a, a.lerp(b, 0.6) + n, b, a.lerp(b, 0.6) - n]), Color(c, c.a * clampf(1.0 - t / dur, 0.05, 1))) if w > 0.3 and a.distance_to(b) > 2 else null
