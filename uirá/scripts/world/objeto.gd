class_name Objeto
extends Node2D
## Objetos interativos do mapa: santuario, bau, memoria, alavanca, porta, barreira, ilusao, portal, NPC, dica, espinhos, essencia perdida.
const B := 32.0
var o: Dictionary
var mapa: Mapa
var t := randf() * 6.0
var perto := false
var usado := false
var spr: Node2D
var corpo: StaticBody2D

func _ready() -> void:
	call("_faz_" + o.t)

func imagem(n: String, aditiva := false) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = load("res://assets/environments/%s.png" % n)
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
	usado = Jogo.feito("ilusao_vista")
	if not Jogo.tem_peca("elmo"):
		parede(Combate.C_TERRENO, o.w, o.h)
	z_index = 7 if Jogo.tem_peca("elmo") else 1     # fechada: Uira fica na frente, como nas outras paredes
	spr = Node2D.new()
	add_child(spr)
	var s := Sprite2D.new()
	s.texture = load("res://assets/environments/ilusao.png")
	s.centered = false
	s.position = Vector2(-16, -(o.h + 1) * B)   # a arte sobra 16 px de cada lado e entra 1 bloco no teto
	spr.add_child(s)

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
		"portal": return Vector2(50, 160)
		"araci": return Vector2(60, 120)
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
		"espinhos":
			if v.x > -6 and v.x < o.w * B + 6 and v.y > -26 and v.y < 40 and u.estado != "morto":
				if u.recebe_golpe(18.0, self, {"indefensavel": true}) == "dano":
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
		"ilusao":
			if Jogo.tem_peca("elmo"):
				if corpo:
					corpo.queue_free()
					corpo = null
				var dentro: bool = v.x > -70 and v.x < o.w * B + 70 and v.y < 20 and v.y > -o.h * B
				spr.modulate.a = move_toward(spr.modulate.a, 0.12 if dentro else 0.72 + 0.2 * sin(t * 3), d * 3)
				if dentro and not usado:
					usado = true
					Jogo.marca("ilusao_vista")
					Som.toca("segredo")
					mapa.hud.mensagem("O Elmo dos Ancestrais revela o que estava oculto")
		"bau", "memoria", "alavanca":
			perto = perto and not usado
		"portal":
			perto = perto and Jogo.feito("curupira")
	if perto:
		mapa.hud.convite({"santuario": "Descansar", "bau": "Abrir", "memoria": "Tocar a memória", "alavanca": "Acionar", "portal": "Seguir para a Reserva Adolpho Ducke", "araci": "Conversar"}.get(o.t, ""))
	if o.t in ["barreira", "memoria", "perdida", "ilusao"]:
		queue_redraw()

func _unhandled_input(e: InputEvent) -> void:
	if not perto or not e.is_action_pressed("interagir") or mapa.ocupado:
		return
	get_viewport().set_input_as_handled()
	match o.t:
		"santuario": mapa.descansa(o.id, global_position)
		"portal": mapa.fim_da_fase()
		"araci":
			spr.play("fala")
			spr.scale.x = -1.0 if mapa.uira.global_position.x > global_position.x else 1.0
			await mapa.dialogo("araci3" if Jogo.feito("curupira") else ("araci2" if Jogo.feito("araci") else "araci"))
			Jogo.marca("araci")
			spr.play("parado")
		"alavanca":
			usado = true
			Jogo.marca(o.id)
			spr.scale.x = -1
			Som.toca("alavanca")
			mapa.treme(5.0)
			mapa.hud.mensagem("Um atalho se abriu")
			for n in mapa.objetos.get_children():
				if n.o.t == "porta" and n.o.id == o.id and n.corpo:
					n.corpo.queue_free()
					n.corpo = null
					n.spr.create_tween().tween_property(n.spr, "scale:y", 0.0, 0.8)
			Jogo.salva()
		"memoria":
			usado = true
			visible = false
			Jogo.marca(o.id)
			Jogo.dados.memorias.append(o.id)
			Som.toca("segredo")
			mapa.trava(true)
			await mapa.hud.conquista("", mapa.textos.memorias[o.id][0], mapa.textos.memorias[o.id][1])
			mapa.trava(false)
		"bau": _abre()

func _abre() -> void:
	usado = true
	Jogo.marca(o.id)
	spr.texture = load("res://assets/environments/bau2.png")
	spr.offset = Vector2(-spr.texture.get_width() * 0.5, -spr.texture.get_height() + 5)
	Som.toca("bau")
	Efeito.solta(mapa, global_position + Vector2(0, -30), "essencia", {"tam": 80.0, "dur": 0.9})
	if o.da.has("essencia"):
		Jogo.ganha_essencia(int(o.da.essencia))
		mapa.hud.mensagem("+%d de Essência Ancestral" % int(o.da.essencia))
	elif o.da.has("frasco"):
		Jogo.marca("frasco_extra")
		Jogo.dados.frascos += 1
		mapa.trava(true)
		await mapa.hud.conquista("frasco", "FRASCO DE ESSÊNCIA VITAL", "Agora você carrega um frasco de cura a mais.")
		mapa.trava(false)
	elif o.da.has("peca"):
		Jogo.dados.armadura.append(o.da.peca)
		mapa.trava(true)
		mapa.uira.muda("absorve")
		Som.toca("poder")
		await mapa.hud.conquista("elmo", "ELMO DOS ANCESTRAIS", "Peça 1 de 10 da Armadura dos Dez Guardiões.\nRevela passagens ocultas. Algo no subterrâneo do parque não era parede.")
		mapa.uira.muda("livre")
		mapa.trava(false)
	Jogo.salva()

func _draw() -> void:
	match o.t:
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
