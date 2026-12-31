class_name Boitata
extends Chefe
## Chefao 03. Cobra-grande de fogo. Rasteja em S com o pescoco erguido, como naja; vira de frente para a tela; recolhe o pescoco antes do bote.
## As escamas aparam quase tudo; o nucleo aparece quando ela deita a cabeca, cansada. Fase 2: fogo azul. O corpo esta em serpente.gd.

const NUCA := 34.0        # da nuca ao meio da cabeca
var corpo: Serpente
var nucleo: Sprite2D
var brasas: CPUParticles2D
var centelhas: CPUParticles2D
var lingua: Line2D
var h := Vector3.ZERO     # meio da cabeca (x, altura, profundidade)
var hv := Vector3.ZERO
var psi := PI             # para onde o rosto aponta: 0 direita, PI/2 para a tela, PI esquerda
var psi_v := 0.0
var bico := 0.0           # inclinacao do focinho: positivo para baixo
var bico_quer := 0.0
var olha := -1.0
var fogo := Color(1.0, 0.5, 0.15)
var carga := -1.0
var de := Vector3.ZERO
var ate := Vector3.ZERO
var ponto := 0.0
var sentido := 1.0
var preso := false        # a cabeca esta num golpe: nao segue a mola

func _init() -> void:
	vida_total = 1200.0
	post_total = 160.0
	alto = 0.0
	flutua = true

func _ready() -> void:
	cor_luz = Color(1.0, 0.55, 0.2)
	monta("boitata", Vector2(20, 20), Vector2(112, 92), 0, 0.0)
	collision_mask = 0
	area.get_child(0).position = Vector2.ZERO
	nucleo = Util.halo(Color(1, 0.95, 0.6, 0.0), 120)
	add_child(nucleo)
	brasas = Vfx.brasas(fogo, 18, Vector2(26, 20))
	add_child(brasas)
	lingua = Line2D.new()
	lingua.width = 3.0
	lingua.show_behind_parent = true
	lingua.default_color = Color(0.95, 0.25, 0.15)
	lingua.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	add_child(lingua)
	h = Vector3(global_position.x, 150, 0)
	_corpo.call_deferred()
	muda("espera")

func _corpo() -> void:
	corpo = Serpente.new()
	corpo.chao = chao_y
	corpo.lim = Vector2(esq + 24.0, dir - 24.0)
	corpo.tex = load("res://assets/environments/boitata_corpo%s.png" % ("x" if Jogo.feito("boitata") else ""))
	get_parent().add_child(corpo)
	centelhas = Vfx.brasas(fogo, 34, Vector2(6, 6))
	centelhas.z_index = 5
	get_parent().add_child(centelhas)
	spr.material.set_shader_parameter("chao", chao_y)
	corpo.g = Vector3(clampf(global_position.x, esq + 180, dir - 180), 0, 40)
	h = corpo.g + Vector3(-30, 150, 0)
	corpo.enrola()

func _exit_tree() -> void:
	for n in [corpo, centelhas]:
		if is_instance_valid(n):
			n.queue_free()

func anim(n: String, v := 1.0) -> void:
	var calma := estado == "livre" or estado == "purifica" and te > 0.6
	var q := minf(psi, PI - psi)
	var a := "cabeca"
	if q > 0.34:      # virando: tres quartos, quase de frente, de frente
		a = "vira%d%s" % [1 if q < 0.80 else (2 if q < 1.25 else 3), "x" if calma else ""]
	elif calma:
		a = "cabecax"
	elif n in ["boca", "ruge"]:
		a = "boca" if spr.animation == "boca" or spr.animation == "abre" and not spr.is_playing() else "abre"
	elif n in ["dor", "cansado"]:
		a = "cansa"
	elif spr.animation in ["boca", "abre"] or spr.animation == "fecha" and spr.is_playing():
		a = "fecha"
	super.anim(a, v)

func centro() -> Vector2:
	return global_position

func _olha() -> void:
	var dx := alvo.global_position.x - h.x
	if absf(dx) > 24.0:
		olha = signf(dx)

