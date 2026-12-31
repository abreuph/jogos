class_name Inimigo
extends CharacterBody2D
## Base reutilizavel: patrulha, deteccao, perseguicao, preparo, ataque, recuperacao, tonto e morte.
## O comportamento de cada especie vem da tabela ESPECIES; so o movimento especial tem codigo proprio.

signal caiu(quem: Inimigo)

const G := 1500.0
const ESPECIES := {
	"rastejante": {"vida": 30.0, "post": 18.0, "vel": 62.0, "passada": 22.0, "ve": 250.0, "alc": 135.0, "corpo": [44, 34], "ess": 9, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.48, "ativo": 0.42, "rec": 0.85, "dano": 13.0, "area": [-14, -36, 50, 34], "salto": [330.0, -260.0]}]},
	"cacador": {"vida": 62.0, "post": 38.0, "vel": 74.0, "passada": 56.0, "ve": 330.0, "alc": 135.0, "corpo": [34, 88], "ess": 22, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.62, "ativo": 0.14, "rec": 0.72, "dano": 20.0, "area": [8, -76, 128, 34], "avanco": 260.0},
			{"n": "ataca", "prep": 0.62, "ativo": 0.14, "rec": 0.8, "dano": 18.0, "area": [8, -76, 128, 34], "avanco": 260.0, "rep": 1}]},
	"vespa": {"vida": 24.0, "post": 12.0, "vel": 120.0, "ve": 300.0, "alc": 230.0, "corpo": [38, 36], "ess": 14, "voa": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.55, "ativo": 0.55, "rec": 0.8, "dano": 14.0, "area": [-22, -42, 48, 42], "mergulho": 430.0}]},
	"flor": {"vida": 55.0, "post": 30.0, "vel": 0.0, "ve": 210.0, "alc": 100.0, "corpo": [44, 90], "ess": 20, "fixa": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.58, "ativo": 0.16, "rec": 0.9, "dano": 22.0, "area": [-4, -72, 88, 72]}]},
	"sentinela": {"vida": 170.0, "post": 70.0, "vel": 46.0, "passada": 75.0, "ve": 330.0, "alc": 130.0, "corpo": [70, 150], "ess": 80, "firme": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.92, "ativo": 0.14, "rec": 1.05, "dano": 34.0, "area": [6, -90, 128, 90], "avanco": 60.0, "tremor": 9.0, "indef": true},
			{"n": "varre", "prep": 0.7, "ativo": 0.16, "rec": 0.8, "dano": 24.0, "area": [-10, -120, 138, 80], "avanco": 160.0}]},
	# ------------------------------------------------------------ Reserva Ducke
	"jaguar": {"vida": 58.0, "post": 34.0, "vel": 88.0, "passada": 38.0, "ve": 360.0, "alc": 210.0, "corpo": [72, 48], "ess": 26, "escala": 1.0, "esconde": "espreita", "acorda": 185.0,
		"golpes": [{"n": "ataca", "prep": 0.5, "ativo": 0.5, "rec": 0.8, "dano": 21.0, "area": [-6, -66, 72, 56], "salto": [430.0, -300.0]},
			{"n": "garra", "prep": 0.42, "ativo": 0.16, "rec": 0.6, "dano": 16.0, "area": [10, -74, 78, 60], "avanco": 220.0, "ate": 120.0, "rep": 1}]},
	"aranha": {"vida": 70.0, "post": 40.0, "vel": 66.0, "passada": 51.0, "ve": 330.0, "alc": 260.0, "corpo": [70, 56], "ess": 28, "escala": 1.0, "esconde": "pende", "acorda": 90.0,
		"golpes": [{"n": "ataca", "prep": 0.55, "ativo": 0.18, "rec": 0.75, "dano": 19.0, "area": [8, -58, 84, 54], "avanco": 260.0, "ate": 130.0},
			{"n": "cospe", "prep": 0.65, "ativo": 0.3, "rec": 0.9, "dano": 9.0, "de": 90.0, "tiro": {"v": 330.0, "cor": [0.85, 0.95, 0.85], "tam": 11.0, "encanta": 1.6, "y": -78}}]},
	"macaco": {"vida": 38.0, "post": 20.0, "vel": 96.0, "passada": 37.0, "ve": 400.0, "alc": 340.0, "corpo": [40, 56], "ess": 20, "escala": 1.0, "longe": 170.0,
		"golpes": [{"n": "ataca", "prep": 0.6, "ativo": 0.25, "rec": 0.8, "dano": 15.0, "tiro": {"arco": 0.75, "cor": [0.62, 0.64, 0.58], "tam": 11.0, "y": -88}}]},
	"besouro": {"vida": 80.0, "post": 46.0, "vel": 48.0, "passada": 44.0, "ve": 340.0, "alc": 260.0, "corpo": [84, 56], "ess": 32, "escala": 1.0, "casco": 0.2, "firme": true,
		"golpes": [{"n": "ataca", "prep": 0.75, "ativo": 0.75, "rec": 1.7, "dano": 24.0, "area": [6, -60, 70, 58], "avanco": 400.0, "exposto": true}]},
	"gigante": {"vida": 210.0, "post": 80.0, "vel": 44.0, "passada": 58.0, "ve": 360.0, "alc": 230.0, "corpo": [84, 150], "ess": 95, "firme": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.95, "ativo": 0.14, "rec": 1.15, "dano": 34.0, "area": [10, -90, 130, 90], "avanco": 60.0, "tremor": 9.0, "indef": true, "ate": 170.0},
			{"n": "pisa", "prep": 0.8, "ativo": 0.12, "rec": 0.95, "dano": 18.0, "area": [-10, -30, 70, 30], "tremor": 7.0, "de": 80.0, "onda": {"v": 300.0, "cor": [0.55, 0.75, 0.35], "tam": 34.0}}]},
	# ------------------------------------------------------------ Distrito Industrial
	"operario": {"vida": 78.0, "post": 42.0, "vel": 66.0, "passada": 50.0, "ve": 330.0, "alc": 115.0, "corpo": [36, 88], "ess": 30, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.7, "ativo": 0.14, "rec": 0.85, "dano": 25.0, "area": [6, -84, 86, 84], "avanco": 160.0, "tremor": 3.0},
			{"n": "varre", "prep": 0.5, "ativo": 0.14, "rec": 0.6, "dano": 18.0, "area": [6, -76, 98, 46], "avanco": 200.0}]},
	"automato": {"vida": 95.0, "post": 55.0, "vel": 50.0, "passada": 38.0, "ve": 380.0, "alc": 290.0, "corpo": [46, 92], "ess": 36, "escala": 1.0, "firme": true,
		"golpes": [{"n": "ataca", "prep": 0.8, "ativo": 0.7, "rec": 1.2, "dano": 26.0, "area": [6, -78, 86, 58], "avanco": 430.0, "corre": "investe", "exposto": true}]},
	"salamandra": {"vida": 52.0, "post": 28.0, "vel": 62.0, "passada": 32.0, "ve": 360.0, "alc": 300.0, "corpo": [70, 40], "ess": 26, "escala": 1.0, "longe": 150.0,
		"golpes": [{"n": "ataca", "prep": 0.62, "ativo": 0.55, "rec": 0.8, "dano": 13.0, "tiro": {"v": 300.0, "n": 3, "cada": 0.16, "cor": [1.0, 0.5, 0.15], "tam": 10.0, "y": -34}}]},
	"drone": {"vida": 40.0, "post": 20.0, "vel": 110.0, "ve": 380.0, "alc": 330.0, "corpo": [46, 40], "ess": 24, "voa": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.75, "ativo": 0.3, "rec": 0.9, "dano": 15.0, "tiro": {"v": 380.0, "mira": true, "cor": [1.0, 0.35, 0.3], "tam": 9.0, "y": -22}}]},
	"colosso": {"vida": 260.0, "post": 95.0, "vel": 42.0, "passada": 58.0, "ve": 370.0, "alc": 220.0, "corpo": [86, 156], "ess": 120, "firme": true, "casco": 0.6, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.95, "ativo": 0.14, "rec": 1.25, "dano": 36.0, "area": [10, -96, 136, 96], "avanco": 60.0, "tremor": 10.0, "indef": true, "exposto": true, "onda": {"v": 340.0, "cor": [1.0, 0.5, 0.15], "tam": 38.0}},
			{"n": "varre", "prep": 0.75, "ativo": 0.18, "rec": 0.9, "dano": 27.0, "area": [-10, -120, 150, 90], "avanco": 190.0, "ate": 180.0}]},
	# ------------------------------------------------------------ Porto dos Afogados
	"afogado": {"vida": 88.0, "post": 44.0, "vel": 58.0, "passada": 41.0, "ve": 320.0, "alc": 125.0, "corpo": [38, 88], "ess": 34, "escala": 1.0, "esconde": "submerso", "acorda": 120.0,
		"golpes": [{"n": "ataca", "prep": 0.62, "ativo": 0.26, "rec": 0.85, "dano": 20.0, "area": [6, -80, 70, 60], "avanco": 330.0, "encanta": 1.3}]},
	"piranha": {"vida": 28.0, "post": 14.0, "vel": 130.0, "ve": 300.0, "alc": 130.0, "corpo": [40, 30], "ess": 16, "voa": true, "agua": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.42, "ativo": 1.4, "rec": 1.2, "dano": 12.0, "area": [-20, -36, 50, 38], "mergulho": 380.0}]},
	"caranguejo": {"vida": 105.0, "post": 58.0, "vel": 60.0, "passada": 40.0, "ve": 320.0, "alc": 130.0, "corpo": [88, 50], "ess": 40, "escala": 1.0, "casco": 0.25, "firme": true,
		"golpes": [{"n": "ataca", "prep": 0.65, "ativo": 0.18, "rec": 1.3, "dano": 25.0, "area": [10, -66, 96, 62], "avanco": 300.0, "exposto": true},
			{"n": "ataca", "prep": 0.5, "ativo": 0.16, "rec": 1.1, "dano": 20.0, "area": [10, -66, 96, 62], "avanco": 240.0, "rep": 1, "exposto": true}]},
	"sereia": {"vida": 64.0, "post": 30.0, "vel": 90.0, "ve": 380.0, "alc": 330.0, "corpo": [38, 90], "ess": 36, "voa": true, "baixo": 24.0, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.7, "ativo": 0.3, "rec": 0.8, "dano": 16.0, "tiro": {"v": 230.0, "mira": true, "segue": 1.2, "cor": [0.4, 0.9, 1.0], "tam": 11.0, "y": -64}},
			{"n": "canta", "prep": 0.9, "ativo": 0.35, "rec": 1.0, "dano": 6.0, "area": [-130, -150, 260, 190], "encanta": 2.4, "anel": 150.0, "indef": true}]},
	"enguia": {"vida": 60.0, "post": 28.0, "vel": 105.0, "ve": 320.0, "alc": 190.0, "corpo": [84, 30], "ess": 34, "voa": true, "agua": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.85, "ativo": 0.45, "rec": 1.5, "dano": 15.0, "area": [-40, -36, 90, 40], "mergulho": 420.0, "choque": 125.0}]},
	# ------------------------------------------------------------ Ponta Negra
	"reflexo": {"vida": 86.0, "post": 44.0, "vel": 96.0, "passada": 150.0, "ve": 360.0, "alc": 135.0, "corpo": [34, 90], "ess": 40, "escala": 1.0, "imita": true,
		"golpes": [{"n": "ataca", "prep": 0.42, "ativo": 0.14, "rec": 0.6, "dano": 20.0, "area": [8, -76, 122, 36], "avanco": 280.0},
			{"n": "varre", "prep": 0.5, "ativo": 0.16, "rec": 0.7, "dano": 22.0, "area": [-10, -104, 104, 90], "avanco": 160.0}]},
	"metamorfo": {"vida": 55.0, "post": 34.0, "vel": 78.0, "passada": 28.0, "ve": 330.0, "alc": 105.0, "corpo": [34, 84], "ess": 0, "escala": 1.0, "forma2": "fera",
		"golpes": [{"n": "ataca", "prep": 0.45, "ativo": 0.14, "rec": 0.55, "dano": 16.0, "area": [6, -76, 80, 50], "avanco": 300.0, "rep": 1}]},
	"fera": {"vida": 105.0, "post": 50.0, "vel": 104.0, "passada": 61.0, "ve": 420.0, "alc": 220.0, "corpo": [54, 98], "ess": 58, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.52, "ativo": 0.16, "rec": 0.7, "dano": 24.0, "area": [6, -96, 104, 84], "avanco": 260.0, "rep": 1, "ate": 140.0},
			{"n": "pula", "prep": 0.6, "ativo": 0.6, "rec": 0.9, "dano": 26.0, "area": [-10, -90, 84, 84], "salto": [400.0, -380.0], "de": 90.0}]},
	"espectro": {"vida": 60.0, "post": 30.0, "vel": 96.0, "ve": 380.0, "alc": 170.0, "corpo": [38, 80], "ess": 38, "voa": true, "baixo": 6.0, "some": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.55, "ativo": 0.4, "rec": 0.8, "dano": 21.0, "area": [-10, -80, 74, 74], "mergulho": 390.0}]},
	"mascara": {"vida": 58.0, "post": 28.0, "vel": 90.0, "ve": 400.0, "alc": 350.0, "corpo": [50, 66], "ess": 36, "voa": true, "escala": 1.0,
		"golpes": [{"n": "ataca", "prep": 0.8, "ativo": 0.35, "rec": 1.0, "dano": 15.0, "tiro": {"v": 270.0, "mira": true, "n": 3, "leque": 0.34, "cor": [0.5, 0.95, 1.0], "tam": 9.0, "y": -30}}]},
	"guardiao": {"vida": 120.0, "post": 60.0, "vel": 66.0, "passada": 54.0, "ve": 360.0, "alc": 150.0, "corpo": [40, 100], "ess": 60, "escala": 1.0, "copia": true,
		"golpes": [{"n": "ataca", "prep": 0.72, "ativo": 0.16, "rec": 0.8, "dano": 27.0, "area": [4, -110, 104, 104], "avanco": 200.0},
			{"n": "ataca", "prep": 0.45, "ativo": 0.0, "rec": 0.0, "dano": 0.0, "area": [0, 0, 1, 1], "finge": 2},
			{"n": "estoca", "prep": 0.38, "ativo": 0.16, "rec": 0.85, "dano": 24.0, "area": [8, -84, 128, 34], "avanco": 420.0, "nunca": true}]}}

