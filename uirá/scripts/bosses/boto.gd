class_name Boto
extends Chefe
## Chefao 05. Ilusao: copias, trocas de lugar e golpes de mentira. O corpo verdadeiro tem sombra, olhos rosados e faz barulho ao aparecer.
## Fase 2: a forma monstruosa, com investidas e garras.

const ROSA := Color(1.0, 0.5, 0.85)

func _init() -> void:
	vida_total = 1950.0
	post_total = 165.0
	alto = 70.0
	exposto = 1.2
	materia = "magia"
	margem = 46.0
	dorso = Color(0.42, 0.25, 0.55)

func _ready() -> void:
	cor_luz = ROSA
	forca_luz = 0.28
	if clone:
		monta("boto" if fase == 1 else "botof", Vector2(36, 110), Vector2(52, 128), -100, 0.0)
		spr.material.set_shader_parameter("tinta", Color(0.42, 0.42, 0.72, 0.32))
		spr.modulate.a = 0.88
	else:
		monta("boto", Vector2(40, 124), Vector2(56, 134), -110, 44.0)
		_olhos()

## Pisos do salao entre os dois fossos: [x0, x1].
func _pisos() -> Array:
	var f: Array = []
	for n in mundo.objetos.get_children():
		if n is Objeto and n.o.t == "agua" and n.o.get("id", "") == "fosso":
			f.append([n.global_position.x, n.global_position.x + n.o.w * 32.0])
	f.sort_custom(func(a, b): return a[0] < b[0])
	var s: Array = []
	var x := esq
	for q in f:
		s.append([x, q[0]])
		x = q[1]
	s.append([x, dir])
	return s

func _piso(x: float) -> Array:
	var m := INF
	var r: Array = [esq, dir]
	for p in _pisos():
		var dist := maxf(maxf(p[0] - x, x - p[1]), 0.0)
		if dist < m:
			m = dist
			r = p
	return r

## Leva x para cima do piso mais proximo.
func _firme(x: float, folga := 0.0) -> float:
	folga = folga if folga > 0.0 else (34.0 if fase == 1 else 58.0)
	var p := _piso(x)
	return clampf(x, maxf(p[0] + folga, esq + margem), minf(p[1] - folga, dir - margem))

func _longe() -> bool:
	return _piso(alvo.global_position.x) != _piso(global_position.x)

func _move(d: float) -> void:
	super._move(d)
	if estado == "fundo":
		return
	if is_on_floor() and global_position.y < chao_y + 6.0:
		var q := largura()      # os dois pes no piso, nunca sobre o fosso
		var p := _piso(global_position.x)
		if q.is_empty() or q[3] - q[2] > p[1] - p[0]:
			q = [0, 0, -30, 30]
		var x := _firme(global_position.x, 24.0)
		global_position.x = move_toward(x, clampf(x, p[0] - minf(q[2], -24.0), p[1] - maxf(q[3], 24.0)), 700.0 * d)
	elif global_position.y > chao_y + 10.0:      # nunca fica preso no fosso
		global_position = Vector2(_firme(global_position.x), chao_y - 2.0)
		velocity = Vector2.ZERO
		reset_physics_interpolation()

func _olhos() -> void:
	var h := Util.halo(Color(1, 0.45, 0.85, 0.3), 40)
	h.position = Vector2(16, -124 if fase == 1 else -172)
	h.name = "Olhos"
	spr.add_child(h)

## Nuvem rosada de quem some ou aparece.
func _nuvem(onde: Vector2) -> void:
	Vfx.jorro(get_parent(), onde, "fumaca", Color(1, 0.6, 0.88, 0.7), 12, 120.0, {"vida": 0.6, "freio": 130.0, "ext": Vector2(20, 44)})
	Vfx.jorro(get_parent(), onde, "estrela", ROSA, 9, 220.0, {"vida": 0.7, "freio": 160.0, "ext": Vector2(16, 40)})
	var a := _agua()
	if a and not clone:
		a.toca(onde.x, 190.0, 2)

