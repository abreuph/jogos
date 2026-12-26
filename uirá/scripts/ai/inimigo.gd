class_name Inimigo
extends CharacterBody2D
## Base reutilizavel: patrulha, deteccao, perseguicao, preparo, ataque, recuperacao, tonto e morte.
## O comportamento de cada especie vem da tabela ESPECIES; so o movimento especial tem codigo proprio.

signal caiu(quem: Inimigo)

const G := 1500.0
const ESPECIES := {
	"rastejante": {"vida": 30.0, "post": 18.0, "vel": 62.0, "ve": 250.0, "alc": 135.0, "corpo": [44, 34], "ess": 9, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.48, "ativo": 0.42, "rec": 0.85, "dano": 13.0, "area": [-14, -36, 50, 34], "salto": [330.0, -260.0]}]},
	"cacador": {"vida": 62.0, "post": 38.0, "vel": 74.0, "ve": 330.0, "alc": 135.0, "corpo": [34, 88], "ess": 22, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.62, "ativo": 0.14, "rec": 0.72, "dano": 20.0, "area": [8, -76, 128, 34], "avanco": 260.0},
			{"n": "ataca", "prep": 0.62, "ativo": 0.14, "rec": 0.8, "dano": 18.0, "area": [8, -76, 128, 34], "avanco": 260.0, "rep": 1}]},
	"vespa": {"vida": 24.0, "post": 12.0, "vel": 120.0, "ve": 300.0, "alc": 230.0, "corpo": [38, 36], "ess": 14, "voa": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.55, "ativo": 0.55, "rec": 0.8, "dano": 14.0, "area": [-22, -42, 48, 42], "mergulho": 430.0}]},
	"flor": {"vida": 55.0, "post": 30.0, "vel": 0.0, "ve": 210.0, "alc": 100.0, "corpo": [44, 90], "ess": 20, "fixa": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.58, "ativo": 0.16, "rec": 0.9, "dano": 22.0, "area": [-4, -72, 88, 72]}]},
	"sentinela": {"vida": 170.0, "post": 70.0, "vel": 46.0, "ve": 330.0, "alc": 130.0, "corpo": [70, 150], "ess": 80, "firme": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.92, "ativo": 0.14, "rec": 1.05, "dano": 34.0, "area": [6, -90, 128, 90], "avanco": 60.0, "tremor": 9.0, "indef": true},
			{"n": "varre", "prep": 0.7, "ativo": 0.16, "rec": 0.8, "dano": 24.0, "area": [-10, -120, 138, 80], "avanco": 160.0}]}}

var especie := "rastejante"
var c: Dictionary
var vida := 1.0
var postura := 0.0
var estado := "patrulha"
var te := 0.0
var lado := -1.0
var casa := Vector2.ZERO
var alvo: Uira
var mundo: Node
var golpe: Dictionary = {}
var reps := 0
var bateu := false
var espera := 0.0
var spr: AnimatedSprite2D
var branco := 0.0
var barra_t := 0.0
var fase := randf() * TAU
var ultimo := -1

func _ready() -> void:
	c = ESPECIES[especie]
	vida = c.vida
	casa = global_position
	collision_layer = 0
	collision_mask = Combate.C_TERRENO | Combate.C_PLATAFORMA | Combate.C_BARREIRA
	Combate.corpo(self, Vector2(c.corpo[0], c.corpo[1]))
	Combate.area_ferida(self, Vector2(c.corpo[0] + 10, c.corpo[1]), Vector2(0, -c.corpo[1] * 0.5), Combate.C_FERIDO_INIMIGO)
	spr = Folha.cria(especie)
	spr.material = ShaderMaterial.new()
	spr.material.shader = load("res://scripts/world/brilho.gdshader")
	add_child(spr)
	anim("parado")

func anim(n: String, vel := 1.0) -> void:
	if not spr.sprite_frames.has_animation(n):
		n = "parado"
	if spr.animation != n or (not spr.is_playing() and spr.sprite_frames.get_animation_loop(n)):
		spr.play(n, vel)
	spr.speed_scale = vel

func muda(e: String) -> void:
	estado = e
	te = 0.0

func centro() -> Vector2:
	return global_position + Vector2(0, -c.corpo[1] * 0.5)

func _physics_process(d: float) -> void:
	te += d
	espera -= d
	barra_t -= d
	branco = maxf(0.0, branco - d * 7.0)
	spr.material.set_shader_parameter("branco", branco)
	if postura > 0.0 and estado != "tonto":
		postura = maxf(0.0, postura - c.post * 0.12 * d)
	call("_e_" + estado, d)
	if not c.get("voa", false) or estado == "morto":
		velocity.y += G * d
	move_and_slide()
	spr.scale = Vector2(lado, 1.0)
	queue_redraw()

func _dist() -> Vector2:
	return alvo.centro() - centro()

