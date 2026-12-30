class_name Boitata
extends Chefe
## Chefao 03. Serpente de fogo: a cabeca lidera e o corpo inteiro segue o caminho dela. As escamas aparam quase tudo;
## o nucleo so aparece quando ela pousa cansada. Fase 2: fogo espiritual azul, mais rapido.

const COMP := 620.0       # comprimento do corpo
const PONTOS := 34
var trilha: Array[Vector2] = []
var corpo: Line2D
var borda: Line2D
var rabo: AnimatedSprite2D
var nucleo: Sprite2D
var giro := 0.0
var centro_giro := Vector2.ZERO
var fogo := Color(1.0, 0.5, 0.15)

func _init() -> void:
	vida_total = 1200.0
	post_total = 160.0
	alto = 0.0
	flutua = true

func _ready() -> void:
	cor_luz = Color(1.0, 0.55, 0.2)
	monta("boitata", Vector2(20, 20), Vector2(112, 88), 0, 0.0)
	collision_mask = 0
	area.get_child(0).position = Vector2(0, 0)
	nucleo = Util.halo(Color(1, 0.95, 0.6, 0.0), 120)
	nucleo.position = Vector2(-26, 14)
	add_child(nucleo)
	position.y -= 150.0
	for i in 400:
		trilha.append(position + Vector2(i * 4.0, sin(i * 0.05) * 46.0))
	_corpo.call_deferred()
	muda("espera")

func _corpo() -> void:
	corpo = Line2D.new()
	corpo.texture = load("res://assets/environments/boitata_corpo%s.png" % ("2" if Jogo.feito("boitata") else ""))
	corpo.texture_mode = Line2D.LINE_TEXTURE_TILE
	corpo.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
	corpo.width = corpo.texture.get_height()
	corpo.joint_mode = Line2D.LINE_JOINT_ROUND
	var w := Curve.new()
	w.add_point(Vector2(0, 0.86))
	w.add_point(Vector2(0.3, 1.0))
	w.add_point(Vector2(0.8, 0.8))
	w.add_point(Vector2(1, 0.5))
	corpo.width_curve = w
	corpo.z_index = 4
	get_parent().add_child(corpo)
	rabo = Folha.cria("boitata")
	rabo.play("cauda")
	rabo.z_index = 4
	get_parent().add_child(rabo)
	_desenha()

func _exit_tree() -> void:
	if is_instance_valid(corpo):
		corpo.queue_free()
		rabo.queue_free()

func anim(n: String, v := 1.0) -> void:
	var a := "cabeca"
	if n in ["boca", "ruge", "dor"]:
		a = "boca"
	elif n == "livre" or n == "purifica" and te > 1.2:
		a = "cabecax"
	super.anim(a, v)

func centro() -> Vector2:
	return global_position

func _physics_process(d: float) -> void:
	super._physics_process(d)
	if trilha.is_empty() or trilha[0].distance_to(global_position) >= 4.0:
		trilha.push_front(global_position)
		if trilha.size() > 400:
			trilha.pop_back()
	var ex := estado in ["cansa", "cansa_curto", "tonto"]
	nucleo.modulate.a = move_toward(nucleo.modulate.a, 0.75 + 0.25 * sin(te * 9.0) if ex else 0.0, d * 4.0)
	_desenha()

## O corpo e o proprio caminho da cabeca, com uma ondulacao que corre para o rabo.
func _desenha() -> void:
	if not is_instance_valid(corpo):
		return
	var pts := PackedVector2Array()
	var passo_c := COMP / PONTOS
	var soma := 0.0
	var i := 0
	var antes := global_position
	pts.append(antes)
	while pts.size() < PONTOS and i < trilha.size():
		var p := trilha[i]
		var l := antes.distance_to(p)
		if soma + l >= passo_c:
			var q := antes.lerp(p, (passo_c - soma) / l)
			pts.append(q)
			antes = q
			soma = 0.0
		else:
			soma += l
			antes = p
			i += 1
	var o := pts.duplicate()
	for k in range(1, pts.size()):
		var t := (pts[k] - pts[k - 1]).normalized()
		o[k] = pts[k] + t.orthogonal() * sin(mundo.relogio * 5.0 - k * 0.55) * minf(k, 9.0) * 1.5
		o[k].y = minf(o[k].y, chao_y - 20.0) if estado != "enterra" else o[k].y
	corpo.points = o
	corpo.modulate = spr.modulate
	var n := o.size()
	rabo.position = o[n - 1]
	rabo.rotation = (o[n - 2] - o[n - 1]).angle()
	rabo.modulate = spr.modulate
	rabo.scale = Vector2(1.0, -1.0 if absf(rabo.rotation) > PI * 0.5 else 1.0)
	corpo.visible = estado != "enterra" or passo != 1
	rabo.visible = corpo.visible

