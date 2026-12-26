class_name Uira
extends CharacterBody2D
## Protagonista: movimento responsivo (coyote, buffer), folego, postura por defesa, aparo, cura e Passo Fantasma.

signal morreu
signal vida_mudou

const CORRE := 245.0
const ANDA := 105.0
const PULO := 640.0
const G := 1500.0
const QUEDA_MAX := 760.0
const COIOTE := 0.10
const BUFFER := 0.16

## Cada golpe: preparacao, janela ativa, recuperacao (s), dano, postura, folego, area (x a frente, y, largura, altura) e avanco.
const GOLPES := {
	"leve1": {"prep": 0.10, "ativo": 0.10, "rec": 0.20, "dano": 14.0, "post": 10.0, "fol": 13.0, "area": [10, -82, 122, 46], "avanco": 170.0, "fx": "estocada", "y": -58},
	"leve2": {"prep": 0.11, "ativo": 0.11, "rec": 0.22, "dano": 15.0, "post": 11.0, "fol": 14.0, "area": [-10, -100, 128, 96], "avanco": 130.0, "fx": "arco", "ang": -1.0, "y": -50},
	"leve3": {"prep": 0.19, "ativo": 0.11, "rec": 0.32, "dano": 24.0, "post": 20.0, "fol": 18.0, "area": [0, -128, 128, 128], "avanco": 160.0, "fx": "arco", "ang": -1.9, "y": -56},
	"pesado": {"prep": 0.24, "ativo": 0.12, "rec": 0.36, "dano": 30.0, "post": 34.0, "fol": 26.0, "area": [8, -88, 142, 56], "avanco": 330.0, "fx": "estocada", "y": -56},
	"ar": {"prep": 0.08, "ativo": 0.12, "rec": 0.14, "dano": 14.0, "post": 9.0, "fol": 12.0, "area": [-8, -96, 120, 92], "avanco": 0.0, "fx": "arco", "ang": -1.0, "y": -50},
	"desce": {"prep": 0.12, "ativo": 9.0, "rec": 0.24, "dano": 22.0, "post": 22.0, "fol": 18.0, "area": [-24, -40, 48, 62], "avanco": 0.0, "fx": "", "y": 0},
	"contra": {"prep": 0.07, "ativo": 0.10, "rec": 0.24, "dano": 40.0, "post": 30.0, "fol": 6.0, "area": [6, -88, 136, 60], "avanco": 260.0, "fx": "estocada", "y": -58}}

var vida := 100.0
var folego := 100.0
var energia := 0.0
var estado := "livre"
var te := 0.0            # tempo no estado
var lado := 1.0
var golpe := ""
var combo := 0
var carga := 0.0
var acertados: Array = []
var invul := 0.0
var coiote := 0.0
var fila := ""
var fila_t := 0.0
var folego_espera := 0.0
var contra_t := 0.0
var travado := false     # cutscene / dialogo
var no_chao := true
var vy_ant := 0.0
var seguro := Vector2.ZERO
var spr: AnimatedSprite2D
var luz: PointLight2D
var mundo: Node
var _soltou_pulo := true
var _rastro := 0.0
var _passo_som := 0.0

func _ready() -> void:
	collision_layer = Combate.C_CORPO
	collision_mask = Combate.C_TERRENO | Combate.C_PLATAFORMA | Combate.C_BARREIRA
	floor_snap_length = 6.0
	Combate.corpo(self, Vector2(26, 86))
	Combate.area_ferida(self, Vector2(28, 80), Vector2(0, -42), Combate.C_FERIDO_UIRA)
	spr = Folha.cria("uira")
	add_child(spr)
	luz = PointLight2D.new()
	luz.texture = Util.brilho(256)
	luz.texture_scale = 2.0
	luz.color = Color(0.62, 1.0, 0.78)
	luz.energy = 0.55
	luz.position = Vector2(0, -60)
	add_child(luz)
	enche()
	anim("parado")

func enche() -> void:
	vida = Jogo.vida_max()
	folego = Jogo.folego_max()
	energia = Jogo.energia_max()
	vida_mudou.emit()

func anim(n: String, vel := 1.0) -> void:
	if spr.animation != n or not spr.is_playing() and spr.sprite_frames.get_animation_loop(n):
		spr.play(n, vel)
	else:
		spr.speed_scale = vel