func comeca() -> void:
	if fase == 2 and spr.sprite_frames.has_animation("reverencia"):
		veste("botof")
		_olhos()
		alto = 96.0
		area.get_child(0).shape.size = Vector2(84, 180)
		area.get_child(0).position.y = -92.0
		Efeito.solta(get_parent(), centro(), "anel", {"tam": 220.0, "cor": ROSA, "dur": 0.6})
	super.comeca()

func _opcoes() -> Array:
	if _longe():      # o salao tem fossos: para alcancar Uira ele troca de piso
		if fase == 1:
			return [["troca", "chute", "cansa"], ["cartas", "cansa_curto"], ["troca", "rodopio", "cansa"], ["mascaras", "cansa"], ["engano", "cansa"]]
		return [["salto", "garras", "cansa"], ["fundo", "cansa"], ["cartas", "salto", "cansa"], ["mascaras", "salto", "cansa"], ["fundo", "garras", "cansa"]]
	if fase == 1:
		return [["chute", "cansa"], ["mascaras", "cansa"], ["cartas", "cansa_curto"], ["engano", "cansa"], ["rodopio", "cansa"], ["troca", "chute", "cansa"], ["troca", "cartas", "cansa_curto"]]
	return [["garras", "cansa"], ["investida", "investida", "cansa"], ["mascaras", "investida", "cansa"], ["salto", "garras", "cansa"], ["troca", "garras", "cansa"], ["salto", "salto", "cansa"], ["cartas", "investida", "cansa"], ["fundo", "cansa"], ["fundo", "garras", "cansa"]]

func _resposta() -> Array:
	return ["troca", "chute", "cansa"] if fase == 1 else ["salto", "cansa"]

## Quem insiste em bater enquanto ele pensa encontra so a nuvem: ele troca de lugar e responde.
func _por_cima(_de: Node2D) -> bool:
	pisoes = pisoes + 1 if t_pisao > 0 else 1
	t_pisao = 1.2
	if estado == "pensa" and pisoes >= 2:
		pisoes = 0
		fila = ["chute" if fase == 1 else "garras", "cansa"]
		muda("troca")
	return false

## Rodopio de baile: gira pelo salao levantando agua. Um passo para tras ou um salto resolve.
func _e_rodopio(d: float) -> void:
	var pr := 0.55
	if te < pr:
		_para(d)
		anim("conjura_prep")
		if _comecou(d):
			_olha()
			_aviso(ROSA)
		return
	if te < pr + 0.85:
		anim("gira", 1.4)
		if _passou(pr, d) or _passou(pr + 0.5, d):
			bateu = false
			Som.toca("corte", 0.0, 1.1)
			Efeito.solta(self, Vector2(0, -60), "arco", {"lado": lado, "tam": 92.0, "ang": -0.8, "cor": ROSA, "dur": 0.3})
		velocity.x = lado * 370.0
		_risca(d, Color(1, 0.55, 0.85, 0.3))
		if fmod(te, 0.08) < d:
			Vfx.jorro(get_parent(), global_position + Vector2(0, -16), "gota", Color(1, 0.8, 0.96), 4, 260.0, {"dir": Vector2(-lado * 0.4, -1), "abre": 50.0, "g": 700.0, "vida": 0.6, "ext": Vector2(26, 2)})
		_bate([-40, -78, 80, 70], 17.0)
		if absf(_firme(global_position.x + lado * 14.0) - global_position.x) < 4.0:
			te = pr + 0.85
	else:
		_para(d, 1700)
		anim("reverencia")
		if te > pr + 1.2:
			_fim()

func _e_transforma(d: float) -> void:
	if _no_ar():
		return
	_para(d)
	anim("ruge")

func _e_purifica(d: float) -> void:
	if fase == 2 and not spr.sprite_frames.has_animation("reverencia"):
		if _no_ar():
			te = 0.0
			return
		veste("boto")
		alto = 70.0
	super._e_purifica(d)

