class_name Objeto
extends Node2D
## Objetos do mapa. Todos: santuario, bau, memoria, alavanca, porta, barreira, ilusao, portal, NPC, dica, espinhos, essencia perdida.
## Ducke: quebra. Distrito: movel, jato, prensa, braseiro. Porto: boia, agua, corrente, raio. Ponta Negra: espelho, oculta, falso, placa_eco.
const B := 32.0
var o: Dictionary
var mapa: Mapa
var t := randf() * 6.0
var perto := false
var usado := false
var spr: Node2D
var corpo: StaticBody2D
var vida := 1
var plat: AnimatableBody2D
var base := Vector2.ZERO
var area: Area2D
var peso := 0.0          # quanto a boia afundou
var afogou := 0.0
var viva: AguaViva       # superficie da arena
var espera := 0.0        # descanso do sino, do lustre e do salto da vitoria-regia
var giro_v := 0.0
var queda := 0

func _ready() -> void:
	call("_faz_" + o.t)

func imagem(n: String, aditiva := false) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load(mapa._arte(n))
	s.centered = false
	s.offset = Vector2(-s.texture.get_width() * 0.5, -s.texture.get_height() + 5)
	if aditiva:
		s.material = Util.aditivo()
	add_child(s)
	return s

func parede(camada: int, w: float, h: float) -> void:
	corpo = StaticBody2D.new()
	corpo.collision_layer = camada
	corpo.collision_mask = 0
	add_child(corpo)
	mapa._caixa(corpo, Rect2(0, -h * B, w * B, h * B))

func luz_em(y: float, c: Color, tam: float, f := 0.9) -> void:
	var l := Util.luz(c, tam, f)
	l.position.y = y
	add_child(l)

func _faz_santuario() -> void:
	z_index = -5
	spr = imagem("santuario")
	luz_em(-70, Color(0.4, 1, 0.6), 520)
	var h := Util.halo(Color(0.25, 0.9, 0.5, 0.3), 260)
	h.position.y = -80
	add_child(h)

func _faz_bau() -> void:
	usado = Jogo.feito(o.id)
	spr = imagem("bau2" if usado else "bau")
	if not usado:
		luz_em(-20, Color(0.5, 1, 0.6), 170, 0.6)

func _faz_memoria() -> void:
	usado = Jogo.feito(o.id)
	visible = not usado
	var h := Util.halo(Color(0.4, 0.9, 1.0, 0.8), 70)
	h.position.y = -30
	add_child(h)
	luz_em(-30, Color(0.5, 0.9, 1), 220, 0.8)

func _faz_alavanca() -> void:
	usado = Jogo.feito(o.id)
	spr = imagem("alavanca")
	if usado:
		spr.scale.x = -1

func _faz_porta() -> void:
	if Jogo.feito(o.id):
		return
	parede(Combate.C_TERRENO, 1.0, o.h)
	spr = imagem("raizes")
	spr.position.x = 16
	spr.scale = Vector2.ONE * (o.h * B + 10) / spr.texture.get_height()

func _faz_barreira() -> void:
	parede(Combate.C_BARREIRA, 1.0, o.h)
	luz_em(-60, Color(0.4, 1, 0.7), 260, 0.7)

func _faz_ilusao() -> void:
	usado = Jogo.feito(_viu())
	if not Jogo.tem_peca("elmo"):
		parede(Combate.C_TERRENO, o.w, o.h)
	z_index = 7 if Jogo.tem_peca("elmo") else 1     # fechada: Uira fica na frente, como nas outras paredes
	spr = Node2D.new()
	add_child(spr)
	var s := Sprite2D.new()
	s.texture = load("res://assets/environments/" + _ilus())
	s.centered = false
	s.position = Vector2(-16, -(o.h + 1) * B)   # a arte sobra 16 px de cada lado e entra 1 bloco no teto
	spr.add_child(s)

func _viu() -> String:
	return "ilusao_vista" if mapa.id == "mindu" else "ilusao_%s_%d" % [mapa.id, int(o.x)]
func _ilus() -> String:
	return "ilusao.png" if mapa.id == "mindu" else "ilusao_%s_%d.png" % [mapa.id, int(o.x)]

## Muralha que so cai com golpe pesado (rachada) ou com a Furia Ancestral.
func _faz_quebra() -> void:
	if Jogo.feito(o.id):
		return
	parede(Combate.C_TERRENO, o.w, o.h)
	vida = 2 if o.forca == "pesado" else 1
	var s := Sprite2D.new()
	s.texture = load(mapa._arte("muralha" if o.forca == "furia" else "rachada"))
	s.centered = false
	s.scale = Vector2(o.w * B + 26, o.h * B + 8) / s.texture.get_size()
	s.position = Vector2(-13, -o.h * B - 4)
	add_child(s)
	spr = s
	area = Combate.area_ferida(self, Vector2(o.w * B + 12, o.h * B), Vector2(o.w * B * 0.5, -o.h * B * 0.5), Combate.C_FERIDO_INIMIGO)
	if o.forca == "furia":
		luz_em(-60, Color(1, 0.7, 0.3), 240, 0.5)

func centro() -> Vector2:
	match o.t:
		"quebra": return global_position + Vector2(o.w * B * 0.5, -minf(o.h * B * 0.5, 50.0))
		"braseiro": return global_position + Vector2(0, -44)
		"sino", "lustre": return global_position + spr.position + Vector2(0, 46)
	return global_position + Vector2(0, -30)