var especie := "rastejante"
var c: Dictionary
var vida := 1.0
var postura := 0.0
var estado := "patrulha"
var te := 0.0
var lado := -1.0
var casa := Vector2.ZERO
var alvo: Node2D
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
var falso := false       # copia do Guardiao Ilusorio: nao fere e some com um toque
var copiou := false
var poca: Node2D         # agua onde vive
var arco := false        # no ar, fora da agua
var teto := 0.0          # de onde a aranha pende
var disparos := 0
var solto := false       # invocado por chefe: persegue mesmo sem ver

func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_ON
	c = ESPECIES[especie]
	vida = c.vida
	casa = global_position
	if c.has("esconde") and not solto:
		estado = "escondido"
	collision_layer = 0
	collision_mask = Combate.C_TERRENO | Combate.C_PLATAFORMA | Combate.C_BARREIRA
	Combate.corpo(self, Vector2(c.corpo[0], c.corpo[1]))
	Combate.area_ferida(self, Vector2(c.corpo[0] + 10, c.corpo[1]), Vector2(0, -c.corpo[1] * 0.5), Combate.C_FERIDO_INIMIGO).name = "Ferida"
	spr = Folha.cria(especie)
	spr.material = ShaderMaterial.new()
	spr.material.shader = load("res://scripts/world/brilho.gdshader")
	spr.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF      # virar de lado e na hora
	add_child(spr)
	anim("parado")
	if estado == "escondido":
		_esconde()
	if c.get("agua", false):
		poca = mundo.agua_em(global_position)
	if falso:
		spr.modulate = Color(0.8, 0.7, 1.0, 0.55)

