class_name Curupira
extends CharacterBody2D
## Chefao 01. Velocidade e ilusao. Fase 1: golpes legiveis. Fase 2 (<= 50%): mais rapido, clones, golpe pelas costas.
## Os clones nao tem o brilho dos olhos (tinta fria) e somem com um golpe. Ele cansa depois de cada sequencia.

signal purificado
signal fase2

const G := 1500.0
const VIDA := 520.0
const POST := 110.0

var vida := VIDA
var postura := 0.0
var fase := 1
var estado := "espera"
var te := 0.0
var lado := -1.0
var alvo: Uira
var mundo: Node
var clone := false
var esq := 0.0
var dir := 0.0
var chao_y := 0.0
var fila: Array = []
var ultimas: Array = []
var bateu := false
var passo := 0
var branco := 0.0
var olhos: Sprite2D
var spr: AnimatedSprite2D
var area: Area2D
var _rastro := 0.0

func _ready() -> void:
	collision_layer = 0
	collision_mask = Combate.C_TERRENO | Combate.C_BARREIRA
	Combate.corpo(self, Vector2(40, 100))
	area = Combate.area_ferida(self, Vector2(58, 108), Vector2(0, -56), Combate.C_FERIDO_INIMIGO)
	spr = Folha.cria("curupira")
	spr.material = ShaderMaterial.new()
	spr.material.shader = load("res://scripts/world/brilho.gdshader")
	add_child(spr)
	if clone:
		spr.material.set_shader_parameter("tinta", Color(0.35, 0.45, 0.75, 0.55))
		spr.modulate.a = 0.75
	else:
		var l := Util.luz(Color(1.0, 0.5, 0.2), 330, 0.8)
		l.position = Vector2(0, -90)
		add_child(l)
	anim("parado")

func anim(n: String, v := 1.0) -> void:
	if spr.animation != n or (not spr.is_playing() and spr.sprite_frames.get_animation_loop(n)):
		spr.play(n, v)
	spr.speed_scale = v

func muda(e: String) -> void:
	estado = e
	te = 0.0
	bateu = false

func centro() -> Vector2:
	return global_position + Vector2(0, -58)

func rapido() -> float:
	return 1.0 if fase == 1 else 0.78

func comeca() -> void:
	muda("pensa")

func _physics_process(d: float) -> void:
	te += d
	branco = maxf(0, branco - d * 7)
	spr.material.set_shader_parameter("branco", branco)
	if estado != "tonto":
		postura = maxf(0, postura - 5.0 * d)
	call("_e_" + estado, d)
	if estado != "sumido":
		velocity.y += G * d
	move_and_slide()
	if not clone:
		global_position.x = clampf(global_position.x, esq + 40, dir - 40)
	spr.scale.x = lado

func _olha() -> void:
	var dx := alvo.global_position.x - global_position.x
	if absf(dx) > 8:
		lado = signf(dx)

func _para(d: float, f := 1500.0) -> void:
	velocity.x = move_toward(velocity.x, 0, f * d)

func _e_espera(d: float) -> void:
	_para(d)
	anim("parado")

func _e_pensa(d: float) -> void:
	_para(d)
	_olha()
	anim("parado", 1.4)
	if alvo.estado == "morto":
		anim("ri")
		return
	if te < (0.55 if fase == 1 else 0.3):
		return
	if fila.is_empty():
		_planeja()
	_proximo()

func _planeja() -> void:
	var dx := absf(alvo.global_position.x - global_position.x)
	var op: Array = [["investida", "cansa"], ["corte", "cansa"], ["salto", "cansa"], ["raizes", "cansa_curto"]]
	if dx > 260:
		op.append(["investida", "corte", "cansa"])
	else:
		op.append(["recua", "salto", "cansa"])
	if fase == 2:
		op = [["investida", "investida", "corte", "cansa"], ["clones", "investida", "cansa"], ["costas", "corte", "cansa"], ["salto", "salto", "corte", "cansa"], ["raizes", "costas", "cansa"], ["clones", "salto", "cansa"]]
	var livres := op.filter(func(o): return not str(o) in ultimas)
	fila = livres.pick_random().duplicate()
	ultimas.append(str(fila))
	if ultimas.size() > 2:
		ultimas.pop_front()

func _proximo() -> void:
	var a: String = fila.pop_front() if not fila.is_empty() else "pensa"
	passo = 0
	_olha()
	muda(a)

func _bate(a: Array, dano: float, op := {}) -> void:
	if bateu:
		return
	var r := Rect2(global_position + Vector2(a[0] if lado > 0 else -a[0] - a[2], a[1]), Vector2(a[2], a[3]))
	for o in Combate.alvos(self, r, Combate.C_FERIDO_UIRA):
		var res: String = o.recebe_golpe(dano * (0.5 if clone else 1.0), self, op)
		if res == "nada":
			continue
		bateu = true
		if res == "aparo" and not clone:
			velocity.x = -lado * 200
			_postura(34.0)
			if estado != "tonto":
				fila.clear()
				muda("cansa")
		elif clone:
			_some_clone()