func _move(d: float) -> void:
	velocity = velocity.limit_length(900.0)
	move_and_slide()
	global_position.x = clampf(global_position.x, esq - 30, dir + 30)
	if estado in ["cansa", "cansa_curto", "tonto"] and global_position.y > chao_y - 48.0:      # pousa em cima do piso, sem afundar o queixo
		global_position.y = move_toward(global_position.y, chao_y - 48.0, 900.0 * d)
		velocity.y = minf(velocity.y, 0.0)
	var a := velocity.angle() if velocity.length() > 60.0 else (0.0 if lado > 0 else PI)
	if estado in ["rajada", "brasas", "pensa", "cansa", "cansa_curto", "tonto", "livre", "purifica", "transforma"]:
		a = clampf(velocity.y * 0.002, -0.4, 0.4) * lado + (0.0 if lado > 0 else PI)
	spr.rotation = lerp_angle(spr.rotation, a, 1.0 - exp(-12.0 * d))

func _process(_d: float) -> void:
	spr.scale = Vector2(1, -1 if cos(spr.rotation) < 0.0 else 1)

func vai(p: Vector2, v: float, d: float, f := 1500.0) -> float:
	var q := p - global_position
	velocity = velocity.move_toward(q.limit_length(1.0) * minf(v, q.length() * 4.0), f * d)
	return q.length()

func _para(d: float, f := 1500.0) -> void:
	velocity = velocity.move_toward(Vector2.ZERO, f * d)

## Paira ondulando do lado oposto a Uira.
func _paira(d: float, alt := 170.0) -> void:
	var s := _lado_livre()
	vai(Vector2(clampf(alvo.global_position.x + s * 330.0, esq + 90, dir - 90), chao_y - alt + sin(mundo.relogio * 2.4) * 30.0), 330.0 if fase == 1 else 420.0, d)

func _e_espera(d: float) -> void:
	anim("parado")
	velocity = Vector2(sin(te * 1.3) * 60.0, cos(te * 1.7) * 34.0)

func _e_transforma(d: float) -> void:
	_para(d)
	anim("ruge")

func _e_pensa(d: float) -> void:
	_paira(d)
	_olha()
	anim("parado")
	if alvo.estado == "morto" or te < (1.0 if fase == 1 else 0.7):
		return
	if fila.is_empty():
		_planeja()
	_proximo()

func _opcoes() -> Array:
	if fase == 1:
		return [["rajada", "cansa_curto"], ["serpenteia", "cansa"], ["explosao", "cansa"], ["brasas", "cansa_curto"], ["enterra", "cansa"]]
	return [["rajada", "serpenteia", "cansa"], ["serpenteia", "serpenteia", "cansa"], ["explosao", "enterra", "cansa"], ["brasas", "enterra", "cansa"], ["enterra", "explosao", "cansa"], ["brasas", "rajada", "cansa"]]

func comeca() -> void:
	if fase == 2 and fogo.r > 0.9:      # fogo espiritual
		fogo = Color(0.35, 0.75, 1.0)
		veste("boitata2")
		corpo.texture = load("res://assets/environments/boitata_corpo2.png")
		rabo.sprite_frames = spr.sprite_frames
		rabo.play("cauda")
	super.comeca()

## Pousa com o nucleo aceso: e a hora de atacar.
func _e_cansa(d: float) -> void:
	_pousa(d, 2.3 if fase == 1 else 2.0)

func _e_cansa_curto(d: float) -> void:
	_pousa(d, 1.5)