func anim(n: String, vel := 1.0) -> void:
	if not spr.sprite_frames.has_animation(n):
		n = "parado"
	if spr.animation != n or (not spr.is_playing() and spr.sprite_frames.get_animation_loop(n)):
		spr.play(n)
	spr.speed_scale = vel

## Passo no ritmo da velocidade real: o pe que apoia nao patina. passada = velocidade em que a animacao foi desenhada.
func anda() -> void:
	anim("anda", clampf(absf(velocity.x) / c.passada, 0.35, 3.6) * (-1.0 if velocity.x * lado < -4.0 else 1.0))      # recuando, as pernas andam para tras

func muda(e: String) -> void:
	estado = e
	te = 0.0

func centro() -> Vector2:
	return global_position + Vector2(0, -c.corpo[1] * 0.5)

func _physics_process(d: float) -> void:
	te += d
	espera -= d
	alvo = mundo.presa()
	barra_t -= d
	branco = maxf(0.0, branco - d * 7.0)
	spr.material.set_shader_parameter("branco", branco)
	if postura > 0.0 and estado != "tonto":
		postura = maxf(0.0, postura - c.post * 0.12 * d)
	call("_e_" + estado, d)
	if (not c.get("voa", false) and estado != "escondido") or estado == "morto" or arco:
		velocity.y += G * d
	var antes := global_position
	_firma(d)
	move_and_slide()
	if not solto and mundo.area_segura(global_position) and not mundo.area_segura(antes):      # nem no embalo de um golpe ele entra na area segura
		global_position.x = antes.x
		velocity.x = 0.0
		if mundo.area_segura(global_position):
			global_position = antes
			velocity = Vector2.ZERO
	if poca and estado != "morto":
		_na_agua()
	elif estado != "morto" and is_on_floor() and not solto and mundo.nos_espinhos(global_position):      # os espinhos nao escolhem lado
		_morre(-lado)
	spr.scale = Vector2(lado, 1.0)
	queue_redraw()