func muda(e: String) -> void:
	estado = e
	te = 0.0

# ---------------------------------------------------------------- entrada
func _unhandled_input(e: InputEvent) -> void:
	if travado:
		return
	for a in ["pular", "leve", "pesado", "esquivar", "passo", "curar"]:
		if e.is_action_pressed(a) and not e.is_echo():
			fila = a
			fila_t = BUFFER

func _consome(a: String) -> bool:
	if fila == a and fila_t > 0.0:
		fila = ""
		return true
	return false

func _eixo() -> float:
	return 0.0 if travado else signf(Input.get_axis("esquerda", "direita")) * (1.0 if absf(Input.get_axis("esquerda", "direita")) > 0.3 else 0.0)

func gasta(n: float) -> bool:
	if folego <= 0.0:
		return false
	folego -= n
	folego_espera = 0.55
	return true

# ---------------------------------------------------------------- laco
func _physics_process(d: float) -> void:
	te += d
	fila_t -= d
	invul -= d
	contra_t -= d
	folego_espera -= d
	if folego_espera <= 0.0:
		folego = minf(folego + (22.0 if estado == "defesa" else 48.0) * d, Jogo.folego_max())
	vy_ant = velocity.y
	no_chao = is_on_floor()
	coiote = COIOTE if no_chao else coiote - d
	call("_e_" + estado, d)
	if estado != "passo":
		velocity.y = minf(velocity.y + G * d, QUEDA_MAX if estado != "golpe" or golpe != "desce" else 900.0)
	move_and_slide()
	if is_on_floor() and not no_chao and vy_ant > 330.0:
		Som.toca("aterrissa", -8.0)
		Efeito.solta(get_parent(), global_position, "poeira", {"tam": 26.0, "dur": 0.35})
		if estado == "livre" and vy_ant > 690.0:
			muda("aterra")
	spr.scale.x = lado
	spr.modulate.a = 1.0 if invul <= 0.0 or estado in ["esquiva", "passo", "morto"] else (0.55 if int(invul * 18.0) % 2 == 0 else 1.0)

func _anda(alvo: float, d: float, forca := 1900.0) -> void:
	velocity.x = move_toward(velocity.x, alvo, forca * d)

func _e_livre(d: float) -> void:
	var x := _eixo()
	if x != 0.0:
		lado = x
	var devagar := Input.is_action_pressed("andar") and not travado
	_anda(x * (ANDA if devagar else CORRE), d, 2100.0 if no_chao else 1500.0)
	if no_chao:
		if absf(velocity.x) > 130.0:
			anim("corre", absf(velocity.x) / CORRE)
			_sons_passo(d, 0.27)
		elif absf(velocity.x) > 12.0:
			anim("anda", clampf(absf(velocity.x) / ANDA, 0.5, 1.4))
			_sons_passo(d, 0.42)
		else:
			anim("cansado" if vida < Jogo.vida_max() * 0.25 else "parado")
	else:
		anim("sobe" if velocity.y < -120.0 else ("apice" if velocity.y < 130.0 else "cai"))
	if travado:
		return
	if velocity.y < -160.0 and not Input.is_action_pressed("pular") and not _soltou_pulo:
		velocity.y *= 0.5
		_soltou_pulo = true
	if _tenta_esquiva():
		return
	if fila == "pular" and coiote > 0.0 and _consome("pular"):
		if Input.is_action_pressed("baixo") and _sobre_plataforma():
			position.y += 4.0
			coiote = 0.0
			return
		velocity.y = -PULO
		coiote = 0.0
		_soltou_pulo = false
		Som.toca("pulo", -6.0)
		return
	if _tenta_golpe():
		return
	if no_chao and _consome("curar"):
		if Jogo.dados.frascos > 0 and vida < Jogo.vida_max():
			muda("cura")
		else:
			Som.toca("nega", -8.0)
		return
	if no_chao and Input.is_action_pressed("defender"):
		muda("defesa")