func _ve_alvo() -> bool:
	if alvo == null or alvo.estado == "morto":
		return false
	var v := _dist()
	if absf(v.x) > c.ve or absf(v.y) > (240.0 if c.get("voa", false) else 110.0):
		return false
	var q := PhysicsRayQueryParameters2D.create(centro(), alvo.centro(), Combate.C_TERRENO | Combate.C_BARREIRA)
	return get_world_2d().direct_space_state.intersect_ray(q).is_empty()

func _beirada() -> bool:
	var q := PhysicsRayQueryParameters2D.create(global_position + Vector2(lado * (c.corpo[0] * 0.5 + 10), -8), global_position + Vector2(lado * (c.corpo[0] * 0.5 + 10), 22), Combate.C_TERRENO | Combate.C_PLATAFORMA)
	return get_world_2d().direct_space_state.intersect_ray(q).is_empty()

func _e_patrulha(d: float) -> void:
	if c.get("voa", false):
		var p := casa + Vector2(sin(te * 0.8 + fase) * 70, cos(te * 1.7 + fase) * 16)
		velocity = (p - global_position) * 2.2
		lado = signf(velocity.x) if absf(velocity.x) > 8 else lado
		anim("anda")
	elif c.get("fixa", false):
		velocity.x = 0
		anim("parado")
	else:
		var anda := fmod(te + fase, 5.0) < 3.0
		velocity.x = lado * c.vel * 0.55 if anda else 0.0
		anim("anda" if anda else "parado", 0.7)
		if anda and is_on_floor() and (_beirada() or is_on_wall() or (absf(global_position.x - casa.x) > 130 and signf(global_position.x - casa.x) == lado)):
			lado = -lado
			velocity.x = 0
	if _ve_alvo():
		Som.toca("alerta", -14.0)
		muda("persegue")

func _e_persegue(d: float) -> void:
	var v := _dist()
	if not _ve_alvo():
		if te > 2.5:
			muda("patrulha")
			casa.x = global_position.x if not c.get("voa", false) else casa.x
			return
	else:
		te = 0.0
	if absf(v.x) > 6:
		lado = signf(v.x)
	var perto: bool = absf(v.x) < c.alc
	if c.get("voa", false):
		var q := alvo.centro() + Vector2(-lado * 150, -115 + sin(Time.get_ticks_msec() * 0.004 + fase) * 14)
		velocity = velocity.move_toward((q - global_position).limit_length(1.0) * c.vel * 1.3 if q.distance_to(global_position) > 12 else Vector2.ZERO, 500 * d)
		anim("anda")
		perto = v.length() < c.alc and v.y > 30
	elif c.get("fixa", false):
		anim("parado")
	elif absf(v.x) < c.corpo[0] * 0.5 + 40.0 and absf(v.y) < 60.0:      # perto demais: abre espaco sem dar as costas
		velocity.x = move_toward(velocity.x, -lado * c.vel, 600 * d)
		anim("anda", 0.9)
	elif perto or (is_on_floor() and _beirada()):
		velocity.x = move_toward(velocity.x, 0, 700 * d)
		anim("parado")
	else:
		velocity.x = move_toward(velocity.x, lado * c.vel * 1.5, 600 * d)
		anim("anda", 1.3)
	if perto and espera <= 0.0 and _ve_alvo():
		_escolhe()

func _escolhe() -> void:
	var i := randi() % int(c.golpes.size())
	if i == ultimo and c.golpes.size() > 1 and randf() < 0.6:
		i = (i + 1) % int(c.golpes.size())
	ultimo = i
	golpe = c.golpes[i]
	reps = golpe.get("rep", 0)
	_comeca()

func _comeca() -> void:
	bateu = false
	muda("prepara")
	anim(golpe.n + "_prep")
	if golpe.get("indef", false):
		Efeito.solta(self, Vector2(0, -c.corpo[1] - 14), "alerta", {"tam": 30.0, "dur": 0.45, "cor": Color(1, 0.25, 0.2)})

func _e_prepara(d: float) -> void:
	velocity = velocity.move_toward(Vector2(-lado * 26, -30) if c.get("voa", false) else Vector2(0, velocity.y), 700 * d)
	if te >= golpe.prep:
		muda("ataca")
		anim(golpe.n)
		Som.toca("rosna" if c.get("firme", false) else "bote", -8.0)
		if golpe.has("salto"):
			velocity = Vector2(lado * golpe.salto[0], golpe.salto[1])
		if golpe.has("mergulho"):
			velocity = (alvo.centro() + Vector2(lado * 40, 10) - centro()).normalized() * golpe.mergulho