## O desenho e mais largo que a colisao: afasta da parede quem entraria nela, e puxa para dentro quem ficou parado com meio corpo no vazio.
func _firma(d: float) -> void:
	if c.get("voa", false) or poca or estado == "escondido" or absf(global_position.x - alvo.global_position.x) > 900.0:
		return
	var l: Dictionary = spr.sprite_frames.get_meta("larguras", {})
	if l.has(spr.animation) and not c.get("fixa", false):
		var q: Array = l[spr.animation][mini(spr.frame, l[spr.animation].size() - 1)]
		var esq: float = minf(-q[0] if lado > 0.0 else q[1], 110.0) - 14.0
		var dir: float = minf(q[1] if lado > 0.0 else -q[0], 110.0) - 14.0
		var e := _parede(-esq)
		var r := _parede(dir)
		if (e > 0.0) != (r > 0.0) and not test_move(global_transform, Vector2(signf(e - r) * 4.0, 0)):
			global_position.x += signf(e - r) * minf(maxf(e, r), 150.0 * d)
	if is_on_floor() and estado in ["dor", "tonto", "morto", "recupera", "prepara"] and absf(velocity.x) < 80.0:
		var pe := Vector2(-c.corpo[0] * 0.5, c.corpo[0] * 0.5)
		if l.has(spr.animation):
			var q: Array = l[spr.animation][mini(spr.frame, l[spr.animation].size() - 1)]
			pe = Vector2(q[2] + 5, q[3] - 5) if lado > 0.0 else Vector2(-q[3] + 5, -q[2] - 5)
		var a := _tem_chao(pe.x)
		var b := _tem_chao(pe.y)
		if a != b:
			velocity.x = 70.0 if b else -70.0

## Quanto o alcance dx entra na parede (0: livre).
func _parede(dx: float) -> float:
	var m := 0.0
	for y in [-14.0, -c.corpo[1] * 0.5]:      # degrau e parede
		var o := global_position + Vector2(0, y)
		var r := get_world_2d().direct_space_state.intersect_ray(PhysicsRayQueryParameters2D.create(o, o + Vector2(dx, 0), Combate.C_TERRENO))
		if not r.is_empty():
			m = maxf(m, absf(dx) - absf(r.position.x - o.x))
	return m

func _tem_chao(dx: float) -> bool:
	var q := PhysicsRayQueryParameters2D.create(global_position + Vector2(dx, -8), global_position + Vector2(dx, 14), Combate.C_TERRENO | Combate.C_PLATAFORMA)
	return not get_world_2d().direct_space_state.intersect_ray(q).is_empty()

func _dist() -> Vector2:
	return alvo.centro() - centro()

func _ve_alvo() -> bool:
	if alvo == null or alvo.estado == "morto":
		return false
	if solto:
		return true
	if mundo.area_segura(alvo.global_position):
		return false
	var v := _dist()
	if poca:
		return absf(v.x) < c.ve and absf(v.y) < 260.0
	if absf(v.x) > c.ve or absf(v.y) > (240.0 if c.get("voa", false) else 110.0):
		return false
	var q := PhysicsRayQueryParameters2D.create(centro(), alvo.centro(), Combate.C_TERRENO | Combate.C_BARREIRA)
	return get_world_2d().direct_space_state.intersect_ray(q).is_empty()

func _beirada() -> bool:
	if mundo.area_segura(global_position + Vector2(lado * (c.corpo[0] * 0.5 + 24), 0)) and not mundo.area_segura(global_position):      # a area segura e como uma beirada
		return true
	var q := PhysicsRayQueryParameters2D.create(global_position + Vector2(lado * (c.corpo[0] * 0.5 + 10), -8), global_position + Vector2(lado * (c.corpo[0] * 0.5 + 10), 22), Combate.C_TERRENO | Combate.C_PLATAFORMA)
	return get_world_2d().direct_space_state.intersect_ray(q).is_empty()

