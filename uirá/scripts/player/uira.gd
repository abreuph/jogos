class_name Uira
extends CharacterBody2D
## Protagonista: movimento responsivo (coyote, buffer), folego, postura por defesa, aparo, cura e Passo Fantasma.

signal morreu
signal vida_mudou

const CORRE := 275.0       # dois toques na direcao, ou esquiva segurada
const ANDA := 150.0        # passo normal
const LENTO := 100.0       # tecla de andar devagar
const IMPULSO := 195.0     # no ar, quem anda alcanca um pouco mais do que no chao
const DOIS_TOQUES := 0.38  # tempo entre os dois toques
const PULO := 640.0
const G := 1500.0
const QUEDA_MAX := 760.0
const COIOTE := 0.10
const BUFFER := 0.16

## Cada golpe: preparacao, janela ativa, recuperacao (s), dano, postura, folego, area (x a frente, y, largura, altura) e avanco.
const GOLPES := {
	"leve1": {"prep": 0.10, "ativo": 0.10, "rec": 0.20, "dano": 14.0, "post": 10.0, "fol": 13.0, "area": [10, -82, 122, 62], "avanco": 170.0, "fx": "estocada", "y": -58},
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
var quiques := 0         # golpes descendentes acertados sem voltar ao chao
var combo_t := 0.0       # tempo que resta para emendar o proximo golpe do combo
var carga := 0.0
var acertados: Array = []
var invul := 0.0
var coiote := 0.0
var fila := ""
var fila_t := 0.0
var folego_espera := 0.0
var contra_t := 0.0
var afobo := 0.0         # defesas levantadas ha pouco sem aparar nada; esfria com o tempo
var guarda_solta := true # soltou o botao desde a ultima defesa?
const APARO := 0.22       # janela do aparo
var janela := APARO      # quanto dura o aparo desta defesa
var correndo := false
var _toque := 0.0        # direcao do ultimo toque
var _toque_t := 9.0
var _solto_t := 0.0      # ha quanto tempo a direcao foi solta
var recuando := false    # esquiva sem direcao: passo para tras
var esq_ar := true       # ja usou a esquiva neste pulo?
var furioso := false     # este golpe pesado leva a Furia Ancestral?
var encanto := 0.0       # canto da sereia: pernas pesadas
var empurra := 0.0       # correnteza deste quadro (px/s)
var agua_topo := 0.0
var raso_so := false     # no rio da Iara, sem a Bencao: boia, cansa e sai pulando
var molhado := 0.0       # ainda dentro da agua?
var _seguro_t := 0.0
var perfeita := false    # esta esquiva ja escapou por um triz?
var travado := false     # cutscene / dialogo
var no_chao := true
var vy_ant := 0.0
var queda := 0.0         # velocidade com que chegou ao chao
var seguro := Vector2.ZERO
var spr: AnimatedSprite2D
var luz: PointLight2D
var luz_corpo: PointLight2D
var mundo: Node
var _soltou_pulo := true
var _rastro := 0.0
var _passo_som := 0.0

func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_ON
	collision_layer = Combate.C_CORPO
	collision_mask = Combate.C_TERRENO | Combate.C_PLATAFORMA | Combate.C_BARREIRA
	floor_snap_length = 6.0
	Combate.corpo(self, Vector2(26, 86))
	Combate.area_ferida(self, Vector2(28, 80), Vector2(0, -42), Combate.C_FERIDO_UIRA)
	spr = Folha.cria("uira")
	_pivo_x = spr.offset.x
	spr.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF      # virar de lado e na hora, sem achatar
	add_child(spr)
	luz = PointLight2D.new()
	luz.texture = Util.brilho(256)
	luz.texture_scale = 2.0
	luz.color = Color(0.62, 1.0, 0.78)
	luz.energy = 0.55
	luz.position = Vector2(0, -60)
	add_child(luz)
	# As luzes do cenario somadas estouravam a pele: o corpo so recebe uma luz propria, que compensa a escuridao do lugar.
	spr.light_mask = 2
	luz_corpo = Util.luz(Color(1.0, 0.94, 0.88), 900, 0.1)
	luz_corpo.range_item_cull_mask = 2
	luz_corpo.position = Vector2(0, -60)
	add_child(luz_corpo)
	enche()
	anim("parado")

func enche() -> void:
	vida = Jogo.vida_max()
	folego = Jogo.folego_max()
	energia = Jogo.energia_max()
	vida_mudou.emit()

func anim(n: String, vel := 1.0) -> void:
	if spr.animation != n or not spr.is_playing() and spr.sprite_frames.get_animation_loop(n):
		spr.play(n)
	spr.speed_scale = vel

func muda(e: String) -> void:
	estado = e
	te = 0.0

# ---------------------------------------------------------------- entrada
func _unhandled_input(e: InputEvent) -> void:
	if travado:
		return
	for p in [["esquerda", -1.0], ["direita", 1.0]]:
		if not e.is_echo() and Jogo.apertou(e, p[0]):
			if _toque == p[1] and _toque_t < DOIS_TOQUES:
				correndo = true
			_toque = p[1]
			_toque_t = 0.0
	for a in ["pular", "leve", "pesado", "esquivar", "passo", "curar", "poder"]:
		if not e.is_echo() and Jogo.apertou(e, a):
			fila = a
			fila_t = BUFFER
	if e.is_action_pressed("trocar") and not e.is_echo() and Jogo.ativos().size() > 1:
		var a := Jogo.ativos()
		Jogo.dados.ativo = a[(a.find(Jogo.poder_ativo()) + 1) % a.size()]
		Som.toca("menu")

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
	_toque_t += d
	_solto_t = 0.0 if _eixo() != 0.0 else _solto_t + d
	if _solto_t > 0.12 or travado or estado in ["defesa", "dor", "quebrado", "morto", "cura", "descansa"]:      # virar de lado correndo nao interrompe a corrida
		correndo = false
	if contra_t > 0.0 and estado in ["livre", "defesa"] and fmod(contra_t, 0.12) < d:      # a ponta da lanca avisa: da para contra-atacar
		Efeito.solta(self, Vector2(lado * 58, -66), "essencia", {"tam": 16.0, "dur": 0.3, "cor": Color(1, 0.85, 0.35)})
	afobo = maxf(afobo - d / 1.2, 0.0)
	guarda_solta = guarda_solta or not Input.is_action_pressed("defender")
	combo_t = 0.45 if estado == "golpe" else combo_t - d
	if combo_t <= 0.0:
		combo = 0
	folego_espera -= d
	if folego_espera <= 0.0:
		folego = minf(folego + (22.0 if estado == "defesa" else 48.0) * Jogo.folego_mult() * d, Jogo.folego_max())
	vy_ant = velocity.y
	no_chao = is_on_floor()
	if no_chao:
		quiques = 0
		esq_ar = true
	coiote = COIOTE if no_chao else coiote - d
	call("_e_" + estado, d)
	if no_chao and is_zero_approx(empurra):
		if estado in ["golpe", "solto_combo", "carrega", "defesa", "aparo", "cura", "poder", "dor", "quebrado", "aterra", "fim_desce", "morto"] and not (estado == "golpe" and golpe == "desce"):
			_recolhe(34.0 if estado in ["poder", "morto", "quebrado"] else 20.0)
		if estado == "golpe" and absf(velocity.x) > 50.0 and not _apoio(signf(velocity.x) * 22.0):      # o golpe avanca, mas nao joga Uira no vazio
			velocity.x = 0.0
	if estado not in ["passo", "nada"]:
		velocity.y = minf(velocity.y + G * d, QUEDA_MAX if estado != "golpe" or golpe != "desce" else 900.0)
	if not no_chao:
		queda = velocity.y
	velocity.x += empurra
	move_and_slide()
	velocity.x -= empurra
	empurra = 0.0
	encanto = maxf(encanto - d * (3.0 if Jogo.tem_peca("mascara") else 1.0), 0.0)
	_guarda_seguro(d)
	if is_on_floor() and not no_chao and vy_ant > 330.0:
		Som.toca("aterrissa", -8.0)
		Efeito.solta(get_parent(), global_position, "poeira", {"tam": 26.0, "dur": 0.35})
		if estado == "livre" and vy_ant > 690.0:
			muda("aterra")
	spr.scale.x = lado
	_sai_da_parede(d)
	spr.modulate.a = 1.0 if invul <= 0.0 or estado in ["esquiva", "passo", "morto"] else (0.55 if int(invul * 18.0) % 2 == 0 else 1.0)

func _anda(alvo: float, d: float, forca := 1900.0) -> void:
	velocity.x = move_toward(velocity.x, alvo, forca * d)

func _e_livre(d: float) -> void:
	var x := _eixo()
	if x != 0.0:
		lado = x
	if Input.is_action_pressed("correr") and x != 0.0:
		correndo = true
	elif Input.is_action_just_released("correr"):
		correndo = false
	if encanto > 0.0:
		correndo = false
	var v := CORRE if correndo else (LENTO if Input.is_action_pressed("andar") and not travado else ANDA)
	v *= 0.55 if encanto > 0.0 else 1.0
	_anda(x * (v if no_chao else maxf(v, IMPULSO)), d, 2100.0 if no_chao else 1500.0)
	if no_chao:
		_anim_chao(x, d)
	elif velocity.y < 0.0 or velocity.y > 90.0 or coiote <= 0.0:      # saiu da beirada agora: ainda nao e queda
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
	if _tenta_poder() or _tenta_golpe():
		return
	if no_chao and _consome("curar"):
		if Jogo.dados.frascos > 0 and vida < Jogo.vida_max():
			muda("cura")
		else:
			Som.toca("nega", -8.0)
		return
	if no_chao and Input.is_action_pressed("defender"):
		janela = janela_max() if afobo <= 1.0 else 0.0      # errar e corrigir ainda apara; repetir o botao sem ler o golpe so bloqueia
		if guarda_solta:      # botao segurado desde antes nao conta como novo aperto
			afobo = minf(afobo + 1.0, 2.2)
		_defende()

## Escolhe a pose no chao, passando pelas transicoes: arranca, vira, freia e pousa.
func _anim_chao(x: float, d: float) -> void:
	var v := absf(velocity.x)
	var a := String(spr.animation)
	if x == 0.0:
		_recolhe()
		if a in ["sobe", "apice", "cai"] and queda > 250.0:
			anim("pousa")
		elif a in ["corre", "arranca", "vira", "anda"] and v > 60.0:
			anim("freia")
		elif a not in ["pousa", "freia"] or not spr.is_playing():
			var firme := _apoio(26.0 * lado) and _apoio(-34.0 * lado)
			anim("beira" if not firme else ("cansado" if vida < Jogo.vida_max() * 0.25 else "parado"))
		return
	if velocity.x * x < -40.0:
		anim("vira")
	elif a == "vira" and spr.is_playing():
		pass
	elif not correndo and v < ANDA + 45.0:
		anim("anda", clampf(v / PASSADA_ANDA, 0.5, 1.4))
	elif a == "arranca" and spr.is_playing():
		pass
	elif v < 200.0 and a != "corre" and a != "arranca":
		anim("arranca")
		Efeito.solta(get_parent(), global_position + Vector2(-lado * 14, 0), "poeira", {"tam": 24.0, "dur": 0.4})
	else:
		anim("corre", maxf(v / PASSADA_CORRE, 0.45))
		if fmod(te, 0.3) < d:
			Efeito.solta(get_parent(), global_position + Vector2(-lado * 16, 0), "poeira", {"tam": 13.0, "dur": 0.3})
	_sons_passo(d, 0.25 if correndo else 0.37)

## Velocidade (px/s) em que cada ciclo foi desenhado: a animacao acompanha a velocidade e o pe nao patina.
const PASSADA_ANDA := 150.0
const PASSADA_CORRE := 245.0

func _apoio(dx: float) -> bool:
	var q := PhysicsPointQueryParameters2D.new()
	q.collision_mask = Combate.C_TERRENO | Combate.C_PLATAFORMA
	q.position = global_position + Vector2(dx, 5)
	return not get_world_2d().direct_space_state.intersect_point(q, 1).is_empty()

## Parado com o corpo passando da ponta: da um passinho para dentro, ate os dois pes terem chao.
func _recolhe(meio := 20.0) -> void:
	if absf(velocity.x) > 95.0:
		return
	for s in [-1.0, 1.0]:
		if not _apoio(meio * s) and _apoio(-meio * s):
			velocity.x = -s * 90.0

## Encostada na parede, so o desenho recua: perna e braco nao entram na pedra, e a colisao (pulo, degrau) continua igual.
const MEIO_CORPO := 29.0
var _recuo := 0.0
var _pivo_x := 0.0
func _sai_da_parede(d: float) -> void:
	var fundo := [0.0, 0.0]
	for i in 2:
		for y in [-12.0, -46.0]:
			var o := global_position + Vector2(0, y)
			var r := get_world_2d().direct_space_state.intersect_ray(PhysicsRayQueryParameters2D.create(o, o + Vector2((i * 2 - 1) * MEIO_CORPO, 0), Combate.C_TERRENO))
			if not r.is_empty() and absf(r.normal.x) > 0.9:      # rampa nao conta
				fundo[i] = maxf(fundo[i], MEIO_CORPO - absf(r.position.x - o.x))
	_recuo = move_toward(_recuo, clampf(fundo[0] - fundo[1], -17.0, 17.0), 220.0 * d)
	spr.offset.x = _pivo_x + _recuo * lado

## Ultimo chao firme: para onde a agua funda devolve quem nao sabe nadar.
func _guarda_seguro(d: float) -> void:
	_seguro_t -= d
	if _seguro_t <= 0.0 and is_on_floor() and estado == "livre" and _apoio(26.0) and _apoio(-26.0) and get_floor_normal().y < -0.9 and not mundo.instavel(global_position):
		_seguro_t = 0.3
		seguro = global_position

func volta_ao_seguro() -> void:
	mundo.hud.fade.color.a = 1.0
	mundo.hud.escurece(0.0, 0.5)
	global_position = seguro if seguro != Vector2.ZERO else global_position + Vector2(0, -200)
	velocity = Vector2.ZERO
	muda("dor")
	invul = 1.2
	mundo.cam.position = global_position + Vector2(0, -100)
	reset_physics_interpolation()
	mundo.cam.reset_physics_interpolation()

## Nado: direcoes movem, ESPACO na superficie salta para fora, esquiva da um arranque.
func _e_nada(d: float) -> void:
	molhado -= d
	var v := Vector2(_eixo(), 0.0 if travado else signf(Input.get_axis("cima", "baixo")) * (1.0 if absf(Input.get_axis("cima", "baixo")) > 0.3 else 0.0))
	if v.x != 0.0:
		lado = v.x
	var raso := global_position.y < agua_topo + 46.0
	var alvo := v.limit_length(1.0) * 200.0
	if v == Vector2.ZERO:
		alvo.y = -30.0 if not raso else sin(te * 2.0) * 10.0
	if raso_so:      # sem a Bencao so da para boiar
		alvo.y = clampf((agua_topo + 30.0 - global_position.y) * 6.0, -220.0, 160.0)
	elif raso and alvo.y < 0.0:
		alvo.y = 0.0
	if _consome("esquivar") and gasta(12.0):
		velocity = (v if v != Vector2.ZERO else Vector2(lado, 0)).normalized() * 460.0
		invul = 0.25
		Som.toca("onda", -8.0, 1.4)
	velocity = velocity.move_toward(alvo, 620.0 * d)
	anim("nado", 0.5 + velocity.length() / 220.0)
	folego = minf(folego + 20.0 * d, Jogo.folego_max()) if not raso_so else maxf(0.0, folego - 17.0 * d)
	if raso_so:      # boiando cansado o folego nao volta sozinho
		folego_espera = 0.4
	if not raso and not raso_so and not travado and _consome("pular"):      # no fundo, o pulo e uma bracada para cima
		velocity.y = -380.0
		Som.toca("onda", -12.0, 1.3)
	if raso and not travado and _consome("pular"):
		velocity.y = -PULO * 0.92
		_soltou_pulo = true
		Som.toca("onda", -8.0)
		muda("livre")
	elif molhado <= 0.0 or is_on_floor() and global_position.y < agua_topo + 30.0:
		muda("livre")

## Poderes da tecla F: chama que voa e reflexo que distrai.
func _tenta_poder() -> bool:
	if fila != "poder" or fila_t <= 0.0:
		return false
	fila = ""
	var p := Jogo.poder_ativo()
	var custo := 14.0 if p == "chama" else 22.0
	if p == "" or energia < custo:
		Som.toca("nega", -8.0)
		return false
	energia -= custo
	_vira()
	muda("poder")
	golpe = p
	return true

## A chama se inclina para o inimigo mais proximo a frente, sem passar de uns 20 graus; sem ninguem, sai reta.
func _mira(de: Vector2) -> Vector2:
	var melhor := Vector2(lado, 0)
	var perto := 480.0
	for i in mundo.inimigos.get_children() + [mundo.chefe]:
		if not is_instance_valid(i) or not (i is Inimigo or i is Chefe) or i.estado in ["morto", "espera", "livre", "purifica", "escondido"]:
			continue
		var c: Vector2 = i.centro() - de
		if c.x * lado > 0.0 and absf(c.y) < absf(c.x) * 0.9 + 20.0 and c.length() < perto:
			perto = c.length()
			melhor = Vector2(lado, clampf(c.y / absf(c.x), -0.36, 0.36)).normalized()
	return melhor

func _e_poder(d: float) -> void:
	_anda(0, d, 2400.0)
	anim("conjura")
	if te - d < 0.16 and te >= 0.16:
		if golpe == "chama":
			var p := Projetil.new()
			p.setup("bola", global_position + Vector2(lado * 44, -58), _mira(global_position + Vector2(lado * 44, -58)) * 540.0, 26.0 * Jogo.poder_mult(), true, {"cor": Color(1, 0.62, 0.2), "tam": 13.0, "dur": 1.3, "post": 22.0})
			get_parent().add_child(p)
			Som.toca("fogo")
		else:
			if is_instance_valid(mundo.eco):
				mundo.eco.acaba()
			var e := Eco.new()
			e.mundo = mundo
			e.lado = lado
			e.position = global_position
			get_parent().add_child(e)
			mundo.eco = e
			Som.toca("clone")
	if te > 0.3 and _tenta_esquiva():
		return
	if te > 0.42:
		muda("livre")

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
	if (no_chao or esq_ar) and _consome("esquivar"):
		if gasta(16.0):
			_vira()
			recuando = no_chao and _eixo() == 0.0
			esq_ar = no_chao
			perfeita = false
			Som.toca("esquiva", -4.0)
			if no_chao:
				Efeito.solta(get_parent(), global_position, "poeira", {"tam": 30.0, "dur": 0.4})
			muda("esquiva")
			invul = 0.36 if not recuando else 0.28
			return true
		Som.toca("nega", -10.0)
	return false

func _vira() -> void:
	if _eixo() != 0.0:
		lado = _eixo()

func _golpeia(n: String) -> void:
	golpe = n
	furioso = n == "pesado" and carga >= 0.75 and Jogo.tem_poder("furia") and energia >= 14.0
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
	if te >= fim + g.rec * 0.15 and _tenta_defesa():      # a guarda sobe assim que a lanca volta
		return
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
	if furioso:      # Furia Ancestral: o golpe abre a terra
		energia -= 14.0
		mundo.treme(9.0)
		Som.toca("rugido", -8.0, 1.5)
		Efeito.solta(get_parent(), global_position + Vector2(lado * 60, 0), "anel", {"tam": 130.0, "cor": Color(1, 0.75, 0.3), "dur": 0.35})
		var on := Projetil.new()
		on.setup("onda", global_position + Vector2(lado * 60, 0), Vector2(lado * 480, 0), 24.0 * Jogo.poder_mult(), true, {"cor": Color(1, 0.72, 0.28), "tam": 52.0, "dur": 0.55, "post": 30.0})
		get_parent().add_child(on)
	elif golpe == "pesado" and carga >= 0.75 and energia >= 8.0:     # perfuracao espiritual
		energia -= 8.0
		var p := Projetil.new()
		p.setup("perfura", global_position + Vector2(lado * 60, -58), Vector2(lado * 620, 0), 22.0, true)
		get_parent().add_child(p)
		Som.toca("perfura")

func _acerta(g: Dictionary, mult: float) -> void:
	var a: Array = g.area
	var r := Rect2(global_position + Vector2(a[0] if lado > 0 else -a[0] - a[2], a[1]), Vector2(a[2], a[3]))
	for o in Combate.alvos(self, r, Combate.C_FERIDO_INIMIGO):
		if o in acertados or (not o is Objeto and Combate.tapado(self, o)):
			continue
		acertados.append(o)
		var forca := mult * (0.5 if golpe == "desce" and quiques > 0 else 1.0)      # quicar em cima do inimigo rende metade
		var crit: bool = o.recebe(g.dano * forca * Jogo.dano_mult(), g.post * forca, self)
		energia = minf(energia + 3.0, Jogo.energia_max())
		var onde: Vector2 = o.centro().lerp(global_position + Vector2(lado * 60, g.y), 0.4)
		Efeito.solta(get_parent(), onde, "faisca", {"tam": 70.0 if crit else 42.0, "dur": 0.3, "cor": Color(1, 0.85, 0.4) if crit else Color(0.5, 1, 0.75)})
		Som.toca("critico" if crit else "acerto")
		mundo.para(0.11 if crit else (0.075 if mult > 1.2 or g.dano > 20 else 0.05))
		mundo.treme(6.0 if crit else 2.5)
		if golpe == "desce":
			velocity.y = -420.0 if quiques == 0 else -300.0
			quiques += 1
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
	if _tenta_esquiva() or _tenta_defesa():
		spr.position.x = 0
		return
	if (te > 0.12 and not Input.is_action_pressed("pesado")) or te > 1.4:
		spr.position.x = 0
		_golpeia("pesado")
		te = GOLPES.pesado.prep * 0.45

func _e_esquiva(d: float) -> void:
	var k := clampf(te / 0.42, 0, 1)
	if recuando:
		anim("recuo")
		velocity.x = -lado * lerpf(370.0, 60.0, k)
	else:
		anim("esquiva" if esq_ar else "esquiva_ar")
		velocity.x = lado * lerpf(500.0, 200.0, k)
	if not esq_ar:      # no ar: um arranque curto e reto, uma vez por pulo
		velocity.y = minf(velocity.y, 40.0)
	_rastro -= d
	if _rastro <= 0.0 and te < 0.28:
		_rastro = 0.05
		fantasma(Color(0.4, 0.9, 0.7, 0.28))
	if te > 0.28 and _tenta_golpe():      # sai da esquiva direto para o golpe, o pulo ou a guarda
		return
	if te > (0.26 if recuando else 0.31):
		if fila == "pular" and no_chao and fila_t > 0.0 or _tenta_defesa():
			if estado == "esquiva":
				muda("livre")
			return
	if te > (0.34 if recuando else 0.42):
		correndo = correndo or (Input.is_action_pressed("esquivar") and _eixo() != 0.0)      # esquiva segurada vira corrida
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

func janela_max() -> float:
	return APARO + (0.05 if Jogo.tem_peca("luvas") else 0.0)

func _tenta_defesa() -> bool:
	if not no_chao or not Input.is_action_pressed("defender") or not guarda_solta:
		return false
	janela = janela_max() if afobo <= 1.0 else 0.0
	afobo = minf(afobo + 1.0, 2.2)
	combo = 0
	carga = 0.0
	_defende()
	return true

func _defende() -> void:
	guarda_solta = false
	muda("defesa")
	if janela > 0.0:      # brilho curto: e enquanto ele dura que o golpe pode ser aparado
		Efeito.solta(self, Vector2(lado * 26, -58), "guarda", {"lado": lado, "tam": 40.0, "dur": janela, "cor": Color(0.55, 1, 0.85)})

## Preso nas maos de um chefe. Quem prende tambem solta; apertar ataque ajuda a escapar antes.
func _e_preso(d: float) -> void:
	velocity = Vector2(0, -26.0)
	anim("dor")
	if _consome("leve") or _consome("pular") or _consome("esquivar"):
		te += 0.36
		mundo.treme(3.0)
	if te > 1.6:
		invul = 0.6
		muda("livre")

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
	if te > 0.08 and _tenta_golpe() or _tenta_esquiva():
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

## Esquivou no ultimo instante: o tempo desacelera, volta folego e abre o contra-ataque.
func _por_um_triz() -> void:
	perfeita = true
	contra_t = 0.9
	energia = minf(energia + 6.0, Jogo.energia_max())
	folego = minf(folego + 16.0, Jogo.folego_max())
	invul = maxf(invul, 0.3)
	Som.toca("passo", -5.0, 1.3)
	Efeito.solta(get_parent(), centro(), "anel", {"tam": 90.0, "cor": Color(0.5, 1, 0.85), "dur": 0.4})
	mundo.lento(0.3, 0.35)

func centro() -> Vector2:
	return global_position + Vector2(0, -44)

# ---------------------------------------------------------------- dano recebido
## Devolve "aparo", "defesa", "nada" ou "dano".
func recebe_golpe(dano: float, de: Node2D, op := {}) -> String:
	if estado == "esquiva" and invul > 0.0 and not perfeita and te < 0.24 and not de is Objeto and not travado:
		_por_um_triz()
	if invul > 0.0 or estado in ["morto", "absorve", "descansa"] or travado:
		return "nada"
	if (de is Projetil or de is Inimigo and not de.solto) and mundo.area_segura(global_position):
		return "nada"
	var dx := signf(de.global_position.x - global_position.x)
	if estado in ["defesa", "aparo"] and (dx == lado or dx == 0.0) and not op.get("indefensavel", false):
		if (estado == "defesa" and te < janela) or estado == "aparo":
			contra_t = 1.0
			afobo = maxf(afobo - 1.0, 0.0)      # a defesa que aparou nao foi desperdicada
			energia = minf(energia + 9.0, Jogo.energia_max())
			folego = minf(folego + 14.0, Jogo.folego_max())
			muda("aparo")
			invul = 0.25
			Som.toca("aparo")
			Efeito.solta(get_parent(), global_position + Vector2(lado * 40, -60), "faisca", {"tam": 80.0, "cor": Color(1, 0.9, 0.5), "dur": 0.35})
			Efeito.solta(get_parent(), global_position + Vector2(lado * 40, -60), "anel", {"tam": 60.0, "cor": Color(0.5, 1, 0.75), "dur": 0.3})
			Efeito.solta(get_parent(), global_position + Vector2(lado * 40, -60), "alerta", {"tam": 70.0, "cor": Color(1, 1, 0.85), "dur": 0.22})
			mundo.para(0.1)
			mundo.lento(0.22, 0.45)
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
	dano *= Jogo.defesa_mult()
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