func _e_livre(d: float) -> void:
	super._e_livre(d)

func _e_chute(d: float) -> void:
	var k := rapido()
	if passo == 0:
		_olha()
		anim("anda", 3.6)
		velocity.x = lado * 230.0
		if absf(alvo.global_position.x - global_position.x) < 190 or te > 0.9 or te > 0.1 and absf(get_position_delta().x) < 0.5:      # chegou, cansou de andar ou parou na beira do fosso
			passo = 1
			te = 0.0
		return
	var pr := 0.5 * k
	if te < pr:
		_para(d)
		anim("golpe_prep")
		if _comecou(d):
			_olha()
			_aviso(ROSA)
		return
	if _passou(pr, d):
		velocity.x = lado * 560
		Som.toca("corte", 0.0, 0.9)
		Efeito.solta(self, Vector2(lado * 24, -86), "arco", {"lado": lado, "tam": 104.0, "ang": -1.3, "cor": ROSA, "dur": 0.24})
	_para(d, 1500)
	anim("golpe")
	if te < pr + 0.24:
		_bate([0, -120, 120, 90], 22.0)
	if te > pr + 0.55:
		_fim()

## Troca de lugar: some numa nuvem e volta do outro lado. O anel rosado mostra onde.
func _e_troca(d: float) -> void:
	velocity.x = 0
	if te < 0.3:
		anim("estala")
		some(te / 0.3)
		return
	if _passou(0.3, d):
		area.collision_layer = 0
		Som.toca("clone", -2.0)
		_nuvem(centro())
		var s := _lado_livre()
		var x := _firme(alvo.global_position.x + s * randf_range(150, 230))
		if absf(x - alvo.global_position.x) < 90.0:
			x = _firme(alvo.global_position.x - s * randf_range(150, 230))
		global_position.x = x
		reset_physics_interpolation()
		Efeito.solta(get_parent(), centro(), "anel", {"tam": 90.0, "cor": ROSA, "dur": 0.55})
		_nuvem(centro())
	anim("gira" if fase == 1 and not clone and spr.sprite_frames.has_animation("gira") else "estala")
	some(clampf(1.0 - (te - 0.65) / 0.25, 0, 1))
	_olha()
	if te > 0.95:
		some(0.0)
		area.collision_layer = Combate.C_FERIDO_INIMIGO
		_fim()

## Golpe de mentira: faz uma reverencia, some e chuta pelas costas.
func _e_engano(d: float) -> void:
	velocity.x = 0
	if passo == 0:
		anim("reverencia")
		if te > 0.8:
			passo = 1
			te = 0.0
			area.collision_layer = 0
			Som.toca("clone")
			_nuvem(centro())
	elif passo == 1:
		some(clampf(te / 0.15, 0, 1))
		if _passou(0.3, d):
			var x: float = alvo.global_position.x - alvo.lado * 130.0
			if absf(_firme(x) - x) > 30.0:
				x = alvo.global_position.x + alvo.lado * 130.0
			x = _firme(x)
			global_position.x = x
			reset_physics_interpolation()
			_olha()
			Efeito.solta(get_parent(), centro(), "anel", {"tam": 80.0, "cor": ROSA, "dur": 0.5})
			_nuvem(centro())
			Som.toca("voz", 6.0, 1.6)
		if te > 0.6:
			some(0.0)
			area.collision_layer = Combate.C_FERIDO_INIMIGO
			passo = 2
			te = 0.0
			_aviso(ROSA)
	else:
		if te < 0.42:
			anim("golpe_prep")
			return
		if _passou(0.42, d):
			velocity.x = lado * 420
			Som.toca("corte")
			Efeito.solta(self, Vector2(lado * 24, -86), "arco", {"lado": lado, "tam": 104.0, "ang": -1.3, "cor": ROSA, "dur": 0.24})
		_para(d, 1400)
		anim("golpe")
		if te < 0.62:
			_bate([0, -120, 120, 90], 22.0)
		if te > 0.95:
			_fim()

