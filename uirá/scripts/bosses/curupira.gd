class_name Curupira
extends Chefe
## Chefao 01. Velocidade e ilusao. Fase 1: golpes legiveis. Fase 2 (<= 50%): mais rapido, clones, golpe pelas costas.
## Magias da lenda: o assobio que chama os caititus, as pegadas ao contrario e o fogo dos cabelos. Todas avisam antes e ele cansa depois.
## Os clones nao tem o brilho dos olhos (tinta fria) e somem com um golpe. Ele cansa depois de cada sequencia.

func _init() -> void:
	vida_total = 520.0
	post_total = 110.0
	margem = 62.0
	forca_luz = 0.3

var cabelo: CPUParticles2D      # o fogo dos cabelos solta brasas
var cometa: Sprite2D            # fogo que o envolve na investida

func _ready() -> void:
	monta("curupira", Vector2(40, 100), Vector2(58, 108), -90, 42.0)
	cabelo = Vfx.brasas(Color(0.4, 0.6, 1.0) if clone else Color(1, 0.5, 0.15), 10 if clone else 18, Vector2(14, 9))
	cabelo.position = Vector2(0, -104)
	add_child(cabelo)
	cometa = Vfx.quadro(Vfx.ORBE, Vector2(180, 72), Color(0.4, 0.55, 1.0) if clone else Color(1, 0.45, 0.12), "fogo")
	cometa.position = Vector2(0, -58)
	cometa.visible = false
	add_child(cometa)
	if clone:
		spr.material.set_shader_parameter("tinta", Color(0.35, 0.45, 0.75, 0.55))
		spr.modulate.a = 0.75

func _process(d: float) -> void:
	var on := estado == "investida" and velocity.x * lado > 500.0
	cometa.modulate.a = move_toward(cometa.modulate.a, 0.42 if on else 0.0, d * 7.0)
	cometa.visible = cometa.modulate.a > 0.02
	cometa.position.x = -lado * 44.0
	cometa.scale.x = absf(cometa.scale.x) * lado
	Vfx.poe(cometa, "t", te)
	cabelo.position.x = lado * 14.0
	cabelo.emitting = spr.visible and area.collision_layer != 0 or estado == "livre"

func _opcoes() -> Array:
	var dx: float = absf(alvo.global_position.x - global_position.x)
	var op: Array = [["investida", "cansa"], ["corte", "cansa"], ["salto", "cansa"], ["raizes", "cansa_curto"], ["assobio", "cansa"], ["brasas", "cansa"], ["pegadas", "cansa"]]
	if dx > 260:
		op.append(["investida", "corte", "cansa"])
	else:
		op.append(["recua", "salto", "cansa"])
	if fase == 2:
		op = [["investida", "investida", "corte", "cansa"], ["clones", "investida", "cansa"], ["costas", "corte", "cansa"], ["salto", "salto", "corte", "cansa"], ["raizes", "costas", "cansa"], ["clones", "salto", "cansa"], ["assobio", "corte", "cansa"], ["brasas", "investida", "cansa"], ["pegadas", "salto", "cansa"]]
	return op

func _resposta() -> Array:
	return ["recua", "brasas", "cansa"] if fase == 1 else ["costas", "cansa"]

## Tres riscos finos que saem das unhas, na frente do corpo.
func _unhas(ang: float, cor: Color) -> void:
	Efeito.solta(self, Vector2(lado * 34, -66), "garra", {"lado": lado, "tam": 66.0, "ang": ang, "cor": cor, "dur": 0.16})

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
		if fmod(te, 0.05) < d:
			Vfx.jorro(get_parent(), global_position + Vector2(-lado * 20, -3), "brasa", Color(1, 0.5, 0.15), 4, 130.0, {"dir": Vector2(-lado, -0.8), "abre": 40.0, "vida": 0.5, "g": -60.0, "ext": Vector2(16, 2)})
			Vfx.jorro(get_parent(), global_position + Vector2(-lado * 30, -20), "folha", Color(0.5, 0.6, 0.25), 1, 150.0, {"dir": Vector2(-lado, -0.6), "abre": 50.0, "vida": 0.8, "g": 260.0, "soma": false, "gira": 360.0})
		_bate([-6, -84, 74, 72], 20.0)
	else:
		if te - d < pr + 0.5:
			Efeito.solta(get_parent(), global_position + Vector2(lado * 30, 0), "poeira", {"tam": 80.0, "dur": 0.45})
			Efeito.solta(get_parent(), Vector2(global_position.x, chao_y), "sulco", {"tam": 120.0, "lado": lado, "cor": Color(1, 0.45, 0.12), "dur": 1.4})
		_para(d, 3000)
		anim("freia")
		if te > pr + 0.72:
			_fim()

