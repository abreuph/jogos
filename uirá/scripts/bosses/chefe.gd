class_name Chefe
extends CharacterBody2D
## Base de todos os chefes: vida, postura, filas de golpes, avisos, clones, tontura, transformacao e purificacao.
## Cada chefe define folha, corpo, medidas e os estados _e_<golpe>.

signal purificado
signal fase2

const G := 1500.0

var vida_total := 520.0
var post_total := 110.0
var vida := 520.0
var postura := 0.0
var pisoes := 0          # golpes descendentes seguidos que levou
var t_pisao := 0.0
var fase := 1
var estado := "espera"
var te := 0.0
var lado := -1.0
var alvo: Node2D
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
var spr: AnimatedSprite2D
var area: Area2D
var cor_luz := Color(1.0, 0.5, 0.2)
var _rastro := 0.0
var flutua := false      # sem gravidade
var alto := 58.0         # altura do centro do corpo
var exposto := 1.0       # multiplicador de dano enquanto cansado

static func cria(id: String) -> Chefe:
	return load("res://scripts/bosses/%s.gd" % id).new()

## Folha, corpo que colide e corpo que se fere.
func monta(folha: String, corpo: Vector2, ferida: Vector2, luz_y: float, sombra: float) -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_ON
	collision_layer = 0
	collision_mask = Combate.C_TERRENO | Combate.C_BARREIRA
	Combate.corpo(self, corpo)
	area = Combate.area_ferida(self, ferida, Vector2(0, -ferida.y * 0.5 - 2), Combate.C_FERIDO_INIMIGO)
	veste(folha)
	Sombra.poe(self, mundo, sombra)
	if not clone:
		var l := Util.luz(cor_luz, 330, 0.8)
		l.position = Vector2(0, luz_y)
		add_child(l)
	vida = vida_total
	anim("parado")

func veste(folha: String) -> void:
	if spr:
		spr.queue_free()
	spr = Folha.cria(folha)
	spr.material = ShaderMaterial.new()
	spr.material.shader = load("res://scripts/world/brilho.gdshader")
	spr.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	add_child(spr)

func anim(n: String, v := 1.0) -> void:
	if spr.animation != n or (not spr.is_playing() and spr.sprite_frames.get_animation_loop(n)):
		spr.play(n, v)
	spr.speed_scale = v

func muda(e: String) -> void:
	estado = e
	te = 0.0
	bateu = false

func centro() -> Vector2:
	return global_position + Vector2(0, -alto)

func some(k: float) -> void:
	spr.material.set_shader_parameter("some", k)

func rapido() -> float:
	return 1.0 if fase == 1 else 0.78

func comeca() -> void:
	muda("pensa")

func _physics_process(d: float) -> void:
	te += d
	t_pisao -= d
	if not is_instance_valid(alvo):
		alvo = mundo.uira
	branco = maxf(0, branco - d * 7)
	spr.material.set_shader_parameter("branco", branco)
	if estado != "tonto":
		postura = maxf(0, postura - 5.0 * d)
	call("_e_" + estado, d)
	_move(d)
	spr.scale.x = lado

func _move(d: float) -> void:
	if estado != "sumido" and not flutua:
		velocity.y += G * d
	move_and_slide()
	if not clone:
		global_position.x = clampf(global_position.x, esq + 40, dir - 40)

func _olha() -> void:
	var dx := alvo.global_position.x - global_position.x
	if absf(dx) > 8:
		lado = signf(dx)

func _para(d: float, f := 1500.0) -> void:
	velocity.x = move_toward(velocity.x, 0, f * d)

func _comecou(d: float) -> bool:
	return te - d <= 0.0

## Passou agora pelo instante s?
func _passou(s: float, d: float) -> bool:
	return te >= s and te - d < s

func _e_espera(d: float) -> void:
	_para(d)
	anim("parado")

func _e_pensa(d: float) -> void:
	_para(d)
	_olha()
	anim("parado", 1.4)
	if alvo.estado == "morto":
		anim("ri" if spr.sprite_frames.has_animation("ri") else "parado")
		return
	if te < (0.55 if fase == 1 else 0.3):
		return
	if fila.is_empty():
		_planeja()
	_proximo()

## Lista de sequencias possiveis agora; o chefe nao repete as ultimas.
func _opcoes() -> Array:
	return [["cansa"]]

func _planeja() -> void:
	var livres := _opcoes().filter(func(o): return not str(o) in ultimas)
	fila = livres.pick_random().duplicate()
	ultimas.append(str(fila))
	if ultimas.size() > 3:
		ultimas.pop_front()

func _proximo() -> void:
	var a: String = fila.pop_front() if not fila.is_empty() else "pensa"
	passo = 0
	_olha()
	muda(a)

func _fim() -> void:
	if fila.is_empty():
		muda("pensa")
	else:
		_proximo()

