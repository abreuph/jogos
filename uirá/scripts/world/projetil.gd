class_name Projetil
extends Node2D
## Tudo o que voa, corre ou brota sozinho: raiz, coluna de fogo ou agua, bola, onda de chao, bicho que atravessa e pegada.
## Bola aparada volta para quem lancou. O aviso (espera) sempre vem antes do dano.
var tipo := ""
var vel := Vector2.ZERO
var dano := 10.0
var do_uira := false
var t := 0.0
var bateu: Array = []
var espera := 0.7        # aviso antes de brotar ou partir
var dur := 0.75
var cor := Color(0.3, 1, 0.6)
var tam := 10.0
var g := 0.0
var segue := 0.0         # quanto a bola curva atras do alvo (rad/s)
var alvo: Node2D
var dono: Node2D
var marca := Vector2.INF # onde a brasa vai cair
var voo := 1.0
var caixa := Rect2(-20, -86, 40, 86)
var folha := ""
var anim := ""
var indefensavel := false
var encanta := 0.0       # deixa as pernas pesadas por tantos segundos
var falso := false       # ilusao: assusta e nao fere
var spr: Node2D
var post := 16.0
var _luz: PointLight2D

func setup(tp: String, onde: Vector2, v: Vector2, dn: float, amigo := false, op := {}) -> void:
	tipo = tp
	position = onde
	vel = v
	dano = dn
	do_uira = amigo
	z_index = 12
	if tp in ["bola", "onda"]:
		espera = 0.0
		dur = 4.0
	for k in op:
		set(k, op[k])

func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_ON
	match tipo:
		"raiz":
			var s := Sprite2D.new()
			s.texture = load("res://assets/environments/lanca_raiz.png")
			s.centered = false
			s.offset = Vector2(-s.texture.get_width() * 0.5, -s.texture.get_height() + 4)
			s.scale = Vector2(1, 0)
			spr = s
			add_child(spr)
		"bicho":
			var f := Folha.cria(folha)
			f.play(anim)
			f.scale.x = signf(vel.x)
			f.modulate = Color(1, 1, 1, 0)
			spr = f
			add_child(spr)
			_luz = Util.luz(Color(0.4, 1, 0.55), 220, 0.8)
			_luz.position.y = -30
			add_child(_luz)
		"perfura":
			add_child(Util.halo(cor, 120))
			add_child(Util.luz(Color(0.4, 1, 0.65), 260))
		"bola":
			add_child(Util.halo(Color(cor, 0.8 if not falso else 0.35), tam * 7.0))
			_luz = Util.luz(cor, 200, 0.8)
			add_child(_luz)
		"coluna":
			_luz = Util.luz(cor, 300, 0.0)
			_luz.position.y = -60
			add_child(_luz)

func _physics_process(d: float) -> void:
	t += d
	queue_redraw()
	call("_p_" + tipo, d)

func _p_raiz(d: float) -> void:
	if t < espera:
		return
	if t - d < espera:
		Som.toca("raiz", -5.0)
	var k := minf((t - espera) / 0.09, 1.0) * (1.0 - clampf((t - espera - 0.55) / 0.25, 0, 1))
	spr.scale.y = k
	if t < espera + 0.4:
		_bate(Rect2(global_position + caixa.position, caixa.size), true)
	if t > espera + 0.85:
		queue_free()

## Coluna de fogo, agua ou energia que sobe do chao.
func _p_coluna(d: float) -> void:
	if t < espera:
		return
	if t - d < espera:
		Som.toca("raiz" if cor.b < 0.6 else "onda", -5.0)
	_luz.energy = maxf(0.0, 1.0 - (t - espera - dur) * 4.0)
	if t < espera + dur and not falso:
		_bate(Rect2(global_position + caixa.position, caixa.size), true)
	if t > espera + dur + 0.25:
		queue_free()

## Descarga na superficie da agua.
func _p_choque(d: float) -> void:
	if t - d <= 0.0:
		Som.toca("choque", -4.0)
	if t < dur:
		_bate(Rect2(global_position + caixa.position, caixa.size), true)
	else:
		queue_free()

func _p_perfura(d: float) -> void:
	position += vel * d
	_bate(Rect2(global_position - Vector2(26, 12), Vector2(52, 24)))
	if t > 0.75:
		queue_free()

