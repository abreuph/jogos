class_name Mapa
extends Node2D
## Monta uma regiao a partir de resources/mapas/<id>.json e conduz santuario, morte, chefe e fim da fase.

signal sair(para: String)

const B := 32.0
var id := "mindu"
var m: Dictionary
var textos: Dictionary
var grade: Array = []
var uira: Uira
var cam: Camera2D
var hud: Hud
var escuro: CanvasModulate
var inimigos: Node2D
var objetos: Node2D
var chefe: Curupira
var taina: Node2D
var portoes: Array = []
var tremor := 0.0
var ocupado := false      # dialogo, menu ou cena em curso
var na_arena := false
var _parado := 0.0
var _ultimo_sant := ""

func _ready() -> void:
	m = JSON.parse_string(FileAccess.get_file_as_string("res://resources/mapas/%s.json" % id))
	textos = JSON.parse_string(FileAccess.get_file_as_string("res://resources/dialogos/%s.json" % id))
	escuro = CanvasModulate.new()
	add_child(escuro)
	_fundos()
	_pedacos()
	_colisao()
	_decor()
	inimigos = Node2D.new()
	inimigos.z_index = 4
	add_child(inimigos)
	objetos = Node2D.new()
	objetos.z_index = 2
	add_child(objetos)
	hud = Hud.new()
	hud.mapa = self
	add_child(hud)
	uira = Uira.new()
	uira.mundo = self
	uira.z_index = 6
	add_child(uira)
	hud.uira = uira
	uira.position = _nasce()
	uira.morreu.connect(_morreu)
	cam = Camera2D.new()
	cam.limit_left = int(2 * B)
	cam.limit_right = int((m.largura - 6) * B)
	cam.limit_top = 0
	cam.limit_bottom = int((m.altura - 2) * B)
	add_child(cam)
	cam.position = uira.position + Vector2(0, -100)
	cam.make_current()
	for o in m.objetos:
		_objeto(o)
	for s in m.santuarios:
		_objeto({"t": "santuario", "id": s[0], "x": s[1], "y": s[2], "nome": s[3]})
	taina = Taina.new()
	taina.uira = uira
	taina.z_index = 8
	taina.position = uira.position + Vector2(-40, -110)
	add_child(taina)
	_povoa()
	_essencia_perdida()
	for l in m.luzes:
		var lz := Util.luz(Color(0.35, 0.95, 0.6), 420, 0.8)
		lz.position = Vector2(l[0] * B, l[1] * B - 14)
		add_child(lz)
	_ambiente()
	Som.musica("mindu")
	hud.escurece(1.0, 0.0)
	hud.escurece(0.0, 0.9)
	hud.titulo_regiao(m.nome)
	if not Jogo.feito("taina_inicio"):
		await espera(2.2)
		if is_inside_tree():
			await dialogo("taina_inicio")
			Jogo.marca("taina_inicio")

func espera(s: float) -> void:
	await get_tree().create_timer(s).timeout

func _nasce() -> Vector2:
	for s in m.santuarios:
		if s[0] == Jogo.dados.santuario:
			return Vector2((s[1] + 2.2) * B, s[2] * B - 1)
	return Vector2(m.inicio[0] * B, m.inicio[1] * B - 1)

# ------------------------------------------------------------- construcao
func _fundos() -> void:
	for f in [["longe", 0.12, 0.06, -100, -30], ["meio", 0.38, 0.22, -90, 0]]:
		var p := Parallax2D.new()
		var t: Texture2D = load("res://assets/environments/fundo_%s.png" % f[0])
		p.scroll_scale = Vector2(f[1], f[2])
		p.repeat_size = Vector2(t.get_width(), 0)
		p.repeat_times = 3
		p.z_index = f[3]
		var s := Sprite2D.new()
		s.texture = t
		s.centered = false
		s.position = Vector2(0, f[4])
		p.add_child(s)
		add_child(p)
		if f[0] == "longe":       # nevoa lenta entre as camadas
			var n := Parallax2D.new()
			n.scroll_scale = Vector2(0.25, 0.1)
			n.autoscroll = Vector2(-9, 0)
			var tn: Texture2D = load("res://assets/environments/nevoa.png")
			n.repeat_size = Vector2(tn.get_width(), 0)
			n.repeat_times = 3
			n.z_index = -95
			var sn := Sprite2D.new()
			sn.texture = tn
			sn.centered = false
			sn.position = Vector2(0, 150)
			sn.modulate = Color(0.6, 0.85, 0.72, 0.5)
			n.add_child(sn)
			add_child(n)
	var a := Sprite2D.new()
	a.texture = load("res://assets/environments/fundo_arena.png")
	a.centered = false
	a.position = Vector2(m.arena[0] * B - 130, m.arena[2] * B - a.texture.get_height() + 40)
	a.z_index = -80
	add_child(a)

