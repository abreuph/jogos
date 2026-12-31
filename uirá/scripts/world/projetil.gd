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
var forma := ""          # pedra ou carta: desenho proprio no lugar do orbe
var falso := false       # ilusao: assusta e nao fere
var spr: Node2D
var post := 16.0
var materia := ""        # fogo, agua, magia, mata ou terra; vazio: a cor decide
var _q: Sprite2D
var _m: Sprite2D         # marca do aviso no chao
var _p: CPUParticles2D
var _cor := Color.BLACK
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
	if materia == "":
		materia = Vfx.materia_de(cor)
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_ON
	match tipo:
		"raiz":
			spr = Node2D.new()      # touceira: duas pontas tortas atras e a lanca no meio
			spr.scale.y = 0
			for r in [[-15.0, -0.34, 0.72], [16.0, 0.30, 0.82], [0.0, 0.0, 1.0]]:
				var s := Sprite2D.new()
				s.texture = load("res://assets/environments/lanca_raiz.png")
				s.centered = false
				s.offset = Vector2(-s.texture.get_width() * 0.5, -s.texture.get_height() + 4)
				s.position.x = r[0]
				s.rotation = r[1]
				s.scale = Vector2.ONE * r[2] * 1.2
				s.flip_h = r[1] > 0.0
				if r[2] < 1.0:
					s.modulate = Color(0.62, 0.62, 0.66)
				spr.add_child(s)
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
			_q = Vfx.quadro(Vfx.ORBE, Vector2(150, 54), cor, materia)
			_q.scale.x *= signf(vel.x)
			_q.position.x = -signf(vel.x) * 30.0
			add_child(_q)
			_rastro("brasa", 26)
			add_child(Util.halo(cor, 120))
			add_child(Util.luz(Color(0.4, 1, 0.65), 260))
		"bola":
			add_child(Util.halo(Color(cor, 0.8 if not falso else 0.35), tam * 7.0))
			_luz = Util.luz(cor, 200, 0.8)
			add_child(_luz)
			_q = Vfx.quadro(Vfx.ORBE, Vector2(tam * 9.0, tam * 4.6), cor, materia)
			_q.modulate.a = 0.42 if falso else 1.0
			add_child(_q)
			_rastro("gota" if materia == "agua" else ("estrela" if materia == "magia" else "brasa"), 14)
			if forma == "bolha":
				_q.visible = false
			elif forma != "":
				_q.visible = false
				_corpo = Sprite2D.new()
				_corpo.texture = load("res://assets/environments/pedra.png") if forma == "pedra" else _carta()
				_corpo.modulate = Color(1, 1, 1, 0.45) if falso else Color.WHITE
				_corpo.z_index = 1
				if forma == "carta":
					_q.modulate.a = 0.3
				add_child(_corpo)
			if marca.is_finite():
				_m = Vfx.quadro(Vfx.MARCA, Vector2(74, 20), cor, materia)
				_m.top_level = true
				_m.z_index = 11
				_m.global_position = marca + Vector2(0, -2)
				add_child(_m)
		"onda":
			_q = Vfx.quadro(Vfx.ONDA, Vector2(tam * 2.5, tam * 1.5), cor, materia)
			_q.scale.x *= signf(vel.x)
			_q.position = Vector2(-signf(vel.x) * tam * 0.55, -tam * 0.75)
			add_child(_q)
			_luz = Util.luz(cor, tam * 5.0, 0.7)
			_luz.position.y = -tam * 0.5
			add_child(_luz)
			_rastro("gota" if materia == "agua" else "brasa", 22)
			_p.position.y = -tam * 0.4
			_p.emission_rect_extents = Vector2(tam * 0.3, tam * 0.4)
			_p.gravity.y = 500.0 if materia == "agua" else -140.0
		"coluna":
			_luz = Util.luz(cor, 300, 0.0)
			_luz.position.y = -60
			add_child(_luz)
			_m = Vfx.quadro(Vfx.MARCA, Vector2(caixa.size.x * 1.5, 26), cor, materia)
			_m.position.y = -2
			add_child(_m)
			var a := caixa.size.y * 1.22
			_q = Vfx.quadro(Vfx.COLUNA, Vector2(caixa.size.x * 1.9, a), cor, materia)
			_q.position = Vector2(caixa.get_center().x, -a * 0.5 + 4)
			_q.modulate.a = 0.4 if falso else 1.0
			_q.visible = false
			add_child(_q)
	if tipo == "raiz":
		_m = Vfx.quadro(Vfx.MARCA, Vector2(78, 24), Color(1, 0.3, 0.15), "fogo")
		_m.position.y = -2
		add_child(_m)

