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
var materia := ""
var _q: Sprite2D
var _t0 := 0.0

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
	material = Util.aditivo()
	_t0 = randf() * 10.0
	match tipo:
		"arco":
			_q = Vfx.quadro(Vfx.ARCO, Vector2.ONE * tam * 2.2, cor, materia)
			_q.scale.x *= lado
			_q.rotation = (ang + 1.25) * lado
			add_child(_q)
			Vfx.jorro(get_parent(), position + Vector2(lado * tam * 0.55, 0), "brasa", cor, 9, tam * 2.4, {"dir": Vector2(lado, 0.2), "abre": 55.0, "vida": 0.35, "tam": 0.8, "freio": 160.0, "ext": Vector2(tam * 0.25, tam * 0.4)})
		"garra":      # tres riscos de unha
			_q = Vfx.quadro(Vfx.GARRA, Vector2.ONE * tam * 2.2, cor, materia)
			_q.scale.x *= lado
			_q.rotation = (ang + 1.25) * lado
			add_child(_q)
			Vfx.jorro(get_parent(), position + Vector2(lado * tam * 0.6, 0), "brasa", cor, 14, tam * 3.0, {"dir": Vector2(lado, 0.35), "abre": 42.0, "vida": 0.4, "tam": 0.9, "g": 300.0, "ext": Vector2(tam * 0.2, tam * 0.45)})
		"onda_chao":      # anel visto de lado, deitado no piso
			_q = Vfx.quadro(Vfx.ANEL, Vector2(tam * 2.4, tam * 2.4), cor, materia)
			_q.scale.y *= 0.22
			add_child(_q)
		"anel":
			_q = Vfx.quadro(Vfx.ANEL, Vector2.ONE * tam * 2.1, cor, materia)
			add_child(_q)
			if tam > 70.0:
				Vfx.jorro(get_parent(), position, "brasa", cor, int(minf(tam * 0.14, 40.0)), tam * 2.6, {"vida": dur * 1.3, "freio": tam * 2.0, "ext": Vector2(8, 8)})
		"faisca":
			Vfx.jorro(get_parent(), position, "brasa", cor, 14, tam * 5.0, {"vida": 0.32, "freio": tam * 6.0, "g": 260.0})
			Vfx.jorro(get_parent(), position, "estrela", Color(cor.lerp(Color.WHITE, 0.6), 1), 2, 6.0, {"vida": 0.16, "tam": clampf(tam / 26.0, 1.2, 4.5), "ext": Vector2(2, 2)})
		"essencia":
			Vfx.jorro(get_parent(), position, "brasa", cor, 22, tam * 1.9, {"vida": dur * 1.5, "freio": tam * 1.6, "g": -90.0, "tam": 0.8, "ext": Vector2(10, 10)})
			Vfx.jorro(get_parent(), position, "estrela", cor, 5, tam * 1.2, {"vida": dur * 1.6, "freio": tam, "g": -60.0, "tam": 0.9})
		"poeira":
			Vfx.jorro(get_parent(), position, "fumaca", Color(0.46, 0.43, 0.35, 0.6), int(clampf(tam * 0.12, 4, 16)), tam * 1.5, {"dir": Vector2.UP, "abre": 82.0, "vida": dur * 1.5, "freio": tam * 2.2, "soma": false, "ext": Vector2(tam * 0.3, 2), "z": 11})
			if tam > 60.0:
				Vfx.jorro(get_parent(), position, "brasa", Color(0.32, 0.29, 0.24), int(tam * 0.1), tam * 3.2, {"dir": Vector2.UP, "abre": 50.0, "vida": 0.6, "g": 900.0, "soma": false, "ext": Vector2(tam * 0.3, 2), "z": 11})
		"alerta":
			Vfx.jorro(self, Vector2.ZERO, "estrela", Color(cor.lerp(Color.WHITE, 0.35), 1), 1, 0.0, {"vida": dur * 1.2, "tam": tam / 9.0, "ext": Vector2.ZERO})
	if _q:
		_atualiza()