func _e_patrulha(d: float) -> void:
	if c.get("voa", false):
		var p := casa + Vector2(sin(te * 0.8 + fase) * 70, cos(te * 1.7 + fase) * 16)
		velocity = ((p - global_position) * 2.2).limit_length(c.vel)
		lado = signf(velocity.x) if absf(velocity.x) > 8 else lado
		anim("anda")
	elif c.get("fixa", false):
		velocity.x = 0
		anim("parado")
	else:
		var indo := fmod(te + fase, 5.0) < 3.0
		velocity.x = lado * c.vel * 0.55 if indo else 0.0
		if indo:
			anda()
		else:
			anim("parado", 0.7)
		if indo and is_on_floor() and (_beirada() or is_on_wall() or (absf(global_position.x - casa.x) > 130 and signf(global_position.x - casa.x) == lado)):
			lado = -lado
			velocity.x = 0
	if _ve_alvo():
		Som.toca("alerta", -14.0)
		muda("persegue")

func _e_persegue(d: float) -> void:
	var v := _dist()
	if not solto and (mundo.area_segura(alvo.global_position) or mundo.area_segura(global_position)):      # Uira esta a salvo: desiste e volta para casa
		muda("volta")
		return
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
	if poca:
		var q: Vector2 = Vector2(alvo.global_position.x - lado * 60.0, maxf(alvo.centro().y, poca.global_position.y + poca._nivel() + 46.0))
		velocity = velocity.move_toward((q - global_position).limit_length(1.0) * c.vel * 1.3 if absf(q.x - global_position.x) > 14 or absf(q.y - global_position.y) > 14 else Vector2.ZERO, 500 * d)
		anim("anda")
		perto = absf(v.x) < c.alc
	elif c.get("voa", false):
		var dist: float = 190.0 if c.golpes[0].has("tiro") else 150.0
		var q: Vector2 = Vector2(alvo.centro().x, _altura_alvo()) + Vector2(-lado * dist, (-c.baixo if c.has("baixo") else -115.0) + sin(mundo.relogio * 4.0 + fase) * 14)
		velocity = velocity.move_toward((q - global_position).limit_length(1.0) * c.vel * 1.3 if q.distance_to(global_position) > 12 else Vector2.ZERO, 500 * d)
		anim("anda")
		perto = v.length() < c.alc and (v.y > 30 or c.has("baixo") or c.golpes[0].has("tiro"))
	elif c.get("fixa", false):
		anim("parado")
	elif absf(v.x) < maxf(c.corpo[0] * 0.5 + 40.0, c.get("longe", 0.0)) and absf(v.y) < 60.0 and not (is_on_wall() or _beira_atras()):      # perto demais: abre espaco sem dar as costas
		velocity.x = move_toward(velocity.x, -lado * c.vel, 600 * d)
		anda()
	elif perto or (is_on_floor() and _beirada()):
		velocity.x = move_toward(velocity.x, 0, 700 * d)
		anim("parado")
	else:
		velocity.x = move_toward(velocity.x, lado * c.vel * 1.5, 600 * d)
		anda()
	if perto and espera <= 0.0 and _ve_alvo():
		_escolhe()
	elif c.get("casco", 1.0) < 0.5 and perto and absf(velocity.x) < 5.0:
		anim("casco")
	elif c.get("imita", false) and alvo is Uira and absf(v.x) < 190.0:      # copia o que Uira faz
		if alvo.estado in ["golpe", "ataca"] and alvo.te < 0.05 and espera < 0.5:
			_escolhe()
		elif alvo.estado == "esquiva" and is_on_floor():
			velocity.x = -lado * 330.0
			espera = maxf(espera, 0.2)

func _e_volta(d: float) -> void:
	var v := casa - global_position
	if absf(v.x) > 4.0:
		lado = signf(v.x)
	if c.get("voa", false):
		velocity = velocity.move_toward(v.limit_length(1.0) * c.vel * 1.3, 500 * d)
		anim("anda")
	elif not c.get("fixa", false):
		velocity.x = move_toward(velocity.x, lado * c.vel * 1.3, 600 * d)
		anda()
	if v.length() < 24.0 or te > 6.0 or (te > 0.3 and is_on_wall()):
		muda("patrulha")
		return
	if te > 0.6 and _ve_alvo() and not mundo.area_segura(global_position):
		muda("persegue")

func _escolhe() -> void:
	var dx := absf(_dist().x)
	var op := range(c.golpes.size()).filter(func(k): return dx >= c.golpes[k].get("de", 0.0) and dx <= c.golpes[k].get("ate", 9999.0) and not c.golpes[k].has("nunca"))
	if op.is_empty():
		espera = 0.2
		return
	if c.get("copia", false) and not falso and not copiou and vida < c.vida * 0.75:
		_copia()
		return
	var i: int = op.pick_random()
	if i == ultimo and op.size() > 1 and randf() < 0.6:
		i = op[(op.find(i) + 1) % op.size()]
	ultimo = i
	golpe = c.golpes[i]
	reps = golpe.get("rep", 0)
	_comeca()

func _comeca() -> void:
	bateu = false
	disparos = 0
	muda("prepara")
	anim(golpe.n + "_prep")
	if golpe.get("indef", false):
		Efeito.solta(self, Vector2(0, -c.corpo[1] - 14), "alerta", {"tam": 30.0, "dur": 0.45, "cor": Color(1, 0.25, 0.2)})

var _piso := INF
## Altura do peito de Uira contada do ultimo chao dele: quem voa nao sobe junto com o pulo. Se ele cai mais fundo, acompanha.
func _altura_alvo() -> float:
	var y: float = alvo.global_position.y
	if not alvo is CharacterBody2D or alvo.is_on_floor() or _piso == INF or absf(y - _piso) > 170.0:
		_piso = y
	return maxf(_piso, y) + alvo.centro().y - y