## Cinco cartas de luz, duas delas de mentira (transparentes).
func _e_cartas(d: float) -> void:
	_para(d)
	_olha()
	var n := 4 if fase == 1 else 6
	if fase == 1:
		anim("conjura_prep" if te < 0.55 else "conjura")
	else:
		anim("garra_prep" if te < 0.55 else "garra1")
	for i in n:
		if _passou(0.55 + i * 0.3, d):
			var v: Vector2 = (alvo.centro() - centro()).normalized().rotated((i - n * 0.5) * 0.1) * 285.0
			tiro("bola", centro() + Vector2(lado * 50, -10), v, 11.0, {"cor": ROSA, "tam": 11.0, "dur": 2.0, "forma": "carta", "falso": i % 2 == 1 and i != 0})
			Som.toca("tiro", -6.0, 1.2)
	if te > 0.8 + n * 0.3:
		_fim()

func _e_mascaras(d: float) -> void:
	velocity.x = 0
	anim("estala")
	if te < 0.55:
		return
	if _passou(0.55, d):
		Som.toca("clone", 2.0)
		var onde: Array = [-1.0, 0.0, 1.0]
		onde.shuffle()
		var bd := 50.0 if fase == 1 else 108.0      # de bracos abertos ele ocupa mais
		var ps := _pisos()      # um mascarado em cada piso do salao
		var xs: Array = onde.map(func(k):
			var p: Array = ps[int(k) + 1] if ps.size() == 3 else [esq + (k + 1.0) * (dir - esq) / 3.0, esq + (k + 2.0) * (dir - esq) / 3.0]
			var b := minf(bd, (p[1] - p[0]) * 0.5)
			var q := clampf(alvo.global_position.x + k * 200.0, p[0] + b, p[1] - b)
			return p[1] - b if absf(q - alvo.global_position.x) < 80.0 and p[1] - b - alvo.global_position.x > 80.0 else (p[0] + b if absf(q - alvo.global_position.x) < 80.0 else q))
		for i in xs.size():      # piso curto com Uira no meio: esse mascarado surge noutro piso, longe dela e dos outros
			if absf(xs[i] - alvo.global_position.x) >= 80.0:
				continue
			var melhor := -1.0
			var onde_x: float = xs[i]
			for p in ps:
				var b := minf(bd, (p[1] - p[0]) * 0.5)
				for q in [p[0] + b, (p[0] + p[1]) * 0.5, p[1] - b]:
					var folga := absf(q - alvo.global_position.x)
					for j in xs.size():
						if j != i:
							folga = minf(folga, absf(q - xs[j]))
					if minf(folga, 160.0) > melhor:
						melhor = minf(folga, 160.0)
						onde_x = q
			xs[i] = onde_x
		global_position.x = xs[0]
		reset_physics_interpolation()
		_olha()
		for i in [1, 2]:
			var c := Boto.new()
			c.clone = true
			c.fase = fase
			c.alvo = alvo
			c.mundo = mundo
			c.esq = esq
			c.dir = dir
			c.chao_y = chao_y
			c.z_index = 9      # acima da agua: copia nao tem reflexo nem faz onda
			c.position = Vector2(xs[i], global_position.y)
			get_parent().add_child(c)
			c._olha()
			c.muda("copia")
		for x in xs:
			_nuvem(Vector2(x, chao_y - 60))
		Som.toca("voz", 5.0, 1.5)
	if te > 1.35:
		if fase == 2:
			_fim()
			return
		passo = 1
		muda("chute")

## Copia: espera e ataca com um golpe fraco; some ao ser tocada.
func _e_copia(d: float) -> void:
	_para(d)
	_olha()
	anim("estala")
	if te > 0.8 + 0.5 * randf():
		passo = 1
		fila = ["some"]
		muda("chute" if fase == 1 else "garras")