## Golpe de Uira em algo que nao e inimigo.
func recebe(_dano: float, _post: float, de: Node2D) -> bool:
	if o.t == "sino":
		_toca_sino(de)
		return false
	if o.t == "lustre":
		if queda == 0 and espera <= 0.0:
			_solta_lustre()
		return false
	if o.t == "braseiro":
		if not usado and de is Projetil and de.tipo == "bola" and Jogo.tem_poder("chama"):
			_acende()
		return false
	if o.t != "quebra" or usado:
		return false
	var forte: bool = de is Uira and de.golpe in ["pesado", "contra"] or de is Projetil and de.tipo in ["perfura", "onda"]
	var furia: bool = de is Uira and de.furioso or de is Projetil and de.tipo == "onda"
	if (o.forca == "furia" and not furia) or not forte:
		Som.toca("defesa", -8.0, 0.7)
		mapa.hud.mensagem("Só uma força ancestral quebraria isto" if o.forca == "furia" else "Está rachada. Um golpe pesado pode derrubar")
		return false
	vida -= 1
	Som.toca("impacto")
	mapa.treme(6.0)
	for i in 4:
		Efeito.solta(mapa, global_position + Vector2(randf() * o.w * B, -randf() * o.h * B), "poeira", {"tam": 60.0, "dur": 0.6})
	if vida > 0:
		spr.modulate = Color(1.25, 1.15, 1.0)
		return false
	usado = true
	Jogo.marca(o.id)
	corpo.queue_free()
	corpo = null
	area.queue_free()
	Som.toca("quebra")
	var tw := spr.create_tween()
	tw.tween_property(spr, "modulate:a", 0.0, 0.35)
	mapa.hud.mensagem("O caminho se abriu")
	Jogo.salva()
	return false

# ---------------------------------------------------------- plataformas que andam, boiam ou se escondem
func _tabuleiro(img: String) -> void:
	plat = AnimatableBody2D.new()
	plat.sync_to_physics = false
	plat.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_ON
	plat.collision_layer = Combate.C_PLATAFORMA
	plat.collision_mask = 0
	add_child(plat)
	mapa._caixa(plat, Rect2(0, 0, o.w * B, 10), true)
	var s := Sprite2D.new()
	s.texture = load(mapa._arte(img))
	s.centered = false
	s.scale = Vector2.ONE * (o.w * B + 8) / s.texture.get_width()
	s.position = Vector2(-4, -4)
	plat.add_child(s)
	spr = s
	z_index = 1

func _faz_movel() -> void:
	_tabuleiro("movel")

func _faz_boia() -> void:
	_tabuleiro("boia" if mapa.id == "porto" else "mesa")
	if mapa.rio_x(o.x):
		z_index = 7

## Barco meio afundado: nao cede, e quem esta nele fica acima da onda.
func _faz_casco() -> void:
	_tabuleiro("barco2")
	var k: float = (o.w * B + 26.0) / spr.texture.get_width()
	spr.scale = Vector2(k, k)
	spr.position = Vector2(-10, -30.0 * k)
	spr.modulate = Color(0.78, 0.84, 0.86)
	z_index = 7

func _faz_oculta() -> void:
	_tabuleiro("oculta")
	spr.modulate.a = 0.0

func _physics_process(d: float) -> void:
	if plat == null or mapa.uira == null:
		return
	var u := mapa.uira
	var topo := plat.global_position.y
	var em_cima: bool = u.is_on_floor() and absf(u.global_position.y - topo) < 8 and u.global_position.x > plat.global_position.x - 14 and u.global_position.x < plat.global_position.x + o.w * B + 14
	if o.t == "movel":
		var k := 0.5 - 0.5 * cos(TAU * (Time.get_ticks_msec() * 0.0 + mapa.relogio + o.get("fase", 0.0)) / o.per)
		plat.position = Vector2(o.get("dx", 0), o.get("dy", 0)) * B * k
	elif o.t == "regia":
		_regia(d, em_cima, u)
	elif o.t == "boia":
		peso = move_toward(peso, 1.0 if em_cima else 0.0, d * (0.55 if em_cima else 0.8))
		afunda = move_toward(afunda, 0.0, d * 0.55)
		plat.position.y = peso * o.get("afunda", 0.6) * B + 74.0 * smoothstep(0.0, 0.4, afunda) + sin(mapa.relogio * 1.6 + o.x) * 3.0

# ---------------------------------------------------------- perigos das maquinas e da agua
func _faz_jato() -> void:
	imagem("bico").position = Vector2(o.get("w", 1.0) * 16, 0)
	luz_em(-50, Color(1, 0.55, 0.2), 220, 0.6)

## 0 parado, 1 avisando, 2 aceso.
func _ciclo() -> int:
	if o.t == "jato" and Jogo.feito(mapa.bid):      # purificado o Boitata, as fornalhas descansam: um sopro curto e raro
		var q: float = fposmod(mapa.relogio + o.get("fase", 0.0), 7.0)
		return 2 if q < 0.6 else (1 if q > 6.4 else 0)
	var p: float = fposmod(mapa.relogio + o.get("fase", 0.0), o.get("per", 3.2))
	return 2 if p < o.get("on", 1.1) else (1 if p > o.get("per", 3.2) - 0.6 else 0)