func _e_investida(d: float) -> void:
	var pr := 0.62 * rapido()
	if te < pr:
		_para(d)
		anim("prepara")
		if te - d <= 0.0:
			Som.toca("alerta", -6.0)
			if not clone:
				Efeito.solta(self, Vector2(lado * 14, -84), "alerta", {"tam": 30.0, "cor": Color(0.4, 1, 0.5)})
	elif te < pr + 0.5:
		if te - d < pr:
			Som.toca("investida")
		anim("investe")
		velocity.x = lado * (720.0 if fase == 1 else 840.0)
		_risca(d)
		_bate([-6, -84, 74, 72], 20.0)
	else:
		_para(d, 3000)
		anim("cai_fim")
		if te > pr + 0.72:
			_fim()

func _e_corte(d: float) -> void:
	# corre ate perto e faz o corte duplo
	var k := rapido()
	if passo == 0:
		_olha()
		var dx := absf(alvo.global_position.x - global_position.x)
		anim("corre")
		velocity.x = lado * 380.0
		if dx < 105 or te > 1.1:
			passo = 1
			te = 0.0
	elif passo == 1:
		_para(d, 3000)
		anim("corte_prep")
		if te > 0.40 * k:
			passo = 2; te = 0.0; bateu = false
			Som.toca("garra")
			velocity.x = lado * 300
			Efeito.solta(self, Vector2(0, -60), "arco", {"lado": lado, "tam": 104.0, "ang": -1.7, "cor": Color(1, 0.5, 0.2), "dur": 0.2})
	elif passo == 2:
		_para(d)
		anim("corte1")
		if te < 0.12:
			_bate([0, -120, 104, 120], 17.0)
		if te > 0.36 * k:
			passo = 3; te = 0.0; bateu = false
			_olha()
			Som.toca("garra", 0.0, 1.15)
			velocity.x = lado * 340
			Efeito.solta(self, Vector2(0, -60), "arco", {"lado": lado, "tam": 112.0, "ang": -1.0, "cor": Color(1, 0.7, 0.25), "dur": 0.2})
	else:
		_para(d)
		anim("corte2")
		if te < 0.12:
			_bate([0, -120, 112, 120], 17.0)
		if te > 0.3:
			_fim()

func _e_salto(d: float) -> void:
	if passo == 0:
		_para(d, 3000)
		anim("prepara")
		if te > 0.45 * rapido():
			passo = 1; te = 0.0
			var dx := alvo.global_position.x - global_position.x
			velocity = Vector2(clampf(dx / 0.8, -560, 560), -600)
			Som.toca("pulo", 0.0, 0.8)
	elif passo == 1:
		anim("pula" if velocity.y < 80 else "cai")
		if velocity.y > 80:
			_bate([-46, -70, 92, 76], 21.0)
		if is_on_floor() and te > 0.2:
			passo = 2; te = 0.0
			velocity.x = 0
			mundo.treme(7.0)
			Som.toca("impacto")
			Efeito.solta(get_parent(), global_position, "poeira", {"tam": 80.0, "dur": 0.5})
			Efeito.solta(get_parent(), global_position + Vector2(0, -4), "anel", {"tam": 80.0, "cor": Color(1, 0.5, 0.2), "dur": 0.25})
	else:
		anim("cai_fim")
		if te > 0.42 * rapido():
			_fim()

func _e_raizes(d: float) -> void:
	_para(d, 3000)
	anim("raiz")
	if te - d <= 0.0:
		Som.toca("rosna")
	var n := 3 if fase == 1 else 5
	var cada := 0.36
	if passo < n and te > 0.35 + passo * cada:
		passo += 1
		var p := Projetil.new()
		p.setup("raiz", Vector2(clampf(alvo.global_position.x + alvo.velocity.x * 0.25, esq + 30, dir - 30), chao_y), Vector2.ZERO, 18.0)
		get_parent().add_child(p)
	if te > 0.35 + n * cada + 0.5:
		_fim()

func _e_recua(d: float) -> void:
	anim("pula")
	if te - d <= 0.0:
		velocity = Vector2(-lado * 420, -330)
	if is_on_floor() and te > 0.15:
		_fim()

func _e_clones(d: float) -> void:
	_para(d, 3000)
	anim("clone")
	if passo == 0 and te > 0.55:
		passo = 1
		Som.toca("clone")
		var xs := [esq + 90, dir - 90]
		xs.shuffle()
		for i in 2:
			var k := Curupira.new()
			k.clone = true
			k.alvo = alvo
			k.mundo = mundo
			k.fase = 2
			k.esq = esq; k.dir = dir; k.chao_y = chao_y
			k.position = Vector2(xs[i], chao_y - 2)
			get_parent().add_child(k)
			k.fila = [["investida", "corte", "salto"].pick_random(), "some"]
			k.muda("clone_nasce")
			k.te = -0.4 * i
	if te > 0.95:
		_fim()

func _e_clone_nasce(d: float) -> void:
	_olha()
	spr.modulate.a = clampf(te / 0.4, 0, 0.75)
	if te > 0.65:
		_proximo()

func _e_some(_d: float) -> void:
	_some_clone()