func _p_bola(d: float) -> void:
	if t < espera:
		return
	if segue > 0.0 and not do_uira and is_instance_valid(alvo) and t < espera + 1.6:
		var a: Vector2 = alvo.centro() - global_position
		vel = vel.rotated(clampf(vel.angle_to(a), -segue * d, segue * d))
	vel.y += g * d
	position += vel * d
	if not falso:
		_bate(Rect2(global_position - Vector2(tam, tam), Vector2(tam, tam) * 2.0))
	var q := PhysicsPointQueryParameters2D.new()
	q.collision_mask = Combate.C_TERRENO | (Combate.C_BARREIRA if do_uira else 0)
	q.position = global_position
	if t > espera + dur or t > espera + 0.1 and not get_world_2d().direct_space_state.intersect_point(q, 1).is_empty():
		_estoura()

func _estoura() -> void:
	Efeito.solta(get_parent(), position, "faisca", {"tam": tam * 3.5, "cor": cor, "dur": 0.3})
	if tam > 9.0:
		Som.toca("impacto", -16.0, 1.6)
	queue_free()

## Onda rente ao chao: pula-se por cima.
func _p_onda(d: float) -> void:
	position.x += vel.x * d
	if t < dur:
		_bate(Rect2(global_position + Vector2(-20, -tam * 1.0), Vector2(40, tam)))
	if t > dur:
		queue_free()

func _p_bicho(d: float) -> void:
	var s := signf(vel.x)
	if t < espera:
		spr.modulate.a = clampf(t / 0.35, 0, 1) * 0.55
		spr.position.x = -s * 14.0 + sin(t * 50.0) * 1.5
		if t - d <= 0.0:
			Som.toca("rosna", -8.0, 1.5)
		return
	if t - d < espera:
		Som.toca("investida", -6.0, 1.2)
	spr.modulate.a = 0.95 * (1.0 - clampf((t - espera - dur + 0.3) / 0.3, 0, 1))
	spr.position.x = 0.0
	position.x += vel.x * d
	if fmod(t, 0.09) < d:
		Efeito.solta(get_parent(), position + Vector2(-s * 30, 0), "poeira", {"tam": 22.0, "dur": 0.35})
	if t < espera + dur - 0.2:
		_bate(Rect2(global_position + caixa.position, caixa.size))
	if t > espera + dur:
		queue_free()

func _p_pegada(_d: float) -> void:
	if t > espera + dur:
		queue_free()

func _bate(r: Rect2, firme := false) -> void:
	for o in Combate.alvos(self, r, Combate.C_FERIDO_INIMIGO if do_uira else Combate.C_FERIDO_UIRA):
		if o in bateu:
			continue
		if do_uira:
			bateu.append(o)
			o.recebe(dano * Jogo.dano_mult(), post, self)
			if tipo == "bola":
				_estoura()
			continue
		var res: String = o.recebe_golpe(dano, self, {"indefensavel": firme or indefensavel})
		if res == "nada":      # esquivou: o golpe ainda pode pegar depois
			continue
		bateu.append(o)
		if res == "dano" and encanta > 0.0 and o is Uira:
			o.encanto = encanta
		if res == "aparo" and tipo == "bola":      # devolve
			do_uira = true
			dano *= 1.6
			g = 0.0
			t = 0.0
			espera = 0.0
			dur = 1.6
			bateu = []
			marca = Vector2.INF
			cor = Color(0.45, 1, 0.7)
			var de := vel.length()
			vel = ((dono.centro() - global_position).normalized() if is_instance_valid(dono) else Vector2(o.lado, 0)) * maxf(de * 1.5, 420.0)
			return
		if tipo in ["bola", "bicho"]:
			if tipo == "bicho":
				Efeito.solta(get_parent(), position + Vector2(0, -26), "essencia", {"tam": 60.0, "dur": 0.6})
				queue_free()
			else:
				_estoura()