func _dir() -> Vector3:
	return Vector3(cos(psi) * cos(bico), -sin(bico), sin(psi) * cos(bico))

## Leva a cabeca com peso e sem tranco (mola sem repique). dx: a frente da base, no sentido do olhar.
func cabeca(dx: float, alt: float, d: float, w := 6.0, balanca := 1.0) -> void:
	var m := mundo.relogio as float
	var q := Vector3(corpo.g.x + olha * dx + sin(m * 1.7) * 20.0 * balanca, alt + sin(m * 2.6 + 0.8) * 9.0 * balanca, sin(m * 1.25) * 22.0 * balanca)
	_mola(q, d, w)

func _mola(q: Vector3, d: float, w: float) -> void:
	hv += ((q - h) * w * w - hv * 2.0 * w) * d
	h += hv * d

func _mira() -> void:
	var q: Vector2 = alvo.centro() - global_position
	bico_quer = clampf(atan2(q.y, maxf(absf(q.x), 40.0)), -0.5, 1.0)

func _physics_process(d: float) -> void:
	if not is_instance_valid(corpo):
		return
	bico_quer = 0.12
	preso = false
	super._physics_process(d)
	var ex := estado in ["cansa", "cansa_curto", "tonto"]
	# o rosto vira com arranque e freio suaves
	var quer := 0.0 if olha > 0.0 else PI
	psi_v += ((quer - psi) * 190.0 - psi_v * 25.0) * d
	psi = clampf(psi + psi_v * d, 0.0, PI)
	lado = 1.0 if psi < PI * 0.5 else -1.0
	bico = lerpf(bico, bico_quer, 1.0 - exp(-12.0 * d))
	global_position = Vector2(h.x, chao_y - h.y)
	corpo.nuca = h - _dir() * NUCA - Vector3(0, 21, 0)
	corpo.nuca_dir = _dir()
	corpo.psi = psi
	corpo.puxa()
	corpo.passo(d)
	nucleo.modulate.a = move_toward(nucleo.modulate.a, 0.26 + 0.10 * sin(te * 9.0) if ex and te > 0.4 else 0.0, d * 3.0)
	centelhas.position = Vector2(0, chao_y) + Serpente.tela(corpo.p[randi() % maxi(corpo.p.size() * 2 / 3, 1)])
	centelhas.emitting = centelhas.position.y < chao_y
	brasas.emitting = spr.visible and h.y > 0.0
	var mt: ShaderMaterial = corpo.material
	mt.set_shader_parameter("branco", branco)
	mt.set_shader_parameter("carga", carga)
	mt.set_shader_parameter("tom", spr.modulate)
	mt.set_shader_parameter("brilho", 0.45 if estado in ["serpenteia", "explosao"] else 0.0)
	mt.set_shader_parameter("fogo", fogo)
	carga = -1.0
	_lingua()

func _lingua() -> void:
	var k := fmod(mundo.relogio as float, 1.9)
	var q := minf(psi, PI - psi)
	lingua.visible = k < 0.34 and q < 0.3 and spr.animation == "cabeca" and h.y > 20.0
	if lingua.visible:
		var c := sin(k / 0.34 * PI) * 30.0
		var o := sin(k * 48.0) * 5.0
		var b := Vector2(54, 24)
		lingua.points = PackedVector2Array([b, b + Vector2(c * 0.7, o * 0.5), b + Vector2(c, o - 5), b + Vector2(c * 0.7, o * 0.5), b + Vector2(c, o + 5)])
		lingua.scale = Vector2(lado, 1)
		lingua.rotation = bico * lado
		lingua.position = spr.position

func _process(_d: float) -> void:
	spr.scale = Vector2(lado, 1)
	spr.rotation = bico * lado * absf(cos(psi))
	spr.position.y = h.z * Serpente.CAM

func _move(_d: float) -> void:
	h.x = clampf(h.x, esq + 76, dir - 76)      # focinho e chifres dentro do salao
	if estado != "enterra":
		h.y = maxf(h.y, 40.0)
		corpo.g.x = clampf(corpo.g.x, esq + 60, dir - 60)