var _corpo: Sprite2D
static var _tc: ImageTexture
## Carta do Boto: branca, borda rosa e um losango no meio.
static func _carta() -> ImageTexture:
	if _tc == null:
		var i := Image.create(24, 34, false, Image.FORMAT_RGBA8)      # carta de baralho: borda escura, friso de ouro e um boto no naipe
		i.fill(Color(0.24, 0.04, 0.22))
		i.fill_rect(Rect2i(1, 1, 22, 32), Color(0.95, 0.76, 0.32))
		i.fill_rect(Rect2i(3, 3, 18, 28), Color(1.0, 0.96, 0.98))
		for y in 13:
			var w := 6 - absi(y - 6)
			i.fill_rect(Rect2i(12 - w, 11 + y, maxi(w * 2, 1), 1), Color(0.85, 0.12, 0.45))
		for q in [Vector2i(5, 5), Vector2i(17, 27)]:
			i.fill_rect(Rect2i(q.x, q.y, 2, 2), Color(0.85, 0.12, 0.45))
		_tc = ImageTexture.create_from_image(i)
	return _tc

func _rastro(img: String, n: int) -> void:
	_p = Vfx.particulas(img, cor, n, 0.45)
	_p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	_p.emission_rect_extents = Vector2(tam * 0.4, tam * 0.4)
	_p.initial_velocity_max = 34.0
	_p.gravity = Vector2(0, 160.0 if materia == "agua" else -60.0)
	_p.scale_amount_min = 0.4
	_p.scale_amount_max = 1.0 if img != "estrela" else 0.8
	add_child(_p)

## Leva o tempo e a forca do golpe para o desenho.
func _process(_d: float) -> void:
	if _m:
		var c := clampf(t / (voo if tipo == "bola" else espera), 0, 1)
		_m.visible = t < (voo if tipo == "bola" else espera)
		Vfx.poe(_m, "k", c)
		Vfx.poe(_m, "t", t)
	if _q == null:
		return
	if cor != _cor:
		_cor = cor
		Vfx.pinta(_q, cor, materia)
		if _p:
			_p.color = cor
	Vfx.poe(_q, "t", t)
	if _corpo:
		_corpo.rotation = t * (3.0 if forma == "pedra" else 11.0) * (1.0 if vel.x >= 0.0 else -1.0)
		if forma == "carta":
			_corpo.scale.x = 0.35 + 0.65 * absf(cos(t * 9.0))
	match tipo:
		"coluna":
			_q.visible = t >= espera
			var k := smoothstep(0.0, 0.10, t - espera)
			Vfx.poe(_q, "k", k)
			Vfx.poe(_q, "forca", 1.0 - clampf((t - espera - dur) / 0.25, 0, 1))
		"bola":
			_q.rotation = vel.angle()
			_q.position = -vel.normalized() * tam * 2.16
			Vfx.poe(_q, "forca", minf((t + 0.02) / 0.08, 1.0))
		"onda":
			Vfx.poe(_q, "k", minf(t / 0.10, 1.0))
			Vfx.poe(_q, "forca", clampf((dur - t) / 0.25, 0, 1))
		"perfura":
			Vfx.poe(_q, "forca", clampf((0.75 - t) / 0.2, 0, 1))

func _physics_process(d: float) -> void:
	t += d
	queue_redraw()
	call("_p_" + tipo, d)