func _bate(a: Array, dano: float, op := {}) -> String:
	if bateu:
		return "nada"
	var saiu := "nada"
	var r := Rect2(global_position + Vector2(a[0] if lado > 0 else -a[0] - a[2], a[1]), Vector2(a[2], a[3]))
	for o in Combate.alvos(self, r, Combate.C_FERIDO_UIRA):
		var res: String = o.recebe_golpe(dano * (0.5 if clone else 1.0), self, op)
		if res == "nada":
			continue
		bateu = true
		saiu = res
		if res == "aparo" and not clone:
			_aparado()
		elif clone:
			_some_clone()
	return saiu

func _aparado() -> void:
	velocity.x = -lado * 200
	_postura(34.0)
	if estado != "tonto":
		fila.clear()
		muda("cansa")

func tiro(tp: String, onde: Vector2, v: Vector2, dano: float, op := {}) -> Projetil:
	var p := Projetil.new()
	p.dono = self
	p.alvo = alvo
	p.setup(tp, onde, v, dano, false, op)
	get_parent().add_child(p)
	return p

func _e_cansa(d: float) -> void:
	_para(d)
	anim("cansado")
	if te > (1.5 if fase == 1 else 1.3):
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
	anim("ruge" if spr.sprite_frames.has_animation("ruge") else "raiz")

func _e_purifica(d: float) -> void:
	_para(d)
	anim("purifica" if te > 0.6 else "dor")

func _e_livre(d: float) -> void:
	_para(d)
	anim("livre")

func _some_clone() -> void:
	if estado == "dissolve":
		return
	Efeito.solta(get_parent(), centro(), "essencia", {"tam": 60.0, "cor": Color(0.5, 0.65, 1)})
	area.collision_layer = 0
	muda("dissolve")

func _e_some(_d: float) -> void:
	_some_clone()

func _e_dissolve(d: float) -> void:
	_para(d)
	some(clampf(te / 0.35, 0, 1))
	if te > 0.36:
		queue_free()

func _risca(d: float, c := Color(1, 0.45, 0.15, 0.5)) -> void:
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
	s.modulate = c if not clone else Color(0.4, 0.5, 1, 0.35)
	s.material = Util.aditivo()
	get_parent().add_child(s)
	var t := s.create_tween()
	t.tween_property(s, "modulate:a", 0.0, 0.3)
	t.tween_callback(s.queue_free)

func _postura(n: float) -> void:
	postura += n
	if postura >= post_total and estado != "tonto":
		postura = post_total
		_atordoa()

func _atordoa() -> void:
	fila.clear()
	some(0.0)
	area.collision_layer = Combate.C_FERIDO_INIMIGO
	Som.toca("quebra")
	Efeito.solta(get_parent(), centro(), "anel", {"tam": 120.0, "cor": Color(1, 0.8, 0.35), "dur": 0.45})
	muda("tonto")

## Resposta de quem leva golpes seguidos por cima. Devolve true se reagiu.
func _por_cima(_de: Node2D) -> bool:
	return false

## Quanto do golpe passa agora (couraca, escudo, nucleo exposto).
func _passa(_de: Node2D) -> float:
	return exposto if estado in ["cansa", "cansa_curto"] else 1.0

## Lado da arena com mais espaco, visto de Uira.
func _lado_livre() -> float:
	return 1.0 if alvo.global_position.x < (esq + dir) * 0.5 else -1.0

func _aviso(cor := Color(0.4, 1, 0.5)) -> void:
	Som.toca("alerta", -6.0)
	Efeito.solta(self, Vector2(lado * 14, -alto * 1.7), "alerta", {"tam": 32.0, "cor": cor})

func recebe(dano: float, post: float, de: Node2D) -> bool:
	if clone:
		_some_clone()
		return false
	if estado in ["espera", "transforma", "purifica", "livre"] or alvo.estado == "morto":      # quem morre primeiro perde
		return false
	var crit := estado == "tonto"
	if crit:
		dano *= 2.0 * Jogo.crit_mult()
		postura = 0.0
		te = maxf(te, 1.6)
	else:
		dano *= _passa(de)
	vida -= dano
	branco = 1.0 if alto < 80.0 and not flutua else 0.5      # corpo grande: o clarao inteiro cegaria
	mundo.hud.chefe(vida / vida_total)
	if vida <= 0:
		vida = 0
		limpa_clones()
		some(0.0)
		area.collision_layer = 0
		muda("purifica")
		purificado.emit()
		return crit
	if fase == 1 and vida <= vida_total * 0.5:
		fase = 2
		postura = 0
		fila.clear()
		some(0.0)
		muda("transforma")
		fase2.emit()
		return crit
	if not crit and not _por_cima(de):
		_postura(post)
	return crit

## Some com copias e com o que ainda estiver voando.
func limpa_clones() -> void:
	for n in get_parent().get_children():
		if n is Chefe and n.clone:
			n._some_clone()
		elif n is Projetil and not n.do_uira:
			n.queue_free()