func _carrega(k: float) -> void:
	carga = clampf(k, 0.0, 1.0) * 1.1

## Rasteja ate x. Devolve quanto falta.
func vai(x: float, v: float, d: float) -> float:
	x = clampf(x, esq + 110, dir - 110)
	var dx: float = x - corpo.g.x
	if absf(dx) > 26.0:
		sentido = signf(dx)
		corpo.rasteja(sentido, v, d)
	elif absf(corpo.g.z) > 26.0 or absf(sin(corpo.teta)) > 0.75:      # termina a curva antes de parar
		corpo.rasteja(1.0 if cos(corpo.teta) > 0.0 else -1.0, v * 0.6, d, 0.3)
	return absf(dx)

## Fica a uma distancia de bote, do lado em que ja esta; troca de lado se a parede aperta.
func _ronda(d: float, v: float, longe := 300.0) -> float:
	var ax := alvo.global_position.x
	var s := signf(corpo.g.x - ax) if corpo.g.x != ax else 1.0
	if (ax + s * longe) > dir - 90.0 or (ax + s * longe) < esq + 90.0:
		s = _lado_livre()
	_olha()
	return vai(ax + s * (longe + sin(mundo.relogio * 0.9) * 70.0), v, d)

func _e_espera(d: float) -> void:
	anim("parado")
	_olha()
	cabeca(20, 165, d, 3.0)

func _e_transforma(d: float) -> void:
	_olha()
	anim("ruge")
	bico_quer = -0.45
	cabeca(0, 235, d, 5.0, 0.4)
	h.x += sin(te * 60.0) * 1.6

func _e_pensa(d: float) -> void:
	_ronda(d, 250.0 if fase == 1 else 320.0)
	cabeca(46, 158, d, 5.0)
	anim("parado")
	if alvo.estado == "morto" or te < (1.1 if fase == 1 else 0.75):
		return
	if fila.is_empty():
		_planeja()
	_proximo()

func _resposta() -> Array:
	return ["explosao", "cansa"]

func _opcoes() -> Array:
	if fase == 1:
		return [["rajada", "cansa_curto"], ["bote", "cansa"], ["serpenteia", "cansa"], ["explosao", "cansa"], ["brasas", "cansa_curto"], ["enterra", "cansa"]]
	return [["bote", "bote", "cansa"], ["rajada", "serpenteia", "cansa"], ["serpenteia", "bote", "cansa"], ["explosao", "enterra", "cansa"], ["brasas", "enterra", "cansa"], ["enterra", "explosao", "cansa"], ["brasas", "rajada", "cansa"]]

func comeca() -> void:
	if fase == 2 and fogo.r > 0.9:      # fogo espiritual
		fogo = Color(0.35, 0.75, 1.0)
		veste("boitata2")
		corpo.tex = load("res://assets/environments/boitata_corpo2.png")
		brasas.color = fogo
		centelhas.color = fogo
		lingua.default_color = fogo
		spr.material.set_shader_parameter("chao", chao_y)
	super.comeca()

## Deita a cabeca no chao, arfando: e a hora de atacar.
func _deita(d: float, s: float) -> void:
	anim("cansado")
	bico_quer = 0.05
	cabeca(225, 46.0 + sin(te * 3.4) * 3.0, d, 4.2, 0.0)
	if te > s:
		muda("pensa")

func _e_cansa(d: float) -> void:
	_deita(d, 2.6 if fase == 1 else 2.2)

func _e_cansa_curto(d: float) -> void:
	_deita(d, 1.8)

func _e_tonto(d: float) -> void:
	_deita(d, 3.0)
	if estado == "pensa":
		postura = 0.0

func _passa(_de: Node2D) -> float:
	return 1.3 if estado in ["cansa", "cansa_curto"] and te > 0.35 else 0.45