func _pedacos() -> void:
	var idx: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/environments/%s_pedacos.json" % id))
	for p in idx.pedacos:
		var s := Sprite2D.new()
		s.texture = load("res://assets/environments/" + p[0])
		s.centered = false
		s.position = Vector2(p[1], p[2])
		s.z_index = -10 if p[3] == "tras" else 1
		add_child(s)

func solido(x: int, y: int) -> bool:
	return x < 0 or y < 0 or x >= int(m.largura) or y >= int(m.altura) or grade[y][x]

func _colisao() -> void:
	var w := int(m.largura); var h := int(m.altura)
	for y in h:
		var l := []
		l.resize(w)
		l.fill(true)
		grade.append(l)
	for par in [["ar", false], ["solido", true]]:
		for r in m[par[0]]:
			for y in range(int(r[1]), mini(int(r[1] + r[3]), h)):
				for x in range(int(r[0]), mini(int(r[0] + r[2]), w)):
					grade[y][x] = par[1]
	var corpo := StaticBody2D.new()
	corpo.collision_layer = Combate.C_TERRENO
	add_child(corpo)
	var usado := {}
	for y in h:
		for x in w:
			if not grade[y][x] or usado.has(Vector2i(x, y)):
				continue
			var x2 := x
			while x2 < w and grade[y][x2] and not usado.has(Vector2i(x2, y)):
				x2 += 1
			var y2 := y + 1
			while y2 < h:
				var ok := true
				for k in range(x, x2):
					if not grade[y2][k] or usado.has(Vector2i(k, y2)):
						ok = false
						break
				if not ok:
					break
				y2 += 1
			for yy in range(y, y2):
				for k in range(x, x2):
					usado[Vector2i(k, yy)] = true
			_caixa(corpo, Rect2(x * B, y * B, (x2 - x) * B, (y2 - y) * B))
	for p in m.plataformas:
		var pl := StaticBody2D.new()
		pl.collision_layer = Combate.C_PLATAFORMA
		add_child(pl)
		_caixa(pl, Rect2(p[0] * B, p[1] * B, p[2] * B, 8), true)

func _caixa(corpo: Node, r: Rect2, so_cima := false) -> CollisionShape2D:
	var c := CollisionShape2D.new()
	var f := RectangleShape2D.new()
	f.size = r.size
	c.shape = f
	c.position = r.get_center()
	c.one_way_collision = so_cima
	corpo.add_child(c)
	return c

func _decor() -> void:
	for d in m.decor:
		var s := Sprite2D.new()
		s.texture = load("res://assets/environments/%s.png" % d[0])
		s.centered = false
		s.offset = Vector2(-s.texture.get_width() * 0.5, -s.texture.get_height() + 5)
		s.position = Vector2(d[1] * B, d[2] * B + (50 if d[0] == "predio" else 0))   # predio visto de quina: enterra a ponta
		s.z_index = -12 if d[4] == -2 else (-9 if d[4] < 0 else 9)
		if d[4] == -2:
			s.modulate = Color(0.66, 0.74, 0.72)
		add_child(s)
		if d[0] == "poste":
			var l := Util.luz(Color(1, 0.75, 0.4), 420, 0.9)
			l.position = s.position + Vector2(0, -s.texture.get_height() * 0.86)
			add_child(l)
		if d[0] in ["samambaia", "arvore", "arvore2"]:
			s.material = ShaderMaterial.new()
			s.material.shader = load("res://scripts/world/vento.gdshader")
			s.material.set_shader_parameter("forca", 2.4 if d[0] == "samambaia" else 1.4)
			s.material.set_shader_parameter("fase", d[1] * 0.7)