func _tenta_golpe() -> bool:
	if fila != "leve" and fila != "pesado" or fila_t <= 0.0:
		return false
	var f := fila
	fila = ""
	if folego <= 0.0:
		Som.toca("nega", -10.0)
		return false
	if contra_t > 0.0:
		contra_t = 0.0
		_golpeia("contra")
	elif not no_chao:
		_golpeia("desce" if Input.is_action_pressed("baixo") else "ar")
	elif f == "pesado":
		carga = 0.0
		muda("carrega")
	else:
		combo = combo % 3 + 1
		_golpeia("leve%d" % combo)
	return true

func _tenta_esquiva() -> bool:
	if Jogo.tem_poder("passo") and fila == "passo" and fila_t > 0.0:
		fila = ""
		if energia >= 12.0:
			energia -= 12.0
			_vira()
			invul = 0.42
			acertados = []
			Som.toca("passo")
			muda("passo")
			return true
		Som.toca("nega", -8.0)
	if no_chao and _consome("esquivar"):
		if gasta(20.0):
			_vira()
			Som.toca("esquiva", -4.0)
			muda("esquiva")
			invul = 0.34
			return true
		Som.toca("nega", -10.0)
	return false

func _vira() -> void:
	if _eixo() != 0.0:
		lado = _eixo()

func _golpeia(n: String) -> void:
	golpe = n
	acertados = []
	_vira()
	gasta(GOLPES[n].fol)
	muda("golpe")
	anim(n)
	spr.frame = 0

func _e_golpe(d: float) -> void:
	var g: Dictionary = GOLPES[golpe]
	var ini: float = g.prep
	var fim: float = g.prep + g.ativo
	if golpe == "desce":
		velocity.x = move_toward(velocity.x, 0.0, 900.0 * d)
		if te < ini:
			velocity.y = minf(velocity.y, 60.0)
		else:
			velocity.y = maxf(velocity.y, 620.0) if not no_chao else velocity.y
			_acerta(g, 1.0)
			if no_chao:
				Efeito.solta(get_parent(), global_position, "anel", {"tam": 60.0, "dur": 0.25})
				Som.toca("impacto", -4.0)
				mundo.treme(4.0)
				muda("fim_desce")
		return
	if no_chao:
		_anda(lado * g.avanco if te > ini * 0.6 and te < fim else 0.0, d, 2600.0)
	else:
		_anda(_eixo() * CORRE * 0.8, d, 900.0)
	if te - d < ini and te >= ini:
		_rastro_golpe(g)
	if te >= ini and te < fim:
		_acerta(g, 1.0 + minf(carga, 0.8) * (0.9 if golpe == "pesado" else 0.0))
	if te >= fim + g.rec * 0.35:      # cancelamento controlado: so depois do golpe
		if _tenta_esquiva() or (te >= fim + g.rec * 0.5 and no_chao and _tenta_golpe()):
			return
		if fila == "pular" and no_chao and te >= fim + g.rec * 0.6:
			muda("livre")
			return
	if te >= fim + g.rec:
		if golpe != "leve1" and golpe != "leve2":
			combo = 0
		carga = 0.0
		muda("solto_combo")

func _e_solto_combo(d: float) -> void:
	muda("livre")
	_e_livre(d)
	get_tree().create_timer(0.45).timeout.connect(func(): if estado == "livre": combo = 0)

func _e_fim_desce(d: float) -> void:
	_anda(0, d, 2400.0)
	anim("aterra")
	if te > GOLPES.desce.rec:
		muda("livre")

func _rastro_golpe(g: Dictionary) -> void:
	Som.toca("lanca" if g.fx == "estocada" else "corte", -5.0)
	if g.fx == "":
		return
	var c := Color(0.35, 1.0, 0.65) if golpe != "contra" else Color(1.0, 0.85, 0.35)
	var o := {"lado": lado, "tam": 138.0 + (40.0 * carga if golpe == "pesado" else 0.0), "dur": 0.2, "cor": c}
	if g.fx == "arco":
		o.tam = 116.0
		o.ang = g.ang
	var e := Efeito.solta(self, Vector2(0, g.y), g.fx, o)
	e.z_index = 5
	if golpe == "pesado" and carga >= 0.75 and energia >= 8.0:     # perfuracao espiritual
		energia -= 8.0
		var p := Projetil.new()
		p.setup("perfura", global_position + Vector2(lado * 60, -58), Vector2(lado * 620, 0), 22.0, true)
		get_parent().add_child(p)
		Som.toca("perfura")