## Quem voa sobe um pouco ao armar o golpe, mas desce se ja passou da propria altura: sem isso subia a cada tiro ate a lanca nao alcancar.
func _voo_y(sobe: float) -> float:
	if poca:
		return sobe
	return 55.0 if _altura_alvo() - global_position.y > float(c.get("baixo", 115.0)) + 8.0 else sobe

func _e_prepara(d: float) -> void:
	velocity = velocity.move_toward(Vector2(-lado * 26, _voo_y(-30.0)) if c.get("voa", false) else Vector2(0, velocity.y), 700 * d)
	if te >= golpe.prep and golpe.has("finge"):      # ataque falso: comeca um golpe e solta outro
		golpe = c.golpes[golpe.finge]
		_comeca()
		return
	if te >= golpe.prep:
		muda("ataca")
		anim(golpe.get("corre", golpe.n))
		Som.toca("rosna" if c.get("firme", false) else "bote", -8.0)
		if golpe.has("salto"):
			velocity = Vector2(lado * golpe.salto[0], golpe.salto[1])
		if golpe.has("anel"):
			Efeito.solta(get_parent(), centro(), "anel", {"tam": golpe.anel, "cor": Color(0.5, 0.9, 1), "dur": 0.4})
			Som.toca("canto", -8.0)
		if golpe.has("choque") and alvo.global_position.y < poca.global_position.y + poca._nivel() + 14.0:
			_choque()
		elif golpe.has("mergulho") and poca and alvo.global_position.y < poca.global_position.y + poca._nivel() + 10.0:      # salta para fora da agua
			var alto: float = clampf(global_position.y - alvo.centro().y + 26.0, 80.0, 250.0)
			velocity = Vector2(0, -sqrt(2.0 * G * alto))
			velocity.x = clampf((alvo.global_position.x - global_position.x) / (-velocity.y / G), -330.0, 330.0)
			arco = true
			Som.toca("onda", -12.0, 1.5)
		elif golpe.has("mergulho"):
			velocity = (alvo.centro() + Vector2(lado * 40, 10) - centro()).normalized() * golpe.mergulho

func _e_ataca(d: float) -> void:
	if golpe.has("tiro"):
		_atira()
		if c.get("voa", false):
			velocity.y = move_toward(velocity.y, _voo_y(minf(velocity.y, 0.0)), 700 * d)
	if arco:
		lado = signf(velocity.x) if absf(velocity.x) > 10.0 else lado
		spr.rotation = clampf(velocity.y * 0.0015, -0.7, 0.7) * lado
		if velocity.y > 0.0 and global_position.y > poca.global_position.y + poca._nivel() + 40.0:
			arco = false
			spr.rotation = 0.0
			velocity *= 0.3
			Efeito.solta(get_parent(), Vector2(global_position.x, poca.global_position.y + poca._nivel()), "poeira", {"tam": 40.0, "dur": 0.4})
			muda("recupera")
			return
	if golpe.has("avanco"):
		var colado: bool = _dist().x * lado < c.corpo[0] * 0.5 + 34.0      # nao atravessa o jogador
		velocity.x = lado * golpe.avanco if not colado and not (is_on_floor() and _beirada()) else 0.0
	if not bateu and golpe.has("area") and not falso:
		var a: Array = golpe.area
		var r := Rect2(global_position + Vector2(a[0] if lado > 0 else -a[0] - a[2], a[1]), Vector2(a[2], a[3]))
		for o in Combate.alvos(self, r, Combate.C_FERIDO_UIRA):
			if Combate.tapado(self, o):
				continue
			var res: String = o.recebe_golpe(golpe.dano, self, {"indefensavel": golpe.get("indef", false)})
			if res == "nada":
				continue
			bateu = true
			if res == "dano" and golpe.has("encanta") and o is Uira:
				o.encanto = golpe.encanta
			if res == "aparo":
				velocity = Vector2(-lado * 120, 0)
				_quebra_postura(c.post * 0.62)
				if estado != "tonto":
					muda("recupera")
				return
	if te >= golpe.ativo and not arco or (golpe.has("mergulho") and not arco and (is_on_floor() or is_on_wall())):
		if golpe.has("onda"):
			_onda()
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
		velocity.y = move_toward(velocity.y, _voo_y(0.0), 900 * d)
	if te > 0.28 and (is_on_floor() or c.get("voa", false) or poca):
		anim("tonto" if golpe.has("exposto") and te < golpe.rec - 0.15 else "parado", 0.6)
	if te >= golpe.rec:
		if c.get("some", false):
			muda("some")
			return
		espera = randf_range(0.25, 0.8)
		muda("persegue")

func _e_dor(d: float) -> void:
	velocity.x = move_toward(velocity.x, 0, 800 * d)
	if c.get("voa", false):
		velocity.y = move_toward(velocity.y, 0, 600 * d)
	anim("dor")
	if te > 0.28:
		espera = maxf(espera, 0.15)
		if c.has("forma2") and vida <= c.vida * 0.55:
			muda("forma")
			return
		if c.get("some", false) and randf() < 0.6:
			muda("some")
			return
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