func _p_raiz(d: float) -> void:
	if t < espera:
		return
	if t - d < espera:
		Som.toca("raiz", -5.0)
		Efeito.solta(get_parent(), position, "poeira", {"tam": 64.0, "dur": 0.4})
		Vfx.jorro(get_parent(), position, "folha", Color(0.45, 0.6, 0.25), 7, 260.0, {"abre": 50.0, "vida": 0.8, "g": 520.0, "soma": false, "gira": 360.0})
		Vfx.jorro(get_parent(), position, "brasa", Color(0.34, 0.27, 0.2), 10, 430.0, {"dir": Vector2.UP, "abre": 34.0, "vida": 0.7, "g": 1100.0, "tam": 1.8, "soma": false, "ext": Vector2(18, 2)})
	var q := (t - espera) / 0.16      # brota com repique
	var k := (1.0 + 0.16 * sin(clampf((q - 0.6) * 2.5, 0.0, 1.0) * PI)) * minf(q / 0.6, 1.0) * (1.0 - clampf((t - espera - 0.55) / 0.25, 0, 1))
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
		if materia == "agua":
			Vfx.espirro(get_parent(), position, 0.9)
		else:
			Vfx.jorro(get_parent(), position, "brasa", cor, 14, caixa.size.y * 2.2, {"abre": 22.0, "vida": 0.6, "g": 260.0, "ext": Vector2(caixa.size.x * 0.4, 3)})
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
	if materia == "agua":
		Vfx.espirro(get_parent(), position, 0.4)
	if materia == "fogo" and marca.is_finite():      # a brasa que cai levanta labareda
		Vfx.jorro(get_parent(), position, "brasa", cor, 16, 240.0, {"dir": Vector2.UP, "abre": 28.0, "vida": 0.55, "g": -120.0, "tam": 1.5, "ext": Vector2(10, 2)})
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
	if g != 0.0:      # salta em arco
		vel.y += g * d
		position.y += vel.y * d
		spr.rotation = clampf(atan2(vel.y, absf(vel.x) + 160.0), -1.1, 1.1) * s
		if t - d < espera or vel.y > 0.0 and t > espera + dur - 0.12 and t - d <= espera + dur - 0.12:
			Vfx.espirro(get_parent(), position, 0.8)
	position.x += vel.x * d
	if fmod(t, 0.09) < d and g == 0.0:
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
		"bola":      # bolha: pelicula transparente que treme, com brilho no alto
			if forma == "bolha":
				var pb := PackedVector2Array()
				for i in 21:
					var an := i / 20.0 * TAU
					pb.append((Vector2(cos(an), sin(an)) * (tam * 1.25 + sin(an * 3.0 + t * 9.0) * 1.8)).snapped(Vector2.ONE))
				draw_colored_polygon(pb.slice(0, 20), Color(cor, 0.16))
				draw_polyline(pb, Color(cor.lerp(Color.WHITE, 0.45), 0.9), 2.0)
				draw_arc(Vector2.ZERO, tam * 0.9, -2.6, -1.7, 6, Color(1, 1, 1, 0.95), 3.0)
				draw_rect(Rect2(tam * 0.45, tam * 0.35, 3, 3), Color(1, 1, 1, 0.8))
		"choque":
			for k in 4:
				var pts := PackedVector2Array()
				for i in int(caixa.size.x / 12.0) + 1:
					pts.append(Vector2(caixa.position.x + i * 12.0, -randf() * 22.0 + 6.0))
				draw_polyline(pts, Color(cor.lerp(Color.WHITE, 0.4), 0.9), 2.0)
		"pegada":      # pe descalco em brasa: calcanhar atras, dedos na frente (vel.x)
			if t < espera:
				return
			var f := minf((t - espera) / 0.12, 1.0) * clampf((espera + dur - t) / 0.5, 0, 1)
			var s := signf(vel.x)
			# sola vista de lado e meio de cima: calcanhar, arco estreito, planta larga e cinco dedos
			for cam in [[1.0, Color(0.55, 0.16, 0.05, f * 0.85), 2.0], [1.0, Color(1, 0.5, 0.15, f), 0.0], [0.62, Color(1, 0.88, 0.5, f * 0.9), 0.0]]:
				draw_set_transform(Vector2(0, -4), 0.0, Vector2(s, 0.46))
				draw_circle(Vector2(-13, 0), 7.0 * cam[0] + cam[2], cam[1])
				draw_rect(Rect2(-13, -4.0 * cam[0] + 1.0, 20, 8.0 * cam[0]), cam[1])
				draw_circle(Vector2(8, 0), 9.0 * cam[0] + cam[2], cam[1])
				for i in 5:
					draw_circle(Vector2(21.0 - absf(i - 1.2) * 1.6, -9.0 + i * 4.6), (3.4 - i * 0.35) * cam[0] + cam[2] * 0.6, cam[1])
			draw_set_transform(Vector2.ZERO)