func _acerta(g: Dictionary, mult: float) -> void:
	var a: Array = g.area
	var r := Rect2(global_position + Vector2(a[0] if lado > 0 else -a[0] - a[2], a[1]), Vector2(a[2], a[3]))
	for o in Combate.alvos(self, r, Combate.C_FERIDO_INIMIGO):
		if o in acertados:
			continue
		acertados.append(o)
		var crit: bool = o.recebe(g.dano * mult * Jogo.dano_mult(), g.post * mult, self)
		energia = minf(energia + 3.0, Jogo.energia_max())
		var onde: Vector2 = o.centro().lerp(global_position + Vector2(lado * 60, g.y), 0.4)
		Efeito.solta(get_parent(), onde, "faisca", {"tam": 70.0 if crit else 42.0, "dur": 0.3, "cor": Color(1, 0.85, 0.4) if crit else Color(0.5, 1, 0.75)})
		Som.toca("critico" if crit else "acerto")
		mundo.para(0.11 if crit else (0.075 if mult > 1.2 or g.dano > 20 else 0.05))
		mundo.treme(6.0 if crit else 2.5)
		if golpe == "desce":
			velocity.y = -420.0
			muda("livre")
			return

func _e_carrega(d: float) -> void:
	_anda(0, d, 2200.0)
	anim("carrega")
	carga = minf(te, 0.8)
	spr.position.x = sin(te * 60.0) * (1.0 if te > 0.35 else 0.0)
	if te - d < 0.78 and te >= 0.78:
		Efeito.solta(self, Vector2(lado * 40, -56), "alerta", {"tam": 34.0, "dur": 0.25})
		Som.toca("carregado")
	if _tenta_esquiva():
		spr.position.x = 0
		return
	if (te > 0.12 and not Input.is_action_pressed("pesado")) or te > 1.4:
		spr.position.x = 0
		_golpeia("pesado")
		te = GOLPES.pesado.prep * 0.45

func _e_esquiva(d: float) -> void:
	anim("esquiva")
	velocity.x = lado * lerpf(430.0, 190.0, clampf(te / 0.44, 0, 1))
	if te > 0.44:
		if not _tenta_golpe():
			muda("livre")

func _e_passo(d: float) -> void:
	anim("passo")
	velocity = Vector2(lado * 760.0, 0)
	collision_mask = Combate.C_TERRENO | Combate.C_PLATAFORMA
	_rastro -= d
	if _rastro <= 0.0:
		_rastro = 0.035
		fantasma(Color(0.3, 1.0, 0.6, 0.55))
	if te > 0.24 and not (te < 0.42 and _dentro_barreira()):
		collision_mask |= Combate.C_BARREIRA
		velocity.x = lado * 200.0
		muda("livre")

func _dentro_barreira() -> bool:
	var q := PhysicsPointQueryParameters2D.new()
	q.collision_mask = Combate.C_BARREIRA
	for dx in [-16, 0, 16]:
		q.position = global_position + Vector2(dx, -40)
		if not get_world_2d().direct_space_state.intersect_point(q, 1).is_empty():
			return true
	return false

func fantasma(c: Color) -> void:
	var s := Sprite2D.new()
	s.texture = spr.sprite_frames.get_frame_texture(spr.animation, spr.frame)
	s.centered = false
	s.offset = spr.offset
	s.scale = spr.scale
	s.global_position = global_position
	s.modulate = c
	s.material = Util.aditivo()
	get_parent().add_child(s)
	var t := s.create_tween()
	t.tween_property(s, "modulate:a", 0.0, 0.35)
	t.tween_callback(s.queue_free)

func _e_defesa(d: float) -> void:
	var x := _eixo()
	if x != 0.0:
		lado = x
	_anda(x * 55.0, d)
	anim("defende")
	if _tenta_esquiva() or _tenta_golpe():
		return
	if not Input.is_action_pressed("defender") and te > 0.14 or not no_chao:
		muda("livre")

func _e_aparo(d: float) -> void:
	_anda(0, d)
	anim("apara")
	if te > 0.12 and _tenta_golpe() or _tenta_esquiva():
		return
	if te > 0.34:
		muda("livre")