func _faz_prensa() -> void:
	var s := Sprite2D.new()
	s.texture = load(mapa._arte("prensa"))
	s.centered = false
	s.scale = Vector2.ONE * (o.w * B) / s.texture.get_width()
	s.position = Vector2(0, -o.h * B - s.texture.get_height() * s.scale.y + 24)
	add_child(s)
	spr = s
	base = s.position
	z_index = -1

func _faz_agua() -> void:
	z_index = 8
	if o.get("id", "") == "arena":      # arena: agua rasa e viva; so o desenho e as ondas, ninguem se afoga
		viva = AguaViva.new()
		viva.larg = o.w * B
		viva.mapa = mapa
		viva.nivel = -_nivel()
		viva.funda = o.h > 1.2
		add_child(viva)
		if mapa.id == "ponta":
			viva.cores(Color(0.24, 0.13, 0.36), Color(1.0, 0.78, 0.97))

## Vitoria-regia e tabua do salao: boiam na agua da arena, cedem com o peso e protegem das ondas rasteiras.
func _faz_regia() -> void:
	_tabuleiro("regia" if mapa.id == "porto" else "mesa")
	spr.position.y = -11.0 if mapa.id == "porto" else -9.0
	spr.modulate = Color(0.80, 0.86, 0.90) if mapa.id == "porto" else Color(0.86, 0.72, 0.86)
	z_index = 7      # dentro da agua (8), na frente do chefe
	plat.process_priority = 5

## Sino do barco e lustre do salao: pendurados, respondem a lanca.
func _faz_sino() -> void:
	_pendura(Vector2(64, 74), 44.0)
func _faz_lustre() -> void:
	_pendura(Vector2(140, 92), 124.0)

func _pendura(ferida: Vector2, dy: float) -> void:
	z_index = 1
	spr = Node2D.new()      # gira no gancho, la em cima
	spr.position.y = -o.h * B
	add_child(spr)
	var s := Sprite2D.new()
	s.texture = load(mapa._arte(o.t))
	s.centered = false
	s.offset = Vector2(-s.texture.get_width() * 0.5, 0)
	spr.add_child(s)
	base = spr.position
	area = Combate.area_ferida(self, ferida, spr.position + Vector2(0, dy), Combate.C_FERIDO_INIMIGO)
	if o.t == "lustre":
		luz_em(-o.h * B + 50, Color(1, 0.6, 0.95), 300, 0.3)

func _balanca(d: float) -> void:
	giro_v += (-spr.rotation * 22.0 - giro_v * 0.9) * d
	spr.rotation += giro_v * d + sin(t * 0.9 + o.x) * 0.0006
	espera = maxf(0.0, espera - d)
	area.collision_layer = Combate.C_FERIDO_INIMIGO if espera <= 0.0 and queda == 0 else 0      # descansando nao da golpe nem energia

func _toca_sino(de: Node2D) -> void:
	giro_v = 5.0 * signf(global_position.x - de.global_position.x)
	if espera > 0.0:
		Som.toca("defesa", -8.0, 0.6)
		return
	espera = 11.0
	Som.toca("segredo", 2.0, 0.55)
	mapa.treme(4.0)
	for k in 3:
		Efeito.solta(mapa, centro(), "anel", {"tam": 90.0 + k * 90.0, "cor": Color(1.0, 0.86, 0.5), "dur": 0.5 + k * 0.16, "materia": "magia"})
	for n in get_tree().get_nodes_in_group("agua_viva"):
		n.toca(global_position.x, 220.0, 4)
	if mapa.na_arena and is_instance_valid(mapa.chefe) and mapa.chefe.has_method("ouve_sino"):
		mapa.chefe.ouve_sino()

## Corta a corrente: o lustre despenca, fere quem estiver embaixo e volta a ser erguido depois.
func _solta_lustre() -> void:
	if espera > 0.0 or queda != 0:
		return
	queda = 1
	area.set_deferred("collision_layer", 0)
	giro_v = 0.0
	Som.toca("quebra", -3.0, 1.3)
	Vfx.jorro(mapa, global_position + base, "estrela", Color(1, 0.75, 0.95), 8, 160.0, {"vida": 0.5, "g": 300.0})

func _cai_lustre(d: float) -> void:
	if queda == 0:
		_balanca(d)
		if spr.position.y < base.y:      # subindo de volta
			spr.position.y = minf(base.y, spr.position.y + 90.0 * d)
		spr.modulate.a = move_toward(spr.modulate.a, 1.0 if espera <= 0.0 else 0.0, d * 2.0)
		if espera > 0.0 and espera - d <= 0.0:
			spr.position.y = base.y - 90.0
		return
	giro_v += 1500.0 * d
	spr.position.y += giro_v * d
	if spr.position.y >= -176.0:
		spr.position.y = -176.0
		queda = 0
		giro_v = 0.0
		espera = 16.0
		var onde := global_position
		Som.toca("quebra", 3.0)
		Som.toca("impacto", 0.0, 1.2)
		mapa.treme(11.0)
		Vfx.impacto(mapa, onde, Color(1, 0.65, 0.95), 1.3, "magia")
		Vfx.espirro(mapa, onde + Vector2(0, -14), 1.8)
		Vfx.jorro(mapa, onde + Vector2(0, -60), "estrela", Color(1, 0.8, 1), 22, 420.0, {"vida": 0.9, "g": 700.0, "ext": Vector2(60, 26)})
		for n in get_tree().get_nodes_in_group("agua_viva"):
			n.toca(onde.x, 320.0, 4)
		if mapa.na_arena:
			for c in mapa.get_children():
				if c is Chefe and absf(c.global_position.x - onde.x) < 105.0 and c.global_position.y > onde.y - 150.0 and c.area.collision_layer != 0:
					c.leva_lustre()