func _e_ataca(d: float) -> void:
	if golpe.has("avanco"):
		var colado: bool = _dist().x * lado < c.corpo[0] * 0.5 + 34.0      # nao atravessa o jogador
		velocity.x = lado * golpe.avanco if not colado and not (is_on_floor() and _beirada()) else 0.0
	if not bateu:
		var a: Array = golpe.area
		var r := Rect2(global_position + Vector2(a[0] if lado > 0 else -a[0] - a[2], a[1]), Vector2(a[2], a[3]))
		for o in Combate.alvos(self, r, Combate.C_FERIDO_UIRA):
			var res: String = o.recebe_golpe(golpe.dano, self, {"indefensavel": golpe.get("indef", false)})
			if res == "nada":
				continue
			bateu = true
			if res == "aparo":
				velocity = Vector2(-lado * 120, 0)
				_quebra_postura(c.post * 0.62)
				if estado != "tonto":
					muda("recupera")
				return
	if te >= golpe.ativo or (golpe.has("mergulho") and (is_on_floor() or is_on_wall())):
		if golpe.has("tremor"):
			mundo.treme(golpe.tremor)
			Som.toca("impacto")
			Efeito.solta(get_parent(), global_position + Vector2(lado * 90, 0), "poeira", {"tam": 70.0, "dur": 0.5})
		if reps > 0 and _ve_alvo():
			reps -= 1
			lado = signf(_dist().x) if _dist().x != 0 else lado
			_comeca()
			te = golpe.prep * 0.35
			return
		muda("recupera")

func _e_recupera(d: float) -> void:
	velocity.x = move_toward(velocity.x, 0, 900 * d)
	if c.get("voa", false):
		velocity.y = move_toward(velocity.y, 0, 900 * d)
	if te > 0.28:
		anim("parado", 0.6)
	if te >= golpe.rec:
		espera = randf_range(0.25, 0.8)
		muda("persegue")

func _e_dor(d: float) -> void:
	velocity.x = move_toward(velocity.x, 0, 800 * d)
	if c.get("voa", false):
		velocity.y = move_toward(velocity.y, 0, 600 * d)
	anim("dor")
	if te > 0.28:
		espera = maxf(espera, 0.15)
		muda("persegue")

func _e_tonto(d: float) -> void:
	velocity.x = move_toward(velocity.x, 0, 900 * d)
	anim("tonto" if spr.sprite_frames.has_animation("tonto") else "dor")
	if te > 2.4:
		postura = 0.0
		muda("persegue")

func _e_morto(d: float) -> void:
	velocity.x = move_toward(velocity.x, 0, 500 * d)
	anim("morre")
	if te > 0.8:
		spr.material.set_shader_parameter("some", clampf((te - 0.8) / 0.9, 0, 1))
	if te > 1.75:
		queue_free()

func _quebra_postura(n: float) -> void:
	postura += n
	if postura >= c.post and estado not in ["tonto", "morto"]:
		postura = c.post
		Som.toca("quebra")
		Efeito.solta(get_parent(), centro(), "anel", {"tam": 90.0, "cor": Color(1, 0.8, 0.35), "dur": 0.4})
		muda("tonto")

## Devolve true quando o golpe foi critico.
func recebe(dano: float, post: float, de: Node2D) -> bool:
	if estado == "morto":
		return false
	var crit := estado == "tonto"
	if crit:
		dano *= 2.2
		postura = 0.0
	vida -= dano
	branco = 1.0
	barra_t = 4.0
	var dx := signf(global_position.x - de.global_position.x)
	if vida <= 0.0:
		_morre(dx)
		return crit
	if crit:
		muda("dor")
		return true
	_quebra_postura(post)
	if estado == "tonto":
		return false
	if c.get("firme", false):
		if estado in ["patrulha", "recupera"]:
			muda("persegue") if estado == "patrulha" else null
	elif estado != "ataca":
		if not c.get("fixa", false):
			velocity.x = dx * 130
		if estado != "prepara" or dano >= 20.0 or especie in ["rastejante", "vespa"]:
			lado = -dx if dx != 0 else lado
			muda("dor")
	return false

func _morre(dx: float) -> void:
	muda("morto")
	velocity = Vector2(dx * 150, -120)
	collision_layer = 0
	for a in get_children():
		if a is Area2D:
			a.collision_layer = 0
	Som.toca("morre_inimigo", -3.0)
	Efeito.solta(get_parent(), centro(), "essencia", {"tam": 80.0, "dur": 0.9})
	Jogo.ganha_essencia(c.ess)
	Jogo.dados.bestiario[especie] = int(Jogo.dados.bestiario.get(especie, 0)) + 1
	caiu.emit(self)

func _draw() -> void:
	if barra_t <= 0.0 or estado == "morto":
		return
	var w := 46.0 if especie != "sentinela" else 84.0
	var p := Vector2(-w * 0.5, -c.corpo[1] - 22)
	draw_rect(Rect2(p - Vector2(1, 1), Vector2(w + 2, 5)), Color(0.03, 0.03, 0.03, 0.85))
	draw_rect(Rect2(p, Vector2(w * clampf(vida / c.vida, 0, 1), 3)), Color(0.72, 0.14, 0.12))
	draw_rect(Rect2(p + Vector2(0, 5), Vector2(w * clampf(postura / c.post, 0, 1), 1)), Color(0.95, 0.78, 0.35))