func _ambiente() -> void:
	var f := CPUParticles2D.new()         # vaga-lumes acompanhando a camera
	f.amount = 34
	f.lifetime = 5.0
	f.preprocess = 5.0
	f.local_coords = false
	f.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	f.emission_rect_extents = Vector2(560, 300)
	f.gravity = Vector2(0, -5)
	f.initial_velocity_min = 4
	f.initial_velocity_max = 16
	f.spread = 180
	f.scale_amount_min = 0.03
	f.scale_amount_max = 0.09
	f.texture = Util.brilho(128)
	f.material = Util.aditivo()
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0, 0.3, 0.7, 1])
	g.colors = PackedColorArray([Color(0.4, 1, 0.5, 0), Color(0.5, 1, 0.6, 0.9), Color(0.9, 1, 0.4, 0.7), Color(0.4, 1, 0.5, 0)])
	f.color_ramp = g
	f.z_index = 20
	cam.add_child(f)
	var c := CPUParticles2D.new()         # folhas caindo
	c.amount = 16
	c.lifetime = 7.0
	c.preprocess = 7.0
	c.local_coords = false
	c.position = Vector2(80, -330)
	c.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	c.emission_rect_extents = Vector2(640, 10)
	c.direction = Vector2(-1, 1)
	c.gravity = Vector2(-4, 8)
	c.initial_velocity_min = 25
	c.initial_velocity_max = 60
	c.angular_velocity_min = -120
	c.angular_velocity_max = 120
	c.scale_amount_min = 1.5
	c.scale_amount_max = 3.5
	c.color = Color(0.32, 0.42, 0.2, 0.9)
	c.z_index = 15
	c.name = "Folhas"
	cam.add_child(c)

func _objeto(o: Dictionary) -> Objeto:
	var n := Objeto.new()
	n.o = o
	n.mapa = self
	n.position = Vector2(o.x * B, o.y * B)
	objetos.add_child(n)
	return n

func _povoa() -> void:
	for n in inimigos.get_children():
		n.queue_free()
	for e in m.inimigos:
		var i := Inimigo.new()
		i.especie = e[0]
		i.alvo = uira
		i.mundo = self
		i.position = Vector2(e[1] * B, e[2] * B - 2)
		inimigos.add_child(i)
	if chefe:
		chefe.limpa_clones()
		chefe.queue_free()
		chefe = null
	chefe = Curupira.new()
	chefe.alvo = uira
	chefe.mundo = self
	chefe.esq = m.arena[0] * B
	chefe.dir = m.arena[1] * B
	chefe.chao_y = m.arena[2] * B
	chefe.position = Vector2((m.arena[1] - 9) * B, m.arena[2] * B - 2)
	chefe.z_index = 5
	add_child(chefe)
	if Jogo.feito("curupira"):
		chefe.area.collision_layer = 0
		chefe.muda("livre")
	else:
		chefe.purificado.connect(_purifica)
		chefe.fase2.connect(_fase2)

# ------------------------------------------------------------- laco
func _process(d: float) -> void:
	if get_tree().paused:
		return
	Jogo.dados.tempo += d
	if _parado > 0.0:
		_parado -= d / Engine.time_scale
		if _parado <= 0.0:
			Engine.time_scale = 1.0
	var fundo: bool = uira.position.y > m.caverna_y * B + 40
	var alvo := uira.position + Vector2(uira.lado * 56 + uira.velocity.x * 0.16, -80.0 if fundo else -118.0)
	if na_arena:
		alvo.x = clampf(alvo.x, m.arena[0] * B + 480 - 30, m.arena[1] * B - 480 + 30)
	cam.position.x = lerpf(cam.position.x, alvo.x, 1.0 - exp(-5.0 * d))
	cam.position.y = lerpf(cam.position.y, alvo.y, 1.0 - exp(-(7.0 if uira.is_on_floor() or uira.velocity.y > 300 else 2.5) * d))
	tremor = move_toward(tremor, 0.0, 26.0 * d)
	cam.offset = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * tremor * Jogo.cfg.tremor
	var tom := Color(0.52, 0.58, 0.64) if fundo else Color(0.80, 0.86, 0.86)
	if na_arena and not Jogo.feito("curupira"):
		tom = Color(0.82, 0.68, 0.64) if chefe and chefe.fase == 2 else Color(0.78, 0.80, 0.76)
	elif Jogo.feito("curupira") and not fundo:
		tom = Color(1.0, 1.0, 0.95)        # a mata recupera as cores
	escuro.color = escuro.color.lerp(tom, 1.0 - exp(-2.5 * d))
	cam.get_node("Folhas").emitting = not fundo
	Som.ambiente("caverna" if fundo else "mata")
	if not Jogo.feito("curupira") and not na_arena and not ocupado and uira.position.x > (m.arena[0] + 4.5) * B and uira.estado != "morto":
		_entra_arena()