func _e_corte(d: float) -> void:
	# corre ate perto e faz o corte duplo
	var k := rapido()
	if passo == 0:
		_olha()
		var dx: float = absf(alvo.global_position.x - global_position.x)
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
			_unhas(-1.7, Color(1, 0.5, 0.2))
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
			_unhas(-1.0, Color(1, 0.7, 0.25))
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
			var dx: float = alvo.global_position.x - global_position.x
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
			Vfx.impacto(get_parent(), global_position, Color(1, 0.5, 0.2))
			Vfx.jorro(get_parent(), global_position, "folha", Color(0.45, 0.6, 0.25), 9, 300.0, {"abre": 60.0, "vida": 0.9, "g": 420.0, "soma": false, "gira": 360.0, "ext": Vector2(40, 2)})
	else:
		anim("cai_fim")
		if te > 0.42 * rapido():
			_fim()

func _e_raizes(d: float) -> void:
	_para(d, 3000)
	var tem := spr.sprite_frames.has_animation("soca")
	anim("raiz_prep" if te < (0.40 if tem else 0.5) else ("soca" if te < 0.72 and tem else "raiz"))
	if te - d <= 0.0:
		Som.toca("rosna")
	if _passou(0.52, d):      # os punhos batem no chao
		mundo.treme(4.0)
		Som.toca("impacto", -7.0, 1.2)
		Vfx.impacto(get_parent(), global_position + Vector2(lado * 34, 0), Color(0.45, 1, 0.4), 0.7, "mata")
	var n := 3 if fase == 1 else 5
	# fase 2: duas raizes, um respiro, tres quase juntas. Cada grupo cabe na protecao de um golpe (0.75 s): no maximo 2 acertos
	var quando: Array = [0.0, 0.36, 0.72] if fase == 1 else [0.0, 0.33, 1.05, 1.21, 1.37]
	if passo < n and te > 0.57 + quando[passo]:
		passo += 1
		var p := Projetil.new()
		var onde := clampf(alvo.global_position.x + alvo.velocity.x * 0.25 + (0.0 if passo == 1 else randf_range(-46, 46)), esq + 30, dir - 30)
		p.setup("raiz", Vector2(onde, chao_y), Vector2.ZERO, 18.0)
		var punho := Vector2(global_position.x + lado * 40.0, chao_y)      # a forca corre pela terra, do punho ate onde a raiz vai brotar
		Efeito.solta(get_parent(), punho, "rachadura", {"pts": [Vector2(onde - punho.x, 0)], "cor": Color(0.45, 1, 0.4), "dur": 0.75})
		get_parent().add_child(p)
	if te > 0.57 + quando[-1] + 0.86:
		_fim()

## O assobio: quem o escuta se perde. Dois caititus de espirito cruzam a clareira, um de cada vez; da para pular, aparar ou esquivar.
func _e_assobio(d: float) -> void:
	_para(d, 3000)
	anim(("assobia" if te > 0.3 or not spr.sprite_frames.has_animation("assobia_prep") else "assobia_prep") if passo == 0 else "ri")
	if passo == 0:
		if te - d <= 0.0:
			Som.toca("assobio", -2.0)
			_olha()
		if fmod(te, 0.17) < d:      # ondas do som, finas, saindo da boca
			Efeito.solta(get_parent(), global_position + Vector2(lado * 40, -100), "canto", {"tam": 70.0 + te * 70.0, "lado": lado, "cor": Color(0.5, 1, 0.55), "dur": 0.5})
			Vfx.jorro(get_parent(), global_position + Vector2(lado * 34, -96), "folha", Color(0.45, 0.65, 0.25), 2, 260.0, {"dir": Vector2(lado, -0.2), "abre": 35.0, "vida": 0.9, "g": 120.0, "soma": false, "gira": 360.0})
		if te > 0.7:
			passo = 1; te = 0.0
			var s := signf(alvo.global_position.x - (esq + dir) * 0.5)
			s = 1.0 if s == 0.0 else s
			for i in (2 if fase == 1 else 3):
				var de := s if i % 2 == 0 else -s      # o primeiro vem do lado mais longe: da tempo de ver
				var p := Projetil.new()
				p.setup("bicho", Vector2(esq + 26 if de > 0 else dir - 26, chao_y), Vector2(de * 400.0, 0), 13.0, false, {"folha": "caititu", "anim": "corre", "espera": 0.75 + i * 1.0, "dur": (dir - esq) / 400.0, "caixa": Rect2(-34, -46, 68, 44)})
				get_parent().add_child(p)
	elif te > (1.5 if fase == 1 else 1.9):
		_fim()

## Fogo dos cabelos: tres brasas sobem e caem onde o chao brilha. Aparadas, voltam para ele.
func _e_brasas(d: float) -> void:
	_para(d, 3000)
	var nl := fmod(te - 0.5, 0.3)
	anim("fogo1" if te > 0.5 and nl < 0.17 and te < 0.5 + (3 if fase == 1 else 4) * 0.3 else ("fogo0" if te < 0.5 + (2 if fase == 1 else 3) * 0.3 else "fogo1"))
	if te - d <= 0.0:
		_olha()
		Som.toca("rosna", 0.0, 1.3)
	var n := 3 if fase == 1 else 4
	if passo < n and te > 0.5 + passo * 0.3:
		var alvo_x := clampf(alvo.global_position.x + [0.0, 110.0, -110.0, 0.0][passo], esq + 30, dir - 30)
		passo += 1
		var de := global_position + Vector2(lado * 82, -112)
		var t := 1.05
		var p := Projetil.new()
		p.setup("bola", de, Vector2((alvo_x - de.x) / t, (chao_y - 14 - de.y - 0.5 * 900.0 * t * t) / t), 14.0, false, {"g": 900.0, "tam": 13.0, "cor": Color(1, 0.5, 0.15), "marca": Vector2(alvo_x, chao_y), "voo": t})
		get_parent().add_child(p)
		Som.toca("investida", -8.0, 1.6)
	if te > 0.5 + n * 0.3 + 0.7:
		_fim()