func _bola(v: Vector2, op := {}) -> void:
	var f := Vector2(cos(psi), 0).normalized().rotated(bico * lado)
	tiro("bola", global_position + f * 52.0, v, 14.0, {"cor": fogo, "tam": 13.0, "dur": 2.4}.merged(op, true))
	Efeito.solta(get_parent(), global_position + f * 60.0, "faisca", {"tam": 34.0, "cor": fogo, "dur": 0.2})
	hv.x -= f.x * 170.0      # coice

## Sopro: ergue-se, o brilho sobe pelo corpo e sai pela boca, mirando.
func _e_rajada(d: float) -> void:
	var n := 4 if fase == 1 else 6
	if _comecou(d):
		_aviso(fogo)
	_ronda(d, 210.0, 360.0)
	_mira()
	cabeca(30, 205, d, 6.0, 0.5)
	anim("parado" if te < 0.45 else "boca")
	if te < 0.8:
		_carrega(te / 0.75)
	for i in n:
		if _passou(0.8 + i * 0.34, d):
			Som.toca("fogo", -2.0)
			_bola((alvo.centro() - global_position).normalized() * 350.0)
	if te > 1.0 + n * 0.34:
		_fim()

## O bote: para, recolhe o pescoco em S e desfaz o S de uma vez. Depois fica esticada um instante e volta devagar.
func _e_bote(d: float) -> void:
	var pr := 0.52 * rapido() + 0.08
	if passo == 0:
		anim("parado")
		cabeca(40, 150, d, 6.0)
		var ax := alvo.global_position.x
		_ronda(d, 380.0, 270.0)
		if absf(ax - corpo.g.x) < 340.0 and absf(ax - corpo.g.x) > 170.0 and te > 0.2 or te > 1.2:
			passo = 1
			te = 0.0
			_olha()
			_aviso(fogo)
	elif passo == 1:
		_mira()
		anim("parado" if te < pr * 0.45 else "boca")
		_carrega(te / pr)
		cabeca(-64, 178, d, 10.0, 0.0)
		if te > pr:
			passo = 2
			te = 0.0
			bateu = false
			de = h
			var a: Vector2 = alvo.centro()
			var x := clampf(a.x + olha * 34.0, corpo.g.x - 470.0, corpo.g.x + 470.0)
			ate = Vector3(x, clampf(chao_y - a.y, 48.0, 190.0), -26.0)
			Som.toca("investida", 2.0, 0.9)
	elif passo == 2:
		anim("boca")
		_mira()
		var k := minf(te / 0.15, 1.0)
		h = de.lerp(ate, 1.0 - pow(1.0 - k, 2.4))
		hv = Vector3.ZERO
		_risca(d, Color(fogo, 0.4))
		_bate([-46, -46, 96, 92], 24.0)
		if k >= 1.0:
			passo = 3
			te = 0.0
			mundo.treme(4.0)
			Som.toca("impacto", -6.0)
			Vfx.jorro(get_parent(), global_position + Vector2(lado * 50, 10), "brasa", fogo, 16, 300.0, {"dir": Vector2(lado, -0.2), "abre": 40.0, "vida": 0.4})
	else:
		if te < 0.06:
			_bate([-46, -46, 96, 92], 24.0)
		anim("boca" if te < 0.12 else "parado")
		if te < 0.42:      # os dentes ficam presos onde bateram: a cabeca treme, puxa e so depois solta
			h.x = ate.x - olha * 7.0 * absf(sin(te * 26.0)) * minf(te * 5.0, 1.0)
			hv = Vector3.ZERO
		else:
			cabeca(60, 140, d, 5.0, 0.4)
		if te > 0.9:
			_fim()