func _unhandled_input(e: InputEvent) -> void:
	if e.is_action_pressed("pausar") and not ocupado and uira.estado != "morto":
		get_viewport().set_input_as_handled()
		hud.pausa()

func para(s: float) -> void:
	Engine.time_scale = 0.04
	_parado = maxf(_parado, s)

func treme(n: float) -> void:
	tremor = maxf(tremor, n)

func trava(v: bool) -> void:
	ocupado = v
	uira.travado = v

func dialogo(cena: String) -> void:
	trava(true)
	await hud.fala(textos.cenas[cena], textos.nomes)
	trava(false)

# ------------------------------------------------------------- santuario
func descansa(id_s: String, onde: Vector2) -> void:
	trava(true)
	uira.velocity = Vector2.ZERO
	uira.lado = 1.0 if onde.x > uira.position.x else -1.0
	uira.muda("descansa")
	Som.toca("santuario")
	Efeito.solta(self, onde + Vector2(0, -60), "anel", {"tam": 190.0, "dur": 0.9})
	Jogo.dados.santuario = id_s
	if not id_s in Jogo.dados.santuarios:
		Jogo.dados.santuarios.append(id_s)
	restaura()
	_povoa()
	Jogo.salva()
	await espera(0.9)
	var r: String = await hud.menu_santuario(m.santuarios, id_s)
	if r != "":
		await hud.escurece(1.0, 0.35)
		Jogo.dados.santuario = r
		uira.position = _nasce()
		cam.position = uira.position + Vector2(0, -100)
		_povoa()
		await hud.escurece(0.0, 0.4)
	Jogo.salva()
	uira.vida = Jogo.vida_max()
	uira.muda("livre")
	trava(false)

func restaura() -> void:
	Jogo.dados.frascos = 3 + (1 if Jogo.feito("frasco_extra") else 0)
	uira.enche()

# ------------------------------------------------------------- morte
func _morreu() -> void:
	ocupado = true
	Jogo.dados.mortes += 1
	Som.toca("morte")
	Som.musica("")
	var onde := uira.position
	if uira.position.y > (m.altura - 3) * B:
		onde = uira.seguro
	if Jogo.dados.essencia > 0:
		if na_arena:
			onde.x = clampf(onde.x, (m.arena[0] + 1) * B, (m.arena[1] - 1) * B)
		Jogo.dados.perdida = {"n": Jogo.dados.essencia, "x": onde.x, "y": onde.y}
		Jogo.dados.essencia = 0
	else:
		Jogo.dados.perdida = {}
	if chefe and chefe.estado not in ["livre", "purifica"]:
		chefe.fila.clear()
	await espera(1.1)
	await hud.morte()
	Jogo.salva()
	sair.emit("mapa")

func _essencia_perdida() -> void:
	if Jogo.dados.perdida.has("n"):
		var p: Dictionary = Jogo.dados.perdida
		_objeto({"t": "perdida", "x": p.x / B, "y": p.y / B, "n": int(p.n)})