# ---------------------------------------------------------- comportamentos especiais
## Escondido: jaguar deitado na sombra, aranha pendurada no alto, afogado sob o piso molhado. Sempre ha um sinal antes.
func _esconde() -> void:
	match c.esconde:
		"espreita":
			spr.modulate = Color(0.45, 0.55, 0.5, 0.8)
			lado = signf(randf() - 0.5)
		"pende":
			teto = mundo.teto_acima(global_position.x, global_position.y - 60.0)
			casa = global_position
			global_position.y = maxf(teto + 96.0, global_position.y - 260.0)
			reset_physics_interpolation()
		"submerso":
			spr.modulate.a = 0.0

func _e_escondido(d: float) -> void:
	velocity = Vector2.ZERO
	match c.esconde:
		"espreita": anim("espreita", 0.6)
		"pende": anim("pende", 0.7)
	if c.esconde == "submerso" and fmod(te + fase, 0.7) < d and absf(_dist().x) < 420.0:      # bolhas denunciam
		Efeito.solta(get_parent(), global_position + Vector2(randf_range(-16, 16), -4), "essencia", {"tam": 18.0, "dur": 0.6, "cor": Color(0.5, 0.9, 1)})
	var v := alvo.global_position - casa
	if alvo.estado != "morto" and not mundo.area_segura(alvo.global_position) and absf(v.x) < c.acorda and absf(v.y) < 130.0:
		_acorda()

func _acorda() -> void:
	Som.toca("alerta", -10.0)
	lado = signf(_dist().x) if _dist().x != 0.0 else lado
	muda("acorda")
	Efeito.solta(self, Vector2(0, -c.corpo[1] - 16), "alerta", {"tam": 26.0, "dur": 0.4, "cor": Color(1, 0.8, 0.3)})

func _e_acorda(d: float) -> void:
	spr.modulate = spr.modulate.lerp(Color.WHITE, minf(1.0, d * 9.0))
	match c.esconde:
		"espreita":
			anim("ataca_prep")
			if te > 0.45:
				spr.modulate = Color.WHITE
				golpe = c.golpes[0]
				bateu = false
				muda("prepara")
				te = golpe.prep
		"pende":
			anim("pende", 2.0)
			if te < 0.35:
				velocity = Vector2.ZERO
			if is_on_floor() and te > 0.4:
				mundo.treme(3.0)
				Som.toca("impacto", -10.0)
				Efeito.solta(get_parent(), global_position, "poeira", {"tam": 60.0, "dur": 0.5})
				espera = 0.5
				teto = 0.0
				muda("persegue")
		"submerso":
			anim("emerge")
			if te - d <= 0.0:
				Som.toca("onda", -9.0)
				Efeito.solta(get_parent(), global_position, "poeira", {"tam": 60.0, "dur": 0.5})
			if te > 0.6:
				spr.modulate = Color.WHITE
				espera = 0.35
				muda("persegue")

## Quem vive na agua nao sai dela, a nao ser no salto.
func _na_agua() -> void:
	var o: Dictionary = poca.o
	global_position.x = clampf(global_position.x, poca.global_position.x + 34.0, poca.global_position.x + o.w * 32.0 - 34.0)
	if not arco:
		global_position.y = clampf(global_position.y, poca.global_position.y + poca._nivel() + 40.0, poca.global_position.y - 4.0)

func _beira_atras() -> bool:
	lado = -lado
	var b := _beirada()
	lado = -lado
	return b

func _atira() -> void:
	var tt: Dictionary = golpe.tiro
	var n: int = tt.get("n", 1)
	var cor := Color(tt.cor[0], tt.cor[1], tt.cor[2])
	var onde := global_position + Vector2(lado * (c.corpo[0] * 0.5 + 8), tt.get("y", -40))
	while disparos < n and te >= disparos * float(tt.get("cada", 0.0)):
		var op := {"cor": cor, "tam": tt.tam, "dono": self, "alvo": alvo, "segue": tt.get("segue", 0.0), "encanta": tt.get("encanta", 0.0), "dur": 2.6}
		var v := Vector2(lado * float(tt.get("v", 300.0)), 0)
		if tt.has("arco"):
			var tv: float = tt.arco
			var a := alvo.global_position + Vector2(alvo.velocity.x * 0.25, 0)
			op.g = 900.0
			op.marca = a
			op.voo = tv
			v = Vector2(clampf((a.x - onde.x) / tv, -520, 520), (a.y - 10.0 - onde.y) / tv - 0.5 * op.g * tv)
		elif tt.has("mira"):
			v = (alvo.centro() - onde).normalized() * tt.v
			if tt.has("leque"):
				v = v.rotated((disparos - (n - 1) * 0.5) * tt.leque)
		var p := Projetil.new()
		p.setup("bola", onde, v, golpe.dano, false, op)
		get_parent().add_child(p)
		Som.toca("tiro", -10.0, 1.0 + randf() * 0.15)
		disparos += 1

func _onda() -> void:
	var w: Dictionary = golpe.onda
	var p := Projetil.new()
	p.setup("onda", global_position + Vector2(lado * (c.corpo[0] * 0.5 + 30), 0), Vector2(lado * w.v, 0), golpe.dano * 0.6, false, {"cor": Color(w.cor[0], w.cor[1], w.cor[2]), "tam": w.tam, "dur": 0.75, "dono": self})
	get_parent().add_child(p)

## A enguia energiza a superficie em volta dela: quem esta na agua ou em cima da boia leva.
func _choque() -> void:
	var topo: float = poca.global_position.y + poca._nivel()
	var p := Projetil.new()
	p.setup("choque", Vector2(global_position.x, topo), Vector2.ZERO, golpe.dano, false, {"espera": 0.0, "dur": 0.4, "cor": Color(0.55, 0.95, 1), "caixa": Rect2(-golpe.choque, -26, golpe.choque * 2.0, 90), "dono": self})
	get_parent().add_child(p)
	velocity = Vector2.ZERO