func _e_garras(d: float) -> void:
	var k := rapido()
	if passo == 0:
		_olha()
		anim("corre" if spr.sprite_frames.has_animation("corre") else "anda", 1.1)
		velocity.x = lado * 300.0
		if absf(alvo.global_position.x - global_position.x) < 150 or te > 1.0 or te > 0.1 and absf(get_position_delta().x) < 0.5:
			passo = 1
			te = 0.0
		return
	var pr := 0.62 * k
	var t2 := pr + 0.46 * k
	_para(d, 1600)
	if te < pr:
		anim("garra_prep")
		if _comecou(d) and not clone:
			_aviso(ROSA)
	elif te < t2:
		if _passou(pr, d):
			velocity.x = lado * 380
			Som.toca("garra", 2.0)
			Efeito.solta(self, Vector2(lado * 20, -88), "garra", {"lado": lado, "tam": 124.0, "ang": -1.7, "cor": ROSA, "dur": 0.22})
		anim("garra1")
		if te < pr + 0.16:
			_bate([4, -150, 145, 120], 21.0)
	else:
		if _passou(t2, d):
			_olha()
			bateu = false
			velocity.x = lado * 340
			Som.toca("garra", 2.0, 0.85)
			Efeito.solta(self, Vector2(lado * 20, -100), "garra", {"lado": lado, "tam": 134.0, "ang": -0.9, "cor": Color(1, 0.7, 0.95), "dur": 0.22})
		anim("garra2")
		if te < t2 + 0.16:
			_bate([4, -180, 135, 160], 22.0)
		if te > t2 + 0.45:
			_fim()

var _vx := 0.0
func _e_investida(d: float) -> void:
	var pr := 0.62 * rapido() + 0.1
	if te < pr:
		_para(d)
		anim("investe_prep")
		if _comecou(d):
			_olha()
			_aviso(ROSA)
		return
	if _passou(pr, d):
		_vx = (_firme(global_position.x + lado * 300.0) - global_position.x) / 0.47
		velocity = Vector2(_vx, -350)
		Som.toca("onda", 0.0, 1.2)
	anim("investe")
	velocity.x = _vx
	_risca(d, Color(1, 0.5, 0.85, 0.45))
	_bate([-60, -110, 140, 84], 23.0)
	if te > pr + 0.2 and is_on_floor():
		mundo.treme(5.0)
		Vfx.espirro(get_parent(), global_position + Vector2(0, -14), 1.8)
		velocity.x = lado * 160
		_fim()

func _e_salto(d: float) -> void:
	if passo == 0:
		_para(d)
		anim("investe_prep")
		if _comecou(d):
			_aviso(ROSA)
		if te > 0.45:
			passo = 1
			te = 0.0
			velocity = Vector2(clampf((_firme(alvo.global_position.x) - global_position.x) / 0.907, -720, 720), -680)
			Som.toca("investida")
	elif passo == 1:
		anim("salta" if velocity.y < 60.0 else "cai")
		if is_on_floor() and te > 0.2:
			passo = 2
			te = 0.0
			velocity.x = 0
			mundo.treme(9.0)
			Som.toca("impacto")
			Vfx.impacto(get_parent(), global_position, ROSA, 1.4, "magia")
			Vfx.espirro(get_parent(), global_position + Vector2(0, -14), 2.2)
			for s in [-1.0, 1.0]:
				tiro("onda", global_position + Vector2(s * 50, 0), Vector2(s * 340, 0), 15.0, {"cor": ROSA, "tam": 40.0, "dur": 0.9})
	else:
		anim("pousa")
		if te < 0.12:
			_bate([-60, -120, 130, 120], 23.0)
		if te > 0.45:
			_fim()

## Mergulha no fosso mais perto, corre por baixo do salao e salta do fosso vizinho a Uira.
var _xf := 0.0
func _fosso(x: float) -> float:
	var m := INF
	var r := global_position.x
	var ps := _pisos()
	for i in ps.size() - 1:
		var c: float = (ps[i][1] + ps[i + 1][0]) * 0.5
		if absf(c - x) < m:
			m = absf(c - x)
			r = c
	return r