## Rasante: vai para um canto, abaixa a cabeca e cruza a arena rastejando em S, deixando fogo no rastro.
func _e_serpenteia(d: float) -> void:
	if passo == 0:
		if _comecou(d):
			ponto = signf(corpo.g.x - alvo.global_position.x)
			_aviso(fogo)
		olha = ponto      # vai para o canto olhando para onde vai
		anim("parado")
		cabeca(70, 125, d, 6.0)
		if vai(dir if ponto > 0 else esq, 480.0, d) < 40.0 or te > 2.0:
			passo = 1
			te = 0.0
			olha = -ponto
			Som.toca("rugido", -2.0, 1.2)
	elif passo == 1:      # vira de frente para a tela, abaixa e brilha: e o aviso
		anim("boca")
		_carrega(te / 0.6)
		corpo.rasteja(-ponto, 260.0, d, 0.2)
		cabeca(120, 70, d, 7.0, 0.0)
		if te > 0.62 * rapido() + 0.1:
			passo = 2
			te = 0.0
			bateu = false
			Som.toca("investida")
	else:
		anim("boca")
		bico_quer = 0.0
		corpo.rasteja(-ponto, 640.0 if fase == 1 else 740.0, d, 0.95, 300.0)
		cabeca(215, 58.0 + sin(corpo.fase) * 6.0, d, 16.0, 0.0)
		_bate([-46, -44, 96, 88], 23.0)
		if fmod(te, 0.2) < d:
			tiro("coluna", Vector2(corpo.g.x, chao_y), Vector2.ZERO, 11.0, {"espera": 0.3, "dur": 1.0, "cor": fogo, "caixa": Rect2(-20, -34, 40, 34)})
		if fmod(te, 0.05) < d:      # labaredas baixas marcam por onde ela passou
			Vfx.jorro(get_parent(), Vector2(corpo.g.x + randf_range(-30, 30), chao_y - 2), "brasa", fogo, 2, 70.0, {"dir": Vector2.UP, "abre": 20.0, "vida": 0.7, "g": -60.0, "ext": Vector2(20, 1)})
		if h.x < esq + 124 and ponto > 0 or h.x > dir - 124 and ponto < 0 or te > 2.4:
			_fim()

## Enrola-se em volta do lugar, aperta a rodilha com a cabeca no alto e solta o fogo em roda.
func _e_explosao(d: float) -> void:
	if passo == 0:
		anim("parado")
		if _comecou(d):
			ponto = clampf(alvo.global_position.x, esq + 230, dir - 230)
			_aviso(Color(1, 0.3, 0.2))
		_olha()
		cabeca(40, 150, d, 6.0)
		if vai(ponto, 460.0, d) < 90.0 or te > 1.0:
			passo = 1
			te = 0.0
			var f := corpo.frente()
			ate = corpo.g + Vector3(-f.z, 0, f.x) * 104.0      # centro da roda, a esquerda do rumo
			ate.z = clampf(ate.z, -70.0, 40.0)
	else:
		var r := lerpf(Vector2(corpo.g.x - ate.x, corpo.g.z - ate.z).length(), 104.0 - 34.0 * minf(te / 1.3, 1.0), 0.12)
		if te < 1.35:
			corpo.gira(ate, r, lerpf(420.0, 640.0, minf(te, 1.0)), d)
		_olha()
		bico_quer = -0.5 if te < 1.35 else 0.1
		_mola(Vector3(ate.x, 190.0 + te * 26.0, 0), d, 7.0)
		anim("parado" if te < 0.5 else "boca")
		_carrega(fmod(te * 1.7, 1.0))
		var c := Vector2(ate.x, chao_y - 70.0)
		if fmod(te, 0.06) < d and te < 1.2:
			var q := Vector2.from_angle(randf() * TAU)
			Vfx.jorro(get_parent(), c + q * 150.0, "brasa", fogo, 3, 330.0, {"dir": -q, "abre": 10.0, "vida": 0.42, "tam": 1.2})
		if _passou(0.1, d):
			tiro("coluna", Vector2(ate.x, chao_y), Vector2.ZERO, 0.0, {"espera": 1.25, "dur": 0.35, "cor": fogo, "caixa": Rect2(-150, -150, 300, 150)})
		if _passou(1.35, d):
			mundo.treme(12.0)
			Som.toca("explosao", 2.0)
			for i in 7:      # linguas de fogo que se abrem da rodilha, a do meio mais alta
				var q := (i - 3) / 3.0
				tiro("coluna", Vector2(ate.x + q * 138.0, chao_y), Vector2.ZERO, 0.0, {"espera": 0.03 * absf(i - 3), "dur": 0.42, "cor": fogo, "caixa": Rect2(-24, -190 + 96 * absf(q), 48, 190 - 96 * absf(q))})
			Vfx.jorro(get_parent(), c, "brasa", fogo, 60, 520.0, {"vida": 0.8, "freio": 500.0, "tam": 1.4})
			if alvo.centro().distance_to(c) < 175.0:
				alvo.recebe_golpe(24.0, self, {"indefensavel": true})
			var n := 7 if fase == 1 else 11
			for i in n:
				tiro("bola", c, Vector2.from_angle(PI + PI * (i + 0.5) / n) * 270.0, 13.0, {"cor": fogo, "tam": 11.0, "dur": 1.6})
		if te > 1.85:
			_fim()