# ------------------------------------------------------------- chefao
func _portao(x: float) -> void:
	var c := StaticBody2D.new()
	c.collision_layer = Combate.C_TERRENO
	add_child(c)
	_caixa(c, Rect2(x - 16, (m.arena[2] - 14) * B, 32, 14 * B))
	var s := Sprite2D.new()
	s.texture = load("res://assets/environments/raizes.png")
	s.centered = false
	s.offset = Vector2(-s.texture.get_width() * 0.5, -s.texture.get_height() + 6)
	s.position = Vector2(x, m.arena[2] * B)
	s.z_index = 3
	s.scale.y = 0.0
	add_child(s)
	s.create_tween().tween_property(s, "scale:y", 1.25, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	portoes = portoes + [c, s]

func _entra_arena() -> void:
	na_arena = true
	trava(true)
	Som.musica("")
	Som.toca("raiz")
	treme(8.0)
	_portao(m.arena[0] * B)
	_portao(m.arena[1] * B)
	await espera(0.7)
	Som.toca("assobio")
	hud.faixas(true)
	await dialogo("curupira_volta" if Jogo.feito("curupira_visto") else "curupira_antes")
	Jogo.marca("curupira_visto")
	trava(true)
	chefe.muda("transforma")
	Som.toca("rugido")
	treme(8.0)
	hud.titulo_chefe("CURUPIRA", "O Guardião Corrompido")
	await espera(1.1)
	hud.faixas(false)
	hud.mostra_chefe("Curupira, o Guardião Corrompido")
	Som.musica("curupira")
	trava(false)
	chefe.comeca()

func _fase2() -> void:
	trava(true)
	uira.invul = 3.0
	Efeito.solta(self, chefe.centro(), "anel", {"tam": 260.0, "cor": Color(1, 0.45, 0.15), "dur": 0.8})
	Som.toca("rugido", 0.0, 1.15)
	treme(10.0)
	await dialogo("curupira_fase2")
	uira.invul = 0.8
	Som.musica("curupira2")
	chefe.muda("pensa")

func _purifica() -> void:
	trava(true)
	uira.invul = 99.0
	Som.musica("")
	Som.toca("rugido", -2.0, 0.8)
	_parado = 0.0
	Engine.time_scale = 1.0
	hud.esconde_chefe()
	hud.faixas(true)
	var meio: float = (m.arena[0] + m.arena[1]) * 0.5 * B      # abre espaco entre os dois para a cena
	if absf(chefe.position.x - uira.position.x) < 120.0:
		chefe.create_tween().tween_property(chefe, "position:x", uira.position.x + (130.0 if uira.position.x < meio else -130.0), 0.45)
	for i in 5:
		treme(6.0)
		Efeito.solta(self, chefe.centro(), "essencia", {"tam": 120.0, "cor": Color(1, 0.3, 0.2), "dur": 0.8})
		await espera(0.25)
	Som.toca("purifica")
	Efeito.solta(self, chefe.position, "feixe", {"tam": 700.0, "cor": Color(0.5, 1, 0.65), "dur": 1.6})
	Efeito.solta(self, chefe.centro(), "anel", {"tam": 420.0, "dur": 1.4})
	hud.clarao(Color(0.8, 1, 0.85))
	Jogo.marca("curupira")
	Jogo.dados.bestiario["curupira"] = 1
	await espera(1.8)
	Som.musica("calma")
	uira.lado = 1.0 if chefe.position.x > uira.position.x else -1.0
	uira.muda("livre")
	chefe.muda("livre")
	chefe.lado = -uira.lado
	await dialogo("curupira_depois")
	trava(true)
	uira.invul = 99.0
	uira.muda("absorve")
	Som.toca("poder")
	for i in 3:
		Efeito.solta(self, uira.centro(), "anel", {"tam": 130.0, "dur": 0.6})
		await espera(0.4)
	if not Jogo.tem_poder("passo"):
		Jogo.dados.poderes.append("passo")
	Jogo.ganha_essencia(350)
	uira.muda("livre")
	await hud.conquista("poder_passo", "PASSO FANTASMA", "U  (ou RB no controle): avance como espírito.\nAtravessa barreiras espirituais e golpes inimigos.")
	hud.faixas(false)
	for p in portoes:
		if p is Sprite2D:
			p.create_tween().tween_property(p, "scale:y", 0.0, 0.5)
		else:
			p.queue_free()
	portoes = []
	uira.invul = 0.5
	restaura()
	na_arena = false
	Jogo.salva()
	trava(false)
	Som.musica("mindu")

func fim_da_fase() -> void:
	trava(true)
	await dialogo("fim")
	trava(true)
	Jogo.marca("fim_mindu")
	Jogo.salva()
	await hud.escurece(1.0, 1.2)
	sair.emit("fim")

func _exit_tree() -> void:
	Engine.time_scale = 1.0