func _e_cura(d: float) -> void:
	_anda(0, d)
	anim("cura")
	if te - d < 0.62 and te >= 0.62:
		Jogo.dados.frascos -= 1
		vida = minf(vida + Jogo.vida_max() * 0.45, Jogo.vida_max())
		vida_mudou.emit()
		Som.toca("cura")
		Efeito.solta(self, Vector2(0, -50), "essencia", {"tam": 50.0, "dur": 0.7})
	if te > 1.0:
		muda("livre")

func _e_dor(d: float) -> void:
	_anda(0, d, 700.0)
	anim("dor")
	if te > 0.3:
		muda("livre")

func _e_quebrado(d: float) -> void:
	_anda(0, d, 700.0)
	anim("ajoelha")
	if te > 1.1:
		folego = maxf(folego, 30.0)
		muda("livre")

func _e_aterra(d: float) -> void:
	_anda(0, d, 2000.0)
	anim("aterra")
	if te > 0.16 or _tenta_esquiva():
		muda("livre") if estado == "aterra" else null

func _e_descansa(d: float) -> void:
	_anda(0, d)
	anim("descansa")

func _e_absorve(d: float) -> void:
	velocity = Vector2(0, -G * d + (-14.0 if te < 1.5 else 0.0))
	anim("absorve")

func _e_morto(d: float) -> void:
	_anda(0, d, 500.0)
	anim("morre")

func _sons_passo(d: float, cada: float) -> void:
	_passo_som -= d
	if _passo_som <= 0.0:
		_passo_som = cada
		Som.toca("passos", -14.0, randf_range(0.85, 1.15))

func _sobre_plataforma() -> bool:
	var q := PhysicsPointQueryParameters2D.new()
	q.collision_mask = Combate.C_TERRENO
	for dx in [-12, 0, 12]:
		q.position = global_position + Vector2(dx, 5)
		if not get_world_2d().direct_space_state.intersect_point(q, 1).is_empty():
			return false
	return true

func centro() -> Vector2:
	return global_position + Vector2(0, -44)

# ---------------------------------------------------------------- dano recebido
## Devolve "aparo", "defesa", "nada" ou "dano".
func recebe_golpe(dano: float, de: Node2D, op := {}) -> String:
	if invul > 0.0 or estado in ["morto", "absorve", "descansa"] or travado:
		return "nada"
	var dx := signf(de.global_position.x - global_position.x)
	if estado in ["defesa", "aparo"] and (dx == lado or dx == 0.0) and not op.get("indefensavel", false):
		if (estado == "defesa" and te < 0.17) or estado == "aparo":
			contra_t = 0.7
			energia = minf(energia + 9.0, Jogo.energia_max())
			folego = minf(folego + 14.0, Jogo.folego_max())
			muda("aparo")
			invul = 0.25
			Som.toca("aparo")
			Efeito.solta(get_parent(), global_position + Vector2(lado * 40, -60), "faisca", {"tam": 80.0, "cor": Color(1, 0.9, 0.5), "dur": 0.35})
			Efeito.solta(get_parent(), global_position + Vector2(lado * 40, -60), "anel", {"tam": 60.0, "cor": Color(0.5, 1, 0.75), "dur": 0.3})
			mundo.para(0.12)
			mundo.treme(4.0)
			return "aparo"
		folego -= dano * 1.5
		folego_espera = 0.8
		velocity.x = -lado * 150.0
		Som.toca("defesa")
		Efeito.solta(get_parent(), global_position + Vector2(lado * 32, -56), "faisca", {"tam": 30.0, "cor": Color(1, 0.8, 0.5)})
		if folego <= 0.0:
			folego = 0.0
			Som.toca("quebra")
			muda("quebrado")
		return "defesa"
	if Jogo.tem_peca("elmo"):
		dano *= 0.95
	vida -= dano
	vida_mudou.emit()
	invul = 0.75
	velocity = Vector2(-dx * 230.0 if dx != 0.0 else -lado * 230.0, -170.0)
	Som.toca("dor")
	Efeito.solta(get_parent(), centro(), "faisca", {"tam": 50.0, "cor": Color(1, 0.3, 0.2)})
	mundo.para(0.08)
	mundo.treme(7.0)
	spr.position.x = 0
	carga = 0.0
	combo = 0
	if vida <= 0.0:
		vida = 0.0
		muda("morto")
		invul = 99.0
		morreu.emit()
	else:
		muda("dor")
	return "dano"