func _some_clone() -> void:
	if estado == "dissolve":
		return
	Efeito.solta(get_parent(), centro(), "essencia", {"tam": 60.0, "cor": Color(0.5, 0.65, 1)})
	area.collision_layer = 0
	muda("dissolve")

func _e_dissolve(d: float) -> void:
	_para(d)
	spr.material.set_shader_parameter("some", clampf(te / 0.35, 0, 1))
	if te > 0.36:
		queue_free()

func _e_costas(d: float) -> void:
	# some, avisa com folhas e olhos atras do jogador, reaparece e ataca
	if passo == 0:
		_para(d, 3000)
		anim("clone")
		spr.material.set_shader_parameter("some", clampf(te / 0.35, 0, 1))
		if te > 0.36:
			passo = 1; te = 0.0
			area.collision_layer = 0
			var x := alvo.global_position.x - alvo.lado * 105.0
			if x < esq + 50 or x > dir - 50:
				x = alvo.global_position.x + alvo.lado * 105.0
			global_position = Vector2(clampf(x, esq + 50, dir - 50), chao_y - 1)
			Som.toca("clone", -3.0, 1.3)
			Efeito.solta(get_parent(), centro(), "alerta", {"tam": 46.0, "dur": 0.5, "cor": Color(1, 0.4, 0.2)})
	elif passo == 1:
		velocity = Vector2.ZERO
		_olha()
		anim("corte_prep")
		spr.material.set_shader_parameter("some", 1.0 - clampf(te / 0.3, 0, 1))
		if te > 0.3:
			spr.material.set_shader_parameter("some", 0.0)
			area.collision_layer = Combate.C_FERIDO_INIMIGO
		if te > 0.56:
			passo = 2; te = 0.0; bateu = false
			Som.toca("garra")
			velocity.x = lado * 380
			Efeito.solta(self, Vector2(0, -60), "arco", {"lado": lado, "tam": 110.0, "ang": -1.7, "cor": Color(1, 0.4, 0.2), "dur": 0.2})
	else:
		_para(d)
		anim("corte1")
		if te < 0.12:
			_bate([0, -120, 108, 120], 20.0)
		if te > 0.36:
			_fim()

func _e_cansa(d: float) -> void:
	_para(d)
	anim("cansado")
	if te > (1.45 if fase == 1 else 1.2):
		muda("pensa")

func _e_cansa_curto(d: float) -> void:
	_para(d)
	anim("cansado")
	if te > 0.8:
		muda("pensa")

func _e_tonto(d: float) -> void:
	_para(d)
	anim("cansado", 0.7)
	if te > 2.6:
		postura = 0.0
		muda("pensa")

func _e_transforma(d: float) -> void:
	_para(d)
	anim("raiz")

func _e_purifica(d: float) -> void:
	_para(d)
	anim("purifica" if te > 0.6 else "dor")

func _e_livre(d: float) -> void:
	_para(d)
	anim("livre")

func _fim() -> void:
	if fila.is_empty():
		muda("pensa")
	else:
		_proximo()

func _risca(d: float) -> void:
	_rastro -= d
	if _rastro > 0:
		return
	_rastro = 0.04
	var s := Sprite2D.new()
	s.texture = spr.sprite_frames.get_frame_texture(spr.animation, spr.frame)
	s.centered = false
	s.offset = spr.offset
	s.scale = spr.scale
	s.global_position = global_position
	s.modulate = Color(1, 0.45, 0.15, 0.5) if not clone else Color(0.4, 0.5, 1, 0.35)
	s.material = Util.aditivo()
	get_parent().add_child(s)
	var t := s.create_tween()
	t.tween_property(s, "modulate:a", 0.0, 0.3)
	t.tween_callback(s.queue_free)

func _postura(n: float) -> void:
	postura += n
	if postura >= POST and estado != "tonto":
		postura = POST
		fila.clear()
		spr.material.set_shader_parameter("some", 0.0)
		Som.toca("quebra")
		Efeito.solta(get_parent(), centro(), "anel", {"tam": 120.0, "cor": Color(1, 0.8, 0.35), "dur": 0.45})
		muda("tonto")

func recebe(dano: float, post: float, _de: Node2D) -> bool:
	if clone:
		_some_clone()
		return false
	if estado in ["espera", "transforma", "purifica", "livre"]:
		return false
	var crit := estado == "tonto"
	if crit:
		dano *= 2.0
		postura = 0.0
		te = maxf(te, 1.6)
	vida -= dano
	branco = 1.0
	mundo.hud.chefe(vida / VIDA)
	if vida <= 0:
		vida = 0
		limpa_clones()
		spr.material.set_shader_parameter("some", 0.0)
		area.collision_layer = 0
		muda("purifica")
		purificado.emit()
		return crit
	if fase == 1 and vida <= VIDA * 0.5:
		fase = 2
		postura = 0
		fila.clear()
		spr.material.set_shader_parameter("some", 0.0)
		muda("transforma")
		fase2.emit()
		return crit
	if not crit:
		_postura(post)
	return crit

func limpa_clones() -> void:
	for n in get_parent().get_children():
		if n is Curupira and n.clone:
			n._some_clone()