var afunda := 0.0        # a cauda da Iara empurra a tabua para baixo por um instante
func bate_tabua() -> void:
	afunda = 1.0

func _regia(d: float, em_cima: bool, u: Uira) -> void:
	var a: AguaViva = null
	for n in get_tree().get_nodes_in_group("agua_viva"):
		a = n
	if a == null:
		return
	var x: float = plat.global_position.x + o.w * B * 0.5
	var antes := peso
	peso = move_toward(peso, 1.0 if em_cima else 0.0, d * 3.0)
	if em_cima and antes == 0.0:
		a.toca(x, -120.0, 3)
	espera = maxf(0.0, espera - d)
	var sobre: float = (a.get_parent() as Node2D).global_position.y - global_position.y - a.altura(x)      # superficie, vista desta tabua
	afunda = move_toward(afunda, 0.0, d * 0.55)
	plat.position.y = lerpf(plat.position.y, sobre - (7.0 if not a.funda else 13.0) + peso * 7.0 + 74.0 * smoothstep(0.0, 0.4, afunda), minf(1.0, d * 9.0))
	spr.rotation = lerpf(spr.rotation, clampf((a.altura(x - 30) - a.altura(x + 30)) * 0.010, -0.14, 0.14), d * 7.0)
	if em_cima and espera <= 0.0 and u.estado != "morto":      # a onda passa por baixo e joga para o alto em vez de ferir
		for n in mapa.get_children():
			if n is Projetil and n.tipo == "onda" and not n.do_uira and absf(n.global_position.x - u.global_position.x) < 74.0 and signf(u.global_position.x - n.global_position.x) == signf(n.vel.x):
				espera = 0.7
				u.velocity.y = -690.0
				u.invul = maxf(u.invul, 0.45)
				Som.toca("onda", 0.0, 1.3)
				a.toca(x, 200.0, 3)
				Vfx.espirro(mapa, Vector2(x, plat.global_position.y), 1.2)
				break

func _faz_corrente() -> void:
	z_index = 7

func _faz_raio() -> void:
	z_index = 9
	luz_em(-20, Color(0.4, 0.9, 1), 260, 0.6)

func _faz_braseiro() -> void:
	usado = Jogo.feito(o.id)
	spr = imagem("braseiro")
	area = Combate.area_ferida(self, Vector2(50, 80), Vector2(0, -40), Combate.C_FERIDO_INIMIGO)
	if usado:
		_fogo()

func _fogo() -> void:
	var h := Util.halo(Color(1, 0.6, 0.25, 0.8), 120)
	h.position.y = -72
	add_child(h)
	luz_em(-72, Color(1, 0.65, 0.3), 360, 1.0)

func _acende() -> void:
	usado = true
	Jogo.marca(o.id)
	_fogo()
	Som.toca("purifica", -8.0)
	mapa.hud.mensagem("O braseiro antigo voltou a arder")
	_abre_portas()
	Jogo.salva()

func _abre_portas() -> void:
	for n in mapa.objetos.get_children():
		if n.o.t == "porta" and n.o.id == o.id and n.corpo:
			n.corpo.queue_free()
			n.corpo = null
			n.spr.create_tween().tween_property(n.spr, "scale:y", 0.0, 0.8)

func _faz_espelho() -> void:
	spr = imagem("espelho")
	luz_em(-60, Color(0.6, 0.5, 0.9), 220, 0.35)

func _faz_placa_eco() -> void:
	usado = Jogo.feito(o.id)
	z_index = 1

## Chao que so parece chao: cai quem pisa. Um brilho roxo denuncia; o Elmo o deixa transparente.
func _faz_falso() -> void:
	z_index = 1
	spr = Node2D.new()
	add_child(spr)
	var s := Sprite2D.new()
	s.texture = load("res://assets/environments/" + _ilus())
	s.centered = false
	s.position = Vector2(-16, -(o.h + 1) * B)
	spr.add_child(s)

func _faz_npc() -> void:
	spr = Folha.cria(o.id)
	add_child(spr)
	spr.play("parado")
	z_index = 3

func _faz_volta() -> void:
	z_index = -5
	spr = imagem("portal")
	luz_em(-80, Color(0.4, 1, 0.6), 420)

func _faz_portal() -> void:
	z_index = -5
	spr = imagem("portal")
	luz_em(-80, Color(0.4, 1, 0.6), 420)

func _faz_araci() -> void:
	spr = Folha.cria("araci")
	add_child(spr)
	spr.play("parado")
	z_index = 3

func _faz_dica() -> void:
	pass

func _faz_espinhos() -> void:
	var n := maxi(1, roundi(o.w * B / 150.0))
	for i in n:
		var s := imagem("espinhos")
		s.position.x = (i + 0.5) * o.w * B / n
		s.scale = Vector2.ONE * (o.w * B / n / s.texture.get_width() * 1.04)

func _faz_perdida() -> void:
	var h := Util.halo(Color(0.35, 1, 0.55, 0.9), 74)
	h.position.y = -30
	add_child(h)
	luz_em(-30, Color(0.4, 1, 0.6), 260)