## Pegadas ao contrario: ele some e um rastro aparece no chao. Os dedos apontam para um lado; ele volta pelo outro, de onde o rastro parece ter vindo.
func _e_pegadas(d: float) -> void:
	if passo == 0:
		_para(d, 3000)
		anim("clone")
		spr.material.set_shader_parameter("some", clampf(te / 0.4, 0, 1))
		if te - d <= 0.0:
			Vfx.folhas(get_parent(), centro())
		if te > 0.42:
			passo = 1; te = 0.0
			area.collision_layer = 0
			var s := 1.0 if alvo.global_position.x < (esq + dir) * 0.5 else -1.0      # reaparece do lado onde ha mais espaco
			if randf() < 0.35 and alvo.global_position.x > esq + 260 and alvo.global_position.x < dir - 260:
				s = -s
			var fim := clampf(alvo.global_position.x + s * 190.0, esq + 60, dir - 60)
			for i in 6:
				var p := Projetil.new()
				p.setup("pegada", Vector2(fim - s * i * 62.0 + s * 20.0, chao_y), Vector2(-s, 0), 0.0, false, {"espera": 0.16 * (5 - i), "dur": 1.6})
				get_parent().add_child(p)
			Som.toca("assobio", -9.0, 1.3)
			global_position = Vector2(fim, chao_y - 1)
			reset_physics_interpolation()
	elif passo == 1:
		velocity = Vector2.ZERO
		if te > 0.95:
			passo = 2; te = 0.0
			Som.toca("clone", -3.0, 1.3)
			Vfx.folhas(get_parent(), centro(), Color(0.7, 0.5, 0.18), 14)
			Efeito.solta(get_parent(), centro(), "alerta", {"tam": 46.0, "dur": 0.5, "cor": Color(1, 0.4, 0.2)})
	elif passo == 2:
		velocity = Vector2.ZERO
		_olha()
		anim("prepara")
		spr.material.set_shader_parameter("some", 1.0 - clampf(te / 0.25, 0, 1))
		if te > 0.25:
			area.collision_layer = Combate.C_FERIDO_INIMIGO
		if te > 0.62:
			passo = 3; te = 0.0; bateu = false
			spr.material.set_shader_parameter("some", 0.0)
			Som.toca("garra")
			velocity.x = lado * 480
			_unhas(-1.0, Color(1, 0.55, 0.2))
	else:
		_para(d)
		anim("corte2")
		if te < 0.16:
			_bate([0, -120, 108, 120], 17.0)
		if te > 0.42:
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
			Vfx.folhas(get_parent(), k.position + Vector2(0, -58), Color(0.3, 0.5, 0.6), 14)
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

func _e_costas(d: float) -> void:
	# some, avisa com folhas e olhos atras do jogador, reaparece e ataca
	if passo == 0:
		_para(d, 3000)
		anim("clone")
		spr.material.set_shader_parameter("some", clampf(te / 0.35, 0, 1))
		if te - d <= 0.0:
			Vfx.folhas(get_parent(), centro())
		if te > 0.36:
			passo = 1; te = 0.0
			area.collision_layer = 0
			var x: float = alvo.global_position.x - alvo.lado * 105.0
			if x < esq + 50 or x > dir - 50:
				x = alvo.global_position.x + alvo.lado * 105.0
			global_position = Vector2(clampf(x, esq + 50, dir - 50), chao_y - 1)
			reset_physics_interpolation()
			Som.toca("clone", -3.0, 1.3)
			Vfx.folhas(get_parent(), centro(), Color(0.7, 0.5, 0.18), 14)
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
			_unhas(-1.7, Color(1, 0.4, 0.2))
	else:
		_para(d)
		anim("corte1")
		if te < 0.12:
			_bate([0, -120, 108, 120], 20.0)
		if te > 0.36:
			_fim()

## Golpes seguidos por cima: no terceiro ele salta para longe e responde.
func _por_cima(de: Node2D) -> bool:
	if not de is Uira or de.golpe != "desce":
		pisoes = 0
		return false
	pisoes = pisoes + 1 if t_pisao > 0.0 else 1
	t_pisao = 2.5
	if pisoes < 3 or estado == "tonto":
		return false
	pisoes = 0
	spr.material.set_shader_parameter("some", 0.0)
	fila = ["salto", "cansa_curto"]
	muda("recua")
	return true