func _draw() -> void:
	match tipo:
		"raiz":
			if t < espera:
				_aviso(t / espera, 22.0, Color(1, 0.25, 0.15))
		"coluna":
			var meia := caixa.size.x * 0.5
			if t < espera:
				_aviso(t / espera, meia, cor)
				return
			var k := minf((t - espera) / 0.1, 1.0) * (1.0 - clampf((t - espera - dur) / 0.25, 0, 1))
			var h := caixa.size.y * k
			for i in 9:
				var x := (i - 4) * meia / 4.5
				var a := h * (1.0 - 0.45 * absf(i - 4) / 4.0) * (0.85 + 0.15 * sin(t * 30.0 + i * 2.1))
				var w := meia * 0.42
				draw_colored_polygon(PackedVector2Array([Vector2(x - w, 0), Vector2(x - w * 0.5, -a * 0.6), Vector2(x + sin(t * 20 + i) * 4, -a - 1), Vector2(x + w * 0.5, -a * 0.6), Vector2(x + w, 0)]), Color(cor.lerp(Color.WHITE, 0.55 - 0.13 * absf(i - 4)), 0.5 * k * (0.4 if falso else 1.0))) if a > 3.0 else null
		"choque":
			for k in 4:
				var pts := PackedVector2Array()
				for i in int(caixa.size.x / 12.0) + 1:
					pts.append(Vector2(caixa.position.x + i * 12.0, -randf() * 22.0 + 6.0))
				draw_polyline(pts, Color(cor.lerp(Color.WHITE, 0.4), 0.9), 2.0)
		"perfura":
			var s := signf(vel.x)
			draw_colored_polygon(PackedVector2Array([Vector2(34 * s, 0), Vector2(-4 * s, -8), Vector2(-60 * s, 0), Vector2(-4 * s, 8)]), Color(0.6, 1, 0.8, 0.9 - t))
		"bola":
			if marca.is_finite():
				var o := marca - position
				var k := clampf(t / voo, 0, 1)
				draw_rect(Rect2(o + Vector2(-26 * (1.2 - 0.6 * k), -3), Vector2(52 * (1.2 - 0.6 * k), 3)), Color(cor, 0.35 + 0.5 * absf(sin(t * 18))))
			var a := vel.normalized() if vel.length() > 1.0 else Vector2.RIGHT
			var n := a.orthogonal()
			var op := 0.45 if falso else 1.0
			draw_colored_polygon(PackedVector2Array([a * tam, n * tam * 0.8, -a * tam * (2.6 + 0.5 * sin(t * 40)), -n * tam * 0.8]), Color(cor, 0.75 * op))
			draw_circle(Vector2.ZERO, tam * 0.75, Color(cor.lerp(Color.WHITE, 0.45), op))
			draw_circle(a * tam * 0.2, tam * 0.4, Color(1, 1, 0.95, op))
		"onda":
			var s := signf(vel.x)
			var f := clampf((dur - t) / 0.25, 0, 1) * minf(t / 0.08, 1.0)
			for i in 4:
				var h := tam * f * (1.0 - i * 0.2) * (0.9 + 0.1 * sin(t * 32 + i))
				var x := -s * i * 15.0
				if h > 2.0:
					draw_colored_polygon(PackedVector2Array([Vector2(x - s * 26, 0), Vector2(x - s * 4, -h * 0.75), Vector2(x + s * 14, -h), Vector2(x + s * 8, -h * 0.5), Vector2(x + s * 17, 0)]), Color(cor.lerp(Color.WHITE, 0.3 - i * 0.08), 0.8 - i * 0.16))
		"pegada":      # pe descalco em brasa: calcanhar atras, dedos na frente (vel.x)
			if t < espera:
				return
			var f := minf((t - espera) / 0.12, 1.0) * clampf((espera + dur - t) / 0.5, 0, 1)
			var s := signf(vel.x)
			var c := Color(1, 0.55, 0.2, f)
			draw_circle(Vector2(-9 * s, -3), 4.0, c)
			draw_rect(Rect2(Vector2(-9 if s > 0 else -7, -6), Vector2(16, 6)), c)
			draw_circle(Vector2(6 * s, -4), 5.0, c)
			for i in 4:
				draw_circle(Vector2((13 - i * 0.8) * s, -7 + i * 2.2), 1.8, c)

func _aviso(k: float, meia: float, c: Color) -> void:
	draw_rect(Rect2(-meia * k, -3, 2 * meia * k, 3), Color(c, 0.4 + 0.5 * absf(sin(t * 22))))
	for i in 4:
		draw_rect(Rect2((randf() - 0.5) * 2 * meia, -randf() * 18, 2, 2), Color(c.lerp(Color(0.6, 0.4, 0.25), 0.5), k))