func _e_fundo(d: float) -> void:
	if _pisos().size() < 2:
		super._e_fundo(d)
		return
	var a := _agua()
	var topo := chao_y - 10.0
	match passo:
		0:
			_para(d)
			anim("investe_prep")
			if _comecou(d):
				_xf = _fosso(global_position.x)
				lado = signf(_xf - global_position.x)
				_aviso(ROSA)
			if te > 0.45:
				passo = 1
				te = 0.0
				velocity = Vector2((_xf - global_position.x) / 0.62, -465)
				Som.toca("investida")
		1:      # salto para dentro do fosso
			anim("investe")
			if te > 0.62:
				_afunda(true)
				Som.toca("onda", 2.0, 0.8)
				Vfx.espirro(get_parent(), Vector2(_xf, topo), 2.4)
				if a: a.toca(_xf, -340.0, 4)
				area.collision_layer = 0
				some(1.0)
				flutua = true
				collision_mask = 0
				velocity = Vector2.ZERO
				global_position = Vector2(_xf, chao_y)
				_xf = _fosso(alvo.global_position.x)
				passo = 2
				te = 0.0
		2:      # so a esteira aparece
			var dx := _xf - global_position.x
			velocity = Vector2(clampf(dx * 5.0, -520.0, 520.0), 0)
			if a: a.toca(global_position.x, 50.0, 1)
			if fmod(te, 0.05) < d:
				Vfx.jorro(get_parent(), Vector2(global_position.x, topo), "gota", Color(1, 0.85, 0.97), 3, 130.0, {"abre": 40.0, "g": 720.0, "vida": 0.45, "ext": Vector2(26, 2)})
			if absf(dx) < 20.0 and te > 0.35:
				passo = 3
				te = 0.0
				global_position.x = _xf
				Som.toca("alerta", -4.0)
				Efeito.solta(get_parent(), Vector2(_xf, topo - 26.0), "alerta", {"tam": 32.0, "cor": ROSA})
		3:
			velocity = Vector2.ZERO
			if a: a.toca(_xf + randf_range(-60, 60), randf_range(20.0, 120.0), 1)
			if fmod(te, 0.06) < d:
				Vfx.jorro(get_parent(), Vector2(_xf, topo), "gota", Color(1, 0.85, 0.97), 5, 190.0, {"abre": 30.0, "g": 720.0, "vida": 0.5, "ext": Vector2(60, 2)})
			if te > 0.55:
				_sai_do_fundo()
				bateu = false
				var x := _firme(alvo.global_position.x)
				velocity = Vector2(clampf((x - global_position.x) / 0.8, -620, 620), -600)
				lado = signf(x - global_position.x)
				Som.toca("onda", 3.0, 1.25)
				mundo.treme(6.0)
				Vfx.espirro(get_parent(), Vector2(_xf, topo), 2.6)
				if a: a.toca(_xf, 420.0, 4)
				passo = 4
				te = 0.0
		4:
			anim("investe" if te < 0.45 else "cai")
			_bate([-50, -130, 120, 120], 21.0)
			if te > 0.2 and (is_on_floor() or global_position.y > chao_y):
				global_position = Vector2(_firme(global_position.x), minf(global_position.y, chao_y - 1.0))
				velocity = Vector2.ZERO
				mundo.treme(6.0)
				Vfx.espirro(get_parent(), global_position + Vector2(0, -12), 1.8)
				_fim()

func _sai_do_fundo() -> void:
	flutua = false
	collision_mask = Combate.C_TERRENO | Combate.C_BARREIRA
	_afunda(false)
	some(0.0)
	area.collision_layer = Combate.C_FERIDO_INIMIGO

func muda(e: String) -> void:
	if estado == "fundo" and flutua and e != "fundo":
		_sai_do_fundo()
		global_position = Vector2(_firme(global_position.x), chao_y - 2.0)
	super.muda(e)