# ------------------------------------------------------------
func _alcance() -> Vector2:
	match o.t:
		"santuario": return Vector2(64, 120)
		"portal", "volta": return Vector2(50, 160)
		"araci", "npc", "espelho": return Vector2(60, 120)
	return Vector2(44, 80)

func _process(d: float) -> void:
	t += d
	if mapa.uira == null:
		return
	var u := mapa.uira
	var v := u.global_position - global_position
	perto = absf(v.x) < _alcance().x and v.y < 24 and v.y > -_alcance().y and not mapa.ocupado and u.estado == "livre" and u.no_chao
	match o.t:
		"dica":
			if v.x > 0 and v.x < o.w * B and v.y < 20 and v.y > -170:
				if o.txt != "passo" or Jogo.tem_poder("passo"):
					mapa.hud.dica(mapa.textos.dicas[o.txt])
		"barreira":                # quem chega sem energia recebe o bastante para uma travessia
			if Jogo.tem_poder("passo") and u.energia < 12.0 and v.length() < 110:
				u.energia = minf(u.energia + 8.0 * d, 12.0)
		"espinhos":
			if v.x > -6 and v.x < o.w * B + 6 and v.y > -26 and v.y < 40 and u.estado != "morto":
				if u.recebe_golpe(18.0, self, {"indefensavel": true}) == "dano":
					if o.w >= 8 and u.estado != "morto":      # fosso largo nao tem saida a pe: devolve a margem, como a agua funda
						u.volta_ao_seguro()
					else:
						u.velocity = Vector2(0, -560)
		"perdida":
			if v.length() < 60 and u.estado != "morto" and not usado:
				usado = true
				Jogo.ganha_essencia(o.n)
				Jogo.dados.perdida = {}
				Som.toca("essencia")
				Efeito.solta(mapa, global_position + Vector2(0, -30), "essencia", {"tam": 90.0, "dur": 0.8})
				mapa.hud.mensagem("Essência recuperada")
				queue_free()
		"jato":
			if _ciclo() == 2 and v.x > -4 and v.x < o.get("w", 1.0) * B + 4 and v.y < 6 and v.y > -o.h * B - 10 and u.estado != "morto":
				u.recebe_golpe(o.get("dano", 16.0), self, {"indefensavel": true})
			if _ciclo() == 1 and fmod(t, 0.2) < d and v.length() < 500:
				Efeito.solta(mapa, global_position + Vector2(o.get("w", 1.0) * 16, -8), "essencia", {"tam": 20.0, "dur": 0.4, "cor": Color(1, 0.6, 0.2)})
		"prensa":
			var p: float = fposmod(mapa.relogio + o.get("fase", 0.0), o.get("per", 3.6))
			var k := clampf(p / 0.16, 0, 1) if p < 0.9 else 1.0 - clampf((p - 0.9) / 1.2, 0, 1)
			var treme := sin(t * 60.0) * 1.5 if p > o.get("per", 3.6) - 0.6 else 0.0
			spr.position = base + Vector2(treme, k * (o.h * B - 24))
			if p < 0.16 + d and p >= 0.16 - d * 0.5 and v.length() < 700:
				Som.toca("impacto", -6.0 - v.length() * 0.02)
				mapa.treme(3.0)
				Efeito.solta(mapa, global_position + Vector2(o.w * 16, 0), "poeira", {"tam": 60.0, "dur": 0.5})
			if p < 0.55 and k > 0.3 and v.x > -8 and v.x < o.w * B + 8 and v.y < 6 and v.y > -o.h * B and u.estado != "morto":
				if u.recebe_golpe(26.0, self, {"indefensavel": true}) == "dano":
					u.velocity.x = 300.0 * (1.0 if v.x > o.w * 16 else -1.0)
		"agua":
			if viva:
				viva.nivel = -_nivel()
			if o.h > 1.2:
				_agua(d, u, v)
		"sino":
			_balanca(d)
			queue_redraw()
		"lustre":
			_cai_lustre(d)
			queue_redraw()
		"corrente":
			if v.x > 0 and v.x < o.w * B and v.y > -o.h * B and v.y < 8 and u.estado != "passo":
				u.empurra = o.forca
		"raio":
			var c := _ciclo()
			if c == 2 and v.x > -6 and v.x < o.w * B + 6 and v.y < 10 and v.y > -o.get("h", 1.2) * B and u.estado != "morto":
				u.recebe_golpe(15.0, self, {"indefensavel": true})
		"oculta":
			var perto2: bool = Jogo.feito(mapa.bid) or absf(plat.global_position.x + o.w * 16 - u.global_position.x) < o.w * 16 + 120 and absf(plat.global_position.y - u.global_position.y) < 190
			spr.modulate.a = move_toward(spr.modulate.a, 0.95 if perto2 else 0.05 + 0.05 * sin(t * 2.0), d * 2.4)
		"falso":
			if Jogo.feito(mapa.bid):      # sem o Boto a mentira se desfaz: sobra o buraco a vista
				spr.modulate.a = move_toward(spr.modulate.a, 0.12, d)
				return
			var caiu: bool = v.x > -10 and v.x < o.w * B + 10 and v.y > -o.h * B + 6 and v.y < 40
			spr.modulate.a = move_toward(spr.modulate.a, 0.15 if caiu else (0.5 if Jogo.tem_peca("elmo") else 1.0), d * 3.0)
			if caiu and not usado:
				usado = true
				Som.toca("clone", -6.0)
		"placa_eco":                # quem chega sem energia recebe o bastante para um reflexo
			if not usado and Jogo.tem_poder("reflexo") and u.energia < 22.0 and v.length() < 260:
				u.energia = minf(u.energia + 8.0 * d, 22.0)
			if not usado and is_instance_valid(mapa.eco) and absf(mapa.eco.global_position.x - global_position.x) < 40 and absf(mapa.eco.global_position.y - global_position.y) < 40:
				peso += d
				if peso > 0.5:
					usado = true
					Jogo.marca(o.id)
					Som.toca("alavanca")
					mapa.treme(5.0)
					mapa.hud.mensagem("O reflexo segurou a placa")
					_abre_portas()
					Jogo.salva()
		"ilusao":
			if Jogo.tem_peca("elmo"):
				if corpo:
					corpo.queue_free()
					corpo = null
				var dentro: bool = v.x > -70 and v.x < o.w * B + 70 and v.y < 20 and v.y > -o.h * B
				spr.modulate.a = move_toward(spr.modulate.a, 0.12 if dentro else 0.72 + 0.2 * sin(t * 3), d * 3)
				if dentro and not usado:
					usado = true
					Jogo.marca(_viu())
					Som.toca("segredo")
					mapa.hud.mensagem("O Elmo dos Ancestrais revela o que estava oculto")
		"bau", "memoria", "alavanca":
			perto = perto and not usado
		"portal":
			perto = perto and Jogo.feito(mapa.bid)
	if perto:
		mapa.hud.convite({"santuario": "Descansar", "bau": "Abrir", "memoria": "Tocar a memória", "alavanca": "Acionar", "portal": _destino(), "volta": "Voltar ao " + Jogo.regioes()[o.get("para", "mindu")].nome, "araci": "Conversar", "npc": "Conversar", "espelho": "Atravessar o espelho"}.get(o.t, ""))
	if o.t in ["barreira", "memoria", "perdida", "ilusao", "jato", "agua", "corrente", "raio", "falso", "placa_eco"]:
		queue_redraw()