## Ergue-se o mais alto que pode e cospe brasas que caem onde o chao brilha.
func _e_brasas(d: float) -> void:
	if _comecou(d):
		_aviso(fogo)
	_ronda(d, 180.0, 380.0)
	bico_quer = -0.55
	cabeca(10, 238, d, 6.0, 0.6)
	anim("parado" if te < 0.5 else "boca")
	if te < 0.75:
		_carrega(te / 0.7)
	var n := 6 if fase == 1 else 9
	for i in n:
		if _passou(0.75 + i * 0.2, d):
			Som.toca("fogo", -7.0, 1.2)
			hv.y -= 120.0
			var x := clampf(alvo.global_position.x + (0.0 if i % 3 == 0 else randf_range(-1, 1) * 260.0), esq + 40, dir - 40)
			tiro("bola", global_position + Vector2(lado * 40, -20), Vector2(x - global_position.x - lado * 40, chao_y - 6.0 - global_position.y + 20 - 350.0), 14.0, {"g": 700.0, "marca": Vector2(x, chao_y), "voo": 1.0, "cor": fogo, "tam": 12.0})
	if te > 1.15 + n * 0.2:
		_fim()

## Mergulha de cabeca no piso e o corpo inteiro escorre pelo buraco. A terra treme sob Uira e ela brota dali.
func _e_enterra(d: float) -> void:
	if passo == 0:
		anim("boca" if te > 0.3 else "parado")
		if _comecou(d):
			_aviso(fogo)
			if absf(corpo.g.x + olha * 170.0 - (esq + dir) * 0.5) > (dir - esq) * 0.5 - 60.0:
				olha = -olha
			ponto = corpo.g.x + olha * 170.0
		if te < 0.42:
			cabeca(90, 225, d, 9.0, 0.0)
			bico_quer = 0.4 + te
		else:
			bico_quer = 1.45
			_mola(Vector3(ponto, -260.0, 0), d, 9.0)
		if h.y < 10.0:
			passo = 1
			te = 0.0
			area.collision_layer = 0
			mundo.treme(8.0)
			Som.toca("impacto")
			Efeito.solta(get_parent(), Vector2(ponto, chao_y), "poeira", {"tam": 110.0, "dur": 0.6})
			Vfx.jorro(get_parent(), Vector2(ponto, chao_y), "brasa", fogo, 26, 380.0, {"abre": 40.0, "g": 700.0, "vida": 0.8})
	elif passo == 1:
		# a base chega ao buraco e desce; o resto vem atras
		bico_quer = 1.5
		if absf(corpo.g.x - ponto) > 12.0 and corpo.g.y > -1.0:
			var q := Vector3(ponto, 0, 0) - corpo.g
			corpo._poe_base(corpo.g + q.limit_length(900.0 * d))
		else:
			corpo.desce(1350.0, d)
		h = Vector3(ponto, minf(h.y, corpo.g.y - 250.0), 0) if te > 0.12 else Vector3(ponto, h.y - 900.0 * d, 0)
		hv = Vector3.ZERO
		if fmod(te, 0.1) < d and te < 0.9:
			Efeito.solta(get_parent(), Vector2(ponto + randf_range(-20, 20), chao_y), "poeira", {"tam": 40.0, "dur": 0.35})
		if te > 0.8:
			passo = 2
			te = 0.0
			ponto = clampf(alvo.global_position.x, esq + 100, dir - 100)
	elif passo == 2:
		h = Vector3(ponto, -400.0, 0)
		if te < 0.45:
			ponto = move_toward(ponto, clampf(alvo.global_position.x, esq + 100, dir - 100), 430.0 * d)
		if fmod(te, 0.08) < d:
			Efeito.solta(get_parent(), Vector2(ponto + randf_range(-26, 26), chao_y), "poeira", {"tam": 46.0, "dur": 0.35})
			Vfx.jorro(get_parent(), Vector2(ponto, chao_y - 2), "brasa", Color(0.40, 0.33, 0.26), 5, 230.0, {"dir": Vector2.UP, "abre": 45.0, "g": 900.0, "vida": 0.5, "tam": 1.8, "soma": false, "ext": Vector2(24, 1)})
		if _passou(0.45, d):
			tiro("coluna", Vector2(ponto, chao_y), Vector2.ZERO, 20.0, {"espera": 0.55 * rapido() + 0.05, "dur": 0.4, "cor": fogo, "caixa": Rect2(-46, -220, 92, 220)})
		if te > 0.45 + 0.55 * rapido():
			passo = 3
			te = 0.0
			corpo.no_buraco(ponto)
			corpo.brota = 1.0
			olha = _lado_livre() if absf(alvo.global_position.x - ponto) < 60.0 else signf(alvo.global_position.x - ponto)
			psi = 0.0 if olha > 0 else PI
			psi_v = 0.0
			corpo.teta = psi
			corpo.rumo = psi
			h = Vector3(ponto, -30.0, 0)
			hv = Vector3(0, 1500.0, 0)
			bico = -1.3
			area.collision_layer = Combate.C_FERIDO_INIMIGO
			mundo.treme(10.0)
			Som.toca("rugido", -3.0, 1.25)
	else:
		anim("boca" if te < 0.6 else "parado")
		bico_quer = -1.2 if te < 0.22 else 0.1
		corpo.brota = 1.0 - smoothstep(0.7, 1.2, te)
		if te < 0.6:
			_mola(Vector3(ponto + olha * 24.0, 285.0, 0), d, 13.0)
		else:      # dobra, pousa a frente e puxa o resto para fora
			cabeca(90, 165, d, 5.0, 0.4)
			corpo.rasteja(olha, 330.0 * smoothstep(0.6, 1.0, te), d, 0.5)
		if te > 1.5:
			corpo.brota = 0.0
			_fim()

func _calma() -> void:
	fogo = Color(1.0, 0.9, 0.6)
	corpo.tex = load("res://assets/environments/boitata_corpox.png")
	brasas.color = fogo
	centelhas.color = fogo
	corpo.brota = 0.0

func _passeia(d: float) -> void:
	var m := (esq + dir) * 0.5
	if corpo.g.y < 0.0:
		corpo.no_buraco(clampf(corpo.g.x, esq + 120, dir - 120))
	if absf(corpo.g.x - m) > 250.0:
		ponto = -signf(corpo.g.x - m)
	if ponto == 0.0 or absf(ponto) > 1.0:
		ponto = 1.0
	olha = ponto
	corpo.rasteja(ponto, 110.0, d, 0.8)
	cabeca(60, 150, d, 3.0)

func _e_purifica(d: float) -> void:
	area.collision_layer = 0
	if te > 0.6 and te - d <= 0.6:
		_calma()
	anim("purifica" if te > 0.6 else "dor")
	if te < 1.6:
		cabeca(120, 90, d, 4.0, 0.3)
	else:
		_passeia(d)

func _e_livre(d: float) -> void:
	if _comecou(d):
		_calma()
	anim("livre")
	_passeia(d)