func _pousa(d: float, s: float) -> void:
	_olha()
	anim("boca" if fmod(te, 0.8) < 0.4 else "parado")
	vai(Vector2(clampf(global_position.x, esq + 120, dir - 120), chao_y - 58.0), 420.0, d, 2400.0)
	if te > s:
		muda("pensa")

func _e_tonto(d: float) -> void:
	anim("parado", 0.5)
	vai(Vector2(clampf(global_position.x, esq + 120, dir - 120), chao_y - 50.0), 500.0, d, 2400.0)
	if te > 3.0:
		postura = 0.0
		muda("pensa")

func _passa(_de: Node2D) -> float:
	return 1.3 if estado in ["cansa", "cansa_curto"] else 0.45

func _bola(v: Vector2, op := {}) -> void:
	tiro("bola", global_position + Vector2(cos(spr.rotation), sin(spr.rotation)) * 50.0, v, 14.0, {"cor": fogo, "tam": 13.0, "dur": 2.4}.merged(op, true))

func _e_rajada(d: float) -> void:
	_paira(d, 110.0)
	_olha()
	var n := 4 if fase == 1 else 6
	anim("parado" if te < 0.5 else "boca")
	if _comecou(d):
		_aviso(fogo)
	for i in n:
		if _passou(0.75 + i * 0.32, d):
			Som.toca("fogo", -2.0)
			_bola((alvo.centro() - global_position).normalized() * 350.0)
	if te > 0.95 + n * 0.32:
		_fim()

func _e_serpenteia(d: float) -> void:
	if passo == 0:      # toma distancia no canto, rente ao chao
		if _comecou(d):
			lado = _lado_livre()
			giro = lado
			_aviso(fogo)
		anim("parado")
		var x := dir - 60.0 if giro > 0 else esq + 60.0
		if vai(Vector2(x, chao_y - 60.0), 620.0, d, 2600.0) < 40.0 and te > 0.6 or te > 1.5:
			passo = 1
			te = 0.0
			lado = -giro
			Som.toca("rugido", -2.0, 1.2)
	elif passo == 1:
		_para(d, 3000)
		anim("boca")
		if te > 0.35:
			passo = 2
			te = 0.0
			Som.toca("investida")
	else:
		anim("boca")
		var v := 520.0 if fase == 1 else 610.0
		velocity = Vector2(lado * v, cos(te * 8.0) * 230.0)
		_bate([-40, -36, 90, 72], 23.0)
		if fmod(te, 0.2) < d:      # rastro flamejante
			tiro("coluna", Vector2(global_position.x - lado * 60.0, chao_y), Vector2.ZERO, 11.0, {"espera": 0.35, "dur": 1.0 if fase == 1 else 1.1, "cor": fogo, "caixa": Rect2(-20, -34, 40, 34)})
		if global_position.x < esq + 40 and lado < 0 or global_position.x > dir - 40 and lado > 0 or te > 2.0:
			_fim()

## Enrola-se num anel e explode em todas as direcoes.
func _e_explosao(d: float) -> void:
	if passo == 0:
		if _comecou(d):
			centro_giro = Vector2(clampf(alvo.global_position.x, esq + 220, dir - 220), chao_y - 150.0)
			_aviso(Color(1, 0.3, 0.2))
			giro = 0.0
		if vai(centro_giro + Vector2(80, 0), 620.0, d, 2600.0) < 40.0 or te > 1.2:
			passo = 1
			te = 0.0
	else:
		giro += d * 9.0
		velocity = (centro_giro + Vector2.from_angle(giro) * 82.0 - global_position) / maxf(d, 0.001)
		anim("boca")
		if fmod(te, 0.2) < d and te < 1.1:
			Efeito.solta(get_parent(), centro_giro, "anel", {"tam": 100.0 + te * 130.0, "cor": Color(fogo, 0.8), "dur": 0.25})
		if _passou(1.2, d):
			mundo.treme(12.0)
			Som.toca("explosao", 2.0)
			Efeito.solta(get_parent(), centro_giro, "anel", {"tam": 330.0, "cor": fogo, "dur": 0.4})
			if alvo.centro().distance_to(centro_giro) < 185.0:
				alvo.recebe_golpe(24.0, self, {"indefensavel": true})
			var n := 8 if fase == 1 else 12
			for i in n:
				tiro("bola", centro_giro, Vector2.from_angle(TAU * i / n + 0.2) * 260.0, 13.0, {"cor": fogo, "tam": 11.0, "dur": 1.6})
		if te > 1.5:
			_fim()