func _atualiza() -> void:
	var k := clampf(t / dur, 0, 1)
	Vfx.poe(_q, "k", k)
	Vfx.poe(_q, "t", _t0 + t)
	Vfx.poe(_q, "forca", 1.0 - smoothstep(0.55, 1.0, k))

func _process(d: float) -> void:
	t += d
	if t >= dur and (tipo != "alerta" or t > dur * 1.6):
		queue_free()
	if _q:
		_atualiza()
	elif tipo in ["estocada", "feixe", "guarda", "alerta", "canto", "rachadura", "sulco"]:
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
		"feixe":
			_risco(Vector2(0, -tam), Vector2(0, 0), 16 * f + 1, cor)
			_risco(Vector2(0, -tam), Vector2(0, 0), 5 * f + 1, Color.WHITE)
		"guarda":
			var a := sin(minf(k * 3.0, 1.0) * PI * 0.5) * (1.0 - k * 0.6)
			draw_arc(Vector2.ZERO, tam, -1.15 if lado > 0 else PI - 1.15, 1.15 if lado > 0 else PI + 1.15, 18, Color(cor, a), 3.0)
			draw_arc(Vector2.ZERO, tam * 0.86, -0.8 if lado > 0 else PI - 0.8, 0.8 if lado > 0 else PI + 0.8, 14, Color(cor, a * 0.4), 2.0)
		"rachadura":      # corre pelo chao de onde bateu ate pts[0].x (local), em ziguezague
			var ate: float = pts[0].x
			var li2 := PackedVector2Array()
			var n2 := maxi(int(absf(ate) / 14.0), 2)
			for j in n2 + 1:
				if j / float(n2) > minf(k * 2.6, 1.0):
					break
				li2.append(Vector2(ate * j / n2, -2.0 + (3.0 if j % 2 == 0 else -2.0) * (1.0 + sin(j * 7.3))))
			if li2.size() > 1:
				var a2 := 1.0 - smoothstep(0.55, 1.0, k)
				draw_polyline(li2, Color(cor, 0.35 * a2), 8.0)
				draw_polyline(li2, Color(cor, a2), 4.0)
				draw_polyline(li2, Color(1, 1, 0.9, a2), 1.5)
		"sulco":      # rasto fumegante no piso depois da freada
			for q in [-5.0, 4.0]:
				draw_line(Vector2(0, q * 0.4 - 2), Vector2(tam * lado, q * 0.4 - 2), Color(cor, (1.0 - k) * 0.8), 3.0)
		"canto":      # fitas de voz que se abrem para a frente, finas e tremidas
			for i in 3:
				var kk := clampf(k * 1.25 - i * 0.12, 0.0, 1.0)
				var ab := 0.75 - 0.12 * i
				var li := PackedVector2Array()
				for j in 19:
					var an := lerpf(-ab, ab, j / 18.0)
					var ra := tam * (0.15 + 0.85 * sqrt(kk)) + sin(an * 9.0 + t * 22.0 + i * 2.0) * 4.0
					li.append((Vector2(cos(an) * lado, sin(an) * 0.85) * ra).snapped(Vector2(2, 2)))
				draw_polyline(li, Color(cor, sin(kk * PI) * (0.75 - i * 0.18)), 2.0)
		"alerta":
			var s := tam * (1.3 - 0.5 * minf(k * 4.0, 1.0)); var a := sin(k * PI)
			_risco(Vector2(-s, 0), Vector2(s, 0), 3, Color(cor, a)); _risco(Vector2(0, -s), Vector2(0, s), 3, Color(cor, a))

func _risco(a: Vector2, b: Vector2, w: float, c: Color) -> void:
	var n := (b - a).orthogonal().normalized() * w * 0.5
	draw_colored_polygon(PackedVector2Array([a, a.lerp(b, 0.6) + n, b, a.lerp(b, 0.6) - n]), Color(c, c.a * clampf(1.0 - t / dur, 0.05, 1))) if w > 0.3 and a.distance_to(b) > 2 else null