func _destino() -> String:
	var ordem: Array = Jogo.regioes().ordem
	var i := ordem.find(mapa.id) + 1
	return "Seguir para: " + Jogo.regioes()[ordem[i]].nome if i < ordem.size() else "Seguir adiante"

## Agua funda. Sem a Bencao das Aguas ela devolve Uira a margem; com ela, da para nadar.
var extra := 0.0      # cheia pedida pela luta (Iara, fase 2)
func _nivel() -> float:
	return -(o.h + extra) * B - o.get("sobe", 0.0) * B * (0.5 - 0.5 * cos(TAU * (mapa.relogio + o.get("fase", 0.0)) / o.get("per", 9.0)))

func _agua(d: float, u: Uira, v: Vector2) -> void:
	afogou -= d
	var dentro: bool = v.x > 0 and v.x < o.w * B and v.y < 8 and v.y > _nivel() + (34.0 if u.estado != "nada" else 12.0)
	if not dentro or u.estado == "morto" or mapa.ocupado and not mapa.na_arena:
		return
	if Jogo.tem_poder("aguas"):
		u.raso_so = false
		if u.estado != "nada":
			Som.toca("onda", -6.0)
			Efeito.solta(mapa, Vector2(u.global_position.x, global_position.y + _nivel()), "poeira", {"tam": 40.0, "dur": 0.4})
			u.muda("nada")
		u.agua_topo = global_position.y + _nivel()
		u.molhado = 0.12
	elif mapa.na_arena:      # no rio da Iara quem cai boia e volta pulando: cansa, mas so machuca se ficar
		if u.estado in ["livre", "dor", "golpe", "defesa", "cura"]:
			if u.estado == "livre":
				Som.toca("onda", -6.0)
			u.muda("nada")
		u.agua_topo = global_position.y + _nivel()
		u.molhado = 0.12
		u.raso_so = true
		if u.folego <= 0.5 and afogou <= 0.0:
			afogou = 1.2
			u.invul = 0.0
			u.recebe_golpe(8.0, self, {"indefensavel": true})
			if u.estado != "morto":
				u.folego = Jogo.folego_max() * 0.6
				u.volta_ao_seguro()
	elif afogou <= 0.0:
		afogou = 1.2
		Som.toca("onda")
		Efeito.solta(mapa, Vector2(u.global_position.x, global_position.y + _nivel()), "essencia", {"tam": 90.0, "dur": 0.6, "cor": Color(0.6, 0.9, 1)})
		u.invul = 0.0
		u.recebe_golpe(14.0, self, {"indefensavel": true})
		if u.estado != "morto":
			u.volta_ao_seguro()

func _presente(da: Dictionary) -> void:
	if da.has("lanca"):
		Jogo.marca("lanca_forjada")
		await mapa.hud.conquista("lanca", "LANÇA REFORJADA", "Maíra prendeu metal purificado na ponta da lança.\nSeus golpes ferem 12% mais.")
	elif da.has("frasco"):
		Jogo.marca("frasco_" + o.id)
		Jogo.dados.frascos += 1
		await mapa.hud.conquista("frasco", "FRASCO DE ESSÊNCIA VITAL", "Agora você carrega um frasco de cura a mais.")
	elif da.has("essencia"):
		Jogo.ganha_essencia(int(da.essencia))
		mapa.hud.mensagem("+%d de Essência Ancestral" % int(da.essencia))