## Espectro: some, um sinal roxo mostra onde volta.
func _e_some(d: float) -> void:
	velocity = velocity.move_toward(Vector2.ZERO, 900 * d)
	anim("parado")
	if te < 0.35:
		spr.modulate.a = 1.0 - te / 0.35
		return
	if te - d < 0.35:
		$Ferida.collision_layer = 0
		var s: float = -alvo.lado if randf() < 0.7 else alvo.lado
		var onde := Vector2(alvo.global_position.x + s * 130.0, alvo.global_position.y - 8.0)
		if mundo.solido(int(onde.x / 32.0), int((onde.y - 40.0) / 32.0)):
			onde.x = alvo.global_position.x - s * 130.0
		if mundo.solido(int(onde.x / 32.0), int((onde.y - 40.0) / 32.0)):
			onde = casa
		if not solto and mundo.area_segura(onde):      # nao reaparece dentro da area segura
			onde = global_position
		global_position = onde
		reset_physics_interpolation()
		Efeito.solta(get_parent(), onde + Vector2(0, -40), "anel", {"tam": 60.0, "cor": Color(0.8, 0.6, 1), "dur": 0.6})
	if te > 0.95:
		spr.modulate.a = minf((te - 0.95) / 0.3, 1.0)
	if te > 1.3:
		$Ferida.collision_layer = Combate.C_FERIDO_INIMIGO
		spr.modulate.a = 1.0
		lado = signf(_dist().x) if _dist().x != 0.0 else lado
		espera = 0.15
		muda("persegue")

## Metamorfo: a capa rasga e a fera sai com a vida dela.
func _e_forma(d: float) -> void:
	velocity.x = move_toward(velocity.x, 0, 900 * d)
	anim("muda")
	if te - d <= 0.0:
		Som.toca("rugido", -10.0, 1.4)
	if te < 0.95:
		return
	var f := Inimigo.new()
	f.especie = c.forma2
	f.mundo = mundo
	f.lado = lado
	f.position = position
	f.solto = solto
	get_parent().add_child(f)
	f.caiu.connect(func(q): caiu.emit(q))
	f.espera = 0.4
	f.estado = "persegue"
	Efeito.solta(get_parent(), centro(), "anel", {"tam": 90.0, "cor": Color(0.9, 0.4, 0.8), "dur": 0.4})
	Jogo.dados.bestiario[especie] = int(Jogo.dados.bestiario.get(especie, 0)) + 1
	queue_free()

func _copia() -> void:
	copiou = true
	espera = 0.5
	Som.toca("clone", -4.0)
	for s in [-1.0, 1.0]:
		var x: float = alvo.global_position.x + s * 150.0
		if mundo.solido(int(x / 32.0), int((global_position.y - 40.0) / 32.0)):
			continue
		var f := Inimigo.new()
		f.especie = especie
		f.mundo = mundo
		f.falso = true
		f.solto = solto
		f.position = Vector2(x, global_position.y - 2.0)
		get_parent().add_child(f)
		f.espera = 0.3 + randf() * 0.5
		f.estado = "persegue"

## Couraca: pela frente quase nada passa, salvo quando esta exposto.
func _blindado(de: Node2D) -> bool:
	if not c.has("casco") or estado in ["tonto", "escondido"] or (estado == "recupera" and golpe.has("exposto")):
		return false
	return signf(de.global_position.x - global_position.x) == lado

## Devolve true quando o golpe foi critico.
func recebe(dano: float, post: float, de: Node2D) -> bool:
	if estado in ["morto", "forma"]:
		return false
	if falso:
		_morre(0.0)
		return false
	var crit := estado == "tonto"
	if crit:
		dano *= 2.2 * Jogo.crit_mult()
		postura = 0.0
	elif _blindado(de):
		dano *= c.casco
		Som.toca("defesa", -6.0, 0.8)
		Efeito.solta(get_parent(), centro() + Vector2(lado * c.corpo[0] * 0.5, 0), "faisca", {"tam": 44.0, "cor": Color(1, 0.85, 0.5)})
	if estado in ["escondido", "acorda"]:
		spr.modulate = Color.WHITE
		teto = 0.0
	if arco:
		arco = false
		spr.rotation = 0.0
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
		if estado in ["patrulha", "escondido", "acorda"]:
			muda("persegue")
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
	if falso:
		spr.modulate.a = 0.4
		return
	Jogo.ganha_essencia(c.ess)
	Jogo.dados.bestiario[especie] = int(Jogo.dados.bestiario.get(especie, 0)) + 1
	caiu.emit(self)

func _draw() -> void:
	if teto != 0.0 and estado in ["escondido", "acorda"]:      # fio da teia
		draw_line(Vector2(0, teto - global_position.y), Vector2(0, -66), Color(0.8, 0.9, 0.8, 0.6), 1.5)
	if barra_t <= 0.0 or estado == "morto":
		return
	var w := 46.0 if c.vida < 150.0 else 84.0
	var p := Vector2(-w * 0.5, -c.corpo[1] - 22)
	draw_rect(Rect2(p - Vector2(1, 1), Vector2(w + 2, 5)), Color(0.03, 0.03, 0.03, 0.85))
	draw_rect(Rect2(p, Vector2(w * clampf(vida / c.vida, 0, 1), 3)), Color(0.72, 0.14, 0.12))
	draw_rect(Rect2(p + Vector2(0, 5), Vector2(w * clampf(postura / c.post, 0, 1), 1)), Color(0.95, 0.78, 0.35))