func _e_brasas(d: float) -> void:
	vai(Vector2(clampf(global_position.x, esq + 130, dir - 130), chao_y - 260.0), 460.0, d)
	_olha()
	anim("parado" if te < 0.6 else "boca")
	var n := 6 if fase == 1 else 9
	for i in n:
		if _passou(0.7 + i * 0.2, d):
			Som.toca("fogo", -7.0, 1.2)
			var x := clampf(alvo.global_position.x + (0.0 if i % 3 == 0 else randf_range(-1, 1) * 260.0), esq + 40, dir - 40)
			var tv := 1.0
			tiro("bola", global_position, Vector2((x - global_position.x) / tv, (chao_y - 6.0 - global_position.y) / tv - 0.5 * 700.0 * tv), 14.0, {"g": 700.0, "marca": Vector2(x, chao_y), "voo": tv, "cor": fogo, "tam": 12.0})
	if te > 1.1 + n * 0.2:
		_fim()

## Mergulha no chao, a terra treme atras de Uira e ela brota por baixo.
func _e_enterra(d: float) -> void:
	if passo == 0:
		anim("boca")
		if _comecou(d):
			_aviso(fogo)
			velocity = Vector2(lado * 60, -260)
		velocity.y += 1500.0 * d
		if global_position.y > chao_y + 60:
			passo = 1
			te = 0.0
			area.collision_layer = 0
			spr.visible = false
			mundo.treme(8.0)
			Som.toca("impacto")
			Efeito.solta(get_parent(), Vector2(global_position.x, chao_y), "poeira", {"tam": 110.0, "dur": 0.6})
	elif passo == 1:
		velocity = Vector2(clampf((alvo.global_position.x - global_position.x) * 5.0, -430, 430) if te < 1.0 else 0.0, 0)
		global_position.y = chao_y + 130.0
		if fmod(te, 0.1) < d:
			Efeito.solta(get_parent(), Vector2(global_position.x + randf_range(-20, 20), chao_y), "poeira", {"tam": 40.0, "dur": 0.35})
		if _passou(1.0, d):
			tiro("coluna", Vector2(global_position.x, chao_y), Vector2.ZERO, 20.0, {"espera": 0.55 * rapido() + 0.05, "dur": 0.45, "cor": fogo, "caixa": Rect2(-46, -240, 92, 240)})
		if te > 1.0 + 0.55 * rapido():
			passo = 2
			te = 0.0
			trilha.clear()
			for i in 200:
				trilha.append(global_position + Vector2(0, i * 4.0))
			spr.visible = true
			area.collision_layer = Combate.C_FERIDO_INIMIGO
			velocity = Vector2(0, -820)
			mundo.treme(10.0)
			Som.toca("rugido", -3.0, 1.25)
	else:
		anim("boca")
		velocity.y += 1000.0 * d
		if te > 0.8:
			_fim()

func _e_purifica(d: float) -> void:
	area.collision_layer = 0
	spr.visible = true
	if te > 0.6:
		spr.modulate = spr.modulate.lerp(Color.WHITE, d * 2.0)
	anim("purifica" if te > 0.6 else "dor")
	vai(Vector2(clampf(global_position.x, esq + 160, dir - 160), chao_y - 110.0), 260.0, d)

func _e_livre(d: float) -> void:
	anim("livre")
	spr.modulate = Color.WHITE
	if is_instance_valid(corpo):
		corpo.modulate = Color(0.75, 0.85, 1.3)
	velocity = Vector2(cos(te * 1.1) * 70.0, sin(te * 2.2) * 22.0)
	lado = signf(velocity.x) if absf(velocity.x) > 30.0 else lado
	if not mundo.uira.travado:
		return
	velocity.x *= 0.2
	lado = signf(mundo.uira.global_position.x - global_position.x)

func some(k: float) -> void:
	super.some(k)