## Sobreviventes: primeira conversa (com presente), conversa curta e conversa depois do chefe.
func _conversa_npc() -> void:
	spr.play("fala")
	spr.scale.x = -1.0 if mapa.uira.global_position.x > global_position.x else 1.0
	var c: String = o.id + ("3" if Jogo.feito(mapa.bid) else ("2" if Jogo.feito(o.id) else ""))
	await mapa.dialogo(c)
	if not Jogo.feito(o.id) and o.has("da"):
		mapa.trava(true)
		await _presente(o.da)
		mapa.trava(false)
	Jogo.marca(o.id)
	if o.has("vende") and not Jogo.feito("frasco_" + o.id):
		if Jogo.dados.essencia < int(o.vende):
			mapa.hud.mensagem("Frasco à venda por %d de essência" % int(o.vende))
		else:
			mapa.trava(true)
			if await mapa.hud.pergunta("Trocar %d de essência por um frasco de cura a mais?" % int(o.vende), "Trocar"):
				Jogo.ganha_essencia(-int(o.vende))
				await _presente({"frasco": 1})
			mapa.trava(false)
	Jogo.salva()
	spr.play("parado")

func _atravessa() -> void:
	mapa.trava(true)
	Som.toca("clone")
	Efeito.solta(mapa, global_position + Vector2(0, -60), "anel", {"tam": 130.0, "dur": 0.5, "cor": Color(0.8, 0.7, 1)})
	await mapa.hud.escurece(1.0, 0.25)
	var u := mapa.uira
	u.position = Vector2(o.par[0] * B, o.par[1] * B - 1)
	u.velocity = Vector2.ZERO
	mapa.cam.position = u.position + Vector2(0, -100)
	u.reset_physics_interpolation()
	mapa.cam.reset_physics_interpolation()
	await mapa.hud.escurece(0.0, 0.3)
	mapa.trava(false)

const USA := ["santuario", "portal", "volta", "espelho", "npc", "araci", "alavanca", "bau", "memoria"]      # so estes respondem ao E: uma dica por perto nao pode engolir o botao
func _unhandled_input(e: InputEvent) -> void:
	if not perto or usado or mapa.ocupado or o.t not in USA or not Jogo.apertou(e, "interagir"):
		return
	get_viewport().set_input_as_handled()
	match o.t:
		"santuario": mapa.descansa(o.id, global_position)
		"portal": mapa.fim_da_fase()
		"volta": mapa.vai_para(o.para, "volta")
		"espelho": _atravessa()
		"npc": _conversa_npc()
		"araci":
			spr.play("fala")
			spr.scale.x = -1.0 if mapa.uira.global_position.x > global_position.x else 1.0
			await mapa.dialogo("araci3" if Jogo.feito(mapa.bid) else ("araci2" if Jogo.feito("araci") else "araci"))
			Jogo.marca("araci")
			Jogo.salva()
			spr.play("parado")
		"alavanca":
			usado = true
			Jogo.marca(o.id)
			spr.scale.x = -1
			Som.toca("alavanca")
			mapa.treme(5.0)
			mapa.hud.mensagem("Um atalho se abriu")
			_abre_portas()
			Jogo.salva()
		"memoria":
			usado = true
			visible = false
			Jogo.marca(o.id)
			Jogo.dados.memorias.append(o.id)
			Jogo.salva()
			Som.toca("segredo")
			mapa.trava(true)
			await mapa.hud.conquista("", mapa.textos.memorias[o.id][0], mapa.textos.memorias[o.id][1])
			mapa.trava(false)
		"bau": _abre()

func _abre() -> void:
	usado = true
	Jogo.marca(o.id)
	spr.texture = load(mapa._arte("bau2"))
	spr.offset = Vector2(-spr.texture.get_width() * 0.5, -spr.texture.get_height() + 5)
	Som.toca("bau")
	Efeito.solta(mapa, global_position + Vector2(0, -30), "essencia", {"tam": 80.0, "dur": 0.9})
	if o.da.has("essencia"):
		Jogo.ganha_essencia(int(o.da.essencia))
		mapa.hud.mensagem("+%d de Essência Ancestral" % int(o.da.essencia))
	elif o.da.has("frasco"):
		Jogo.marca("frasco_extra" if mapa.id == "mindu" else "frasco_" + o.id)
		Jogo.dados.frascos += 1
		mapa.trava(true)
		await mapa.hud.conquista("frasco", "FRASCO DE ESSÊNCIA VITAL", "Agora você carrega um frasco de cura a mais.")
		mapa.trava(false)
	elif o.da.has("peca"):
		Jogo.dados.armadura.append(o.da.peca)
		mapa.trava(true)
		mapa.uira.muda("absorve")
		Som.toca("poder")
		var pc: Array = Jogo.regioes().pecas[o.da.peca]
		await mapa.hud.conquista(o.da.peca, pc[0], "Peça %d de 10 da Armadura dos Dez Guardiões.\n%s" % [Jogo.dados.armadura.size(), pc[1]])
		mapa.uira.muda("livre")
		mapa.trava(false)
	Jogo.salva()

func _draw() -> void:
	match o.t:
		"jato":
			var c := _ciclo()
			var w: float = o.get("w", 1.0) * B
			if c == 2:
				for i in 7:
					var x := w * (0.5 + (i - 3) * 0.14)
					var h: float = o.h * B * (1.0 - absf(i - 3) * 0.13) * (0.88 + 0.12 * sin(t * 34 + i * 2))
					draw_colored_polygon(PackedVector2Array([Vector2(x - 8, -8), Vector2(x - 9, -h * 0.5), Vector2(x + sin(t * 21 + i) * 5, -h), Vector2(x + 9, -h * 0.5), Vector2(x + 8, -8)]), Color(1, 0.45 + 0.13 * (3 - absf(i - 3)), 0.15 + 0.12 * (3 - absf(i - 3)), 0.75))
			elif c == 1:
				draw_rect(Rect2(w * 0.5 - 8, -16, 16, 6), Color(1, 0.6, 0.2, 0.5 + 0.4 * sin(t * 30)))
		"sino", "lustre":      # corrente ate o teto
			if spr:
				var topo := base.y - 520.0
				var fim: Vector2 = base if queda == 0 and espera <= 0.0 else base + Vector2(0, -90)
				var y := topo
				while y < fim.y + 4.0:
					draw_rect(Rect2(-2, y, 4, 7), Color(0.16, 0.12, 0.14))
					draw_rect(Rect2(-1, y + 1, 2, 5), Color(0.52, 0.42, 0.34) if int(y / 9.0) % 2 == 0 else Color(0.36, 0.28, 0.25))
					y += 9.0
		"agua":
			if viva:
				return
			var y := _nivel()
			var w: float = o.w * B
			var cl: Array = o.get("cor", [0.10, 0.34, 0.38])
			var c := Color(cl[0], cl[1], cl[2])
			var pts := PackedVector2Array()
			var n := int(w / 16)
			for i in n + 1:
				pts.append(Vector2(i * 16.0, y + sin(t * 1.9 + i * 0.55) * 2.4 + sin(t * 1.1 + i * 0.21) * 1.6))
				pts[i].y = minf(pts[i].y, -0.5)
			var corpo_a := pts.duplicate()
			corpo_a.append(Vector2(w, 0))
			corpo_a.append(Vector2(0, 0))
			draw_colored_polygon(corpo_a, Color(c, 0.62))
			draw_polyline(pts, Color(c.lightened(0.6), 0.85), 2.0)
			for i in int(w / 70):
				var x := fposmod(i * 71.0 + t * 11.0, w - 30.0)
				draw_rect(Rect2(x, y + 9 + (i * 37 % 40), 18 + i % 3 * 8, 2), Color(c.lightened(0.45), 0.35))
		"corrente":
			for i in int(o.w * o.h * 0.8) + 4:
				var x := fposmod(i * 97.0 + t * o.forca * 2.6, o.w * B)
				var y := -fposmod(i * 53.0, o.h * B)
				draw_rect(Rect2(x, y, 26, 2), Color(0.75, 0.95, 1, 0.35 * minf(1.0, minf(x, o.w * B - x) / 40.0)))
		"raio":
			var c := _ciclo()
			var w: float = o.w * B
			if c == 0:
				return
			for k in (3 if c == 2 else 1):
				var pts := PackedVector2Array()
				for i in int(w / 14) + 1:
					pts.append(Vector2(i * 14.0, -4 - randf() * (30.0 if c == 2 else 7.0)))
				draw_polyline(pts, Color(0.6, 0.95, 1, 0.9 if c == 2 else 0.4), 2.0)
		"falso":
			for i in 7:
				var p := Vector2(fposmod(i * 41.0 + t * 7, o.w * B), -o.h * B - fposmod(i * 17.0 + t * 14, 26.0))
				draw_rect(Rect2(p, Vector2(2, 2)), Color(0.8, 0.6, 1, 0.65))
		"placa_eco":
			draw_rect(Rect2(-26, -5 if not usado else -2, 52, 6), Color(0.5, 0.42, 0.7))
			draw_rect(Rect2(-20, -6 if not usado else -3, 40, 2), Color(0.85, 0.75, 1, 0.6 + 0.3 * sin(t * 3)))
		"barreira":
			var h: float = o.h * B
			for i in 7:
				var x := 16 + sin(t * 1.4 + i * 1.7) * 9 + (i - 3) * 3.0
				var pts := PackedVector2Array()
				var passos := int(h / 16)
				for k in passos + 1:
					pts.append(Vector2(x + sin(t * 2.2 + k * 0.7 + i) * 5, -k * h / passos))
				draw_polyline(pts, Color(0.35, 1, 0.65, 0.35 + 0.2 * sin(t * 3 + i)), 2.0)
			draw_rect(Rect2(2, -h, 28, h), Color(0.25, 0.95, 0.55, 0.12 + 0.05 * sin(t * 2)))
		"memoria":
			var y := -30 + sin(t * 2) * 5
			draw_colored_polygon(PackedVector2Array([Vector2(0, y - 13), Vector2(7, y), Vector2(0, y + 13), Vector2(-7, y)]), Color(0.75, 0.97, 1))
		"perdida":
			for i in 6:
				var a := t * 1.6 + i * TAU / 6
				draw_rect(Rect2(Vector2(cos(a) * 16, -30 + sin(a * 1.3) * 12), Vector2(3, 3)), Color(0.7, 1, 0.8))
		"ilusao":
			if Jogo.tem_peca("elmo"):
				for i in 10:
					var p := Vector2(fposmod(i * 37.0 + t * 9, o.w * B), -fposmod(i * 53.0 + t * 22, o.h * B))
					draw_rect(Rect2(p, Vector2(2, 2)), Color(0.5, 1, 0.7, 0.9))
