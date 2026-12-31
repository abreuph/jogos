extends Node
## Testes jogaveis: godot --path . res://tests/teste.tscn -- <caso>
## Um robo aperta as mesmas acoes do jogador. Nao salva nada no arquivo do jogador (Jogo.teste).
var mapa: Mapa
var u: Uira
var falhas := 0
var pasta := ""

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	var a := OS.get_cmdline_user_args()
	Jogo.teste = true
	seed(int(OS.get_environment("SEM")) if OS.has_environment("SEM") else 11)
	for x in a:
		if x.begins_with("fotos="):
			pasta = x.substr(6)
	await call("caso_" + a[0])
	print("RESULTADO %s: %s" % [a[0], "OK" if falhas == 0 else "%d FALHA(S)" % falhas])
	get_tree().quit(falhas)

func ok(c: bool, n: String) -> void:
	print(("  ok     " if c else "  FALHOU ") + n)
	if not c:
		falhas += 1

func abre(op := {}) -> void:
	Jogo.novo()
	Jogo.marca("taina_inicio")
	for k in op:
		Jogo.dados[k] = op[k]
	mapa = Mapa.new()
	add_child(mapa)
	u = mapa.uira
	u.vida_mudou.connect(func(): print("  info vida %.0f em x=%.1f y=%.1f %s t=%.1f perto %s" % [u.vida, u.position.x / 32, u.position.y / 32, u.estado, mapa.relogio, mapa.inimigos.get_children().filter(func(i): return i is Inimigo and i.position.distance_to(u.position) < 260).map(func(i): return "%s:%s@%.0f" % [i.especie, i.estado, i.position.distance_to(u.position)])]) if OS.has_environment("VIDA") else null)
	await quadros(5)

func quadros(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func ap(a: String, v := true) -> void:
	var e := InputEventAction.new()
	e.action = a
	e.pressed = v
	Input.parse_input_event(e)

func toque(a: String, n := 3) -> void:
	ap(a)
	await quadros(n)
	ap(a, false)
	await quadros(1)

func foto(n: String) -> void:
	if pasta == "":
		return
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(pasta + "/" + n + ".png")

func limpa() -> void:
	for i in mapa.inimigos.get_children():
		i.queue_free()

func poe(x: float, y: float) -> void:
	u.position = Vector2(x * 32, y * 32 - 1)
	u.velocity = Vector2.ZERO
	mapa.cam.position = u.position + Vector2(0, -110)
	u.reset_physics_interpolation()
	mapa.cam.reset_physics_interpolation()

func enter(vezes: int) -> void:
	for i in vezes:
		await toque("confirmar", 2)
		await quadros(10)

# ------------------------------------------------ fotos
func caso_fotos() -> void:
	await abre({"poderes": ["passo"], "armadura": ["elmo"]})
	for p in [["01_inicio", 8, 26], ["02_santuario", 81, 26], ["03_trilha", 99, 26], ["04_copas", 130, 17], ["05_caverna", 124, 39], ["06_coreto", 163, 26], ["07_altar2", 246, 23], ["08_portal", 314, 23], ["09_oculto", 156, 39], ["10_desce", 92, 39]]:
		poe(p[1], p[2])
		u.vida = 100
		await quadros(50)
		await foto(p[0])

# ------------------------------------------------ robo
var _dir := 0.0
var corre := true
func vai_dir(s: float) -> void:
	if s == _dir:
		return
	ap("esquerda", s < 0)
	ap("direita", s > 0)
	if s != 0.0 and corre:      # dois toques, como o jogador faz: o robo corre pelo mapa
		ap("esquerda" if s < 0 else "direita", false)
		ap("esquerda" if s < 0 else "direita")
	_dir = s

func ameaca() -> Node2D:
	var m: Node2D = null
	for i in mapa.inimigos.get_children():
		if i is Inimigo and i.estado != "morto" and not _nos_espinhos(i.position) and i.global_position.distance_to(u.global_position) < 190 and absf(i.global_position.y - u.global_position.y) < (210 if i.c.get("voa", false) and i.especie != "vespa" else 130):
			if m == null or i.global_position.distance_to(u.global_position) < m.global_position.distance_to(u.global_position):
				m = i
	return m

## Um quadro de luta simples: esquiva quando o golpe vem, bate quando esta perto. Devolve true se havia ameaca.
func luta(alcance := 115.0) -> bool:
	var i := ameaca()
	if i == null:
		if u.vida < 60 and Jogo.dados.frascos > 0 and u.estado == "livre" and u.no_chao:
			vai_dir(0)
			await toque("curar", 2)
			await quadros(65)
			return true
		return false
	var dx := i.global_position.x - u.global_position.x
	if i.estado == "prepara" and i.te > i.golpe.prep - 0.1 and absf(dx) < 190 and u.folego > 20:
		vai_dir(signf(dx))
		await toque("esquivar", 2)
	elif u.vida < 45 and Jogo.dados.frascos > 0 and i.estado in ["recupera", "tonto", "dor"]:
		vai_dir(0)
		await toque("curar", 2)
	elif i.c.get("voa", false) and u.global_position.y - i.global_position.y > 70 and u.no_chao and absf(dx) < 130 and u.folego > 25:      # voa alto: pula e corta no ar
		vai_dir(signf(dx))
		ap("pular")
		await quadros(21 if u.global_position.y - i.global_position.y > 180 else 15)      # alvo alto: so alcanca no topo do pulo
		await toque("leve", 2)
		await quadros(16)
		ap("pular", false)
		vai_dir(0)
	elif not i.c.get("voa", false) and i.global_position.y - u.global_position.y > 70 and u.no_chao:      # bicho no degrau de baixo: a lanca nao chega, desce ate ele
		vai_dir(u.lado if absf(dx) < 12 else signf(dx))
		await quadros(2)
	elif absf(dx) > alcance:
		vai_dir(signf(dx) if u.no_chao else 0.0)
		await quadros(2)
		if u.no_chao and u.is_on_wall():      # degrau entre os dois
			ap("pular")
			await quadros(26)
			ap("pular", false)
	elif u.folego > 25 and u.estado in ["livre", "golpe"] and i.estado != "prepara":
		if u.lado != signf(dx) and u.estado == "livre":
			vai_dir(signf(dx))
			await quadros(2)
		vai_dir(0)
		await toque("leve", 2)
		await quadros(5)
	else:
		vai_dir(0)
		await quadros(2)
	return true

## No ar, sem chao logo abaixo: termina o pulo antes de pensar em lutar.
func _sobre_buraco() -> bool:
	if u.no_chao:
		return false
	var x := int(u.position.x / 32)
	var y := int(u.position.y / 32)
	for yy in range(y, y + 7):
		if mapa.solido(x, yy):
			return false
	return true

## Em cima de espinhos ninguem para para lutar: sai de la e nao volta atras de inimigo.
func _nos_espinhos(p: Vector2) -> bool:
	for o in mapa.m.objetos:
		if o.t == "espinhos" and p.x > (o.x - 0.6) * 32 and p.x < (o.x + o.w + 0.6) * 32 and p.y > (o.y - 4) * 32 and p.y < (o.y + 1) * 32:
			return true
	return false

## Anda ate x pulando paredes e buracos. Devolve true se chegou.
func anda_ate(x: float, briga := true, limite := 2400, pula_buraco := true) -> bool:
	var alvo := x * 32
	for q in limite:
		if u.estado == "morto":
			print("  info morreu em x=%.1f y=%.1f" % [u.position.x / 32, u.position.y / 32])
			vai_dir(0)
			return false
		if u.estado == "nada":      # caiu na agua: sobe e sai pulando, como uma pessoa faria
			vai_dir(signf(alvo - u.position.x))
			ap("cima")
			await quadros(20)
			ap("cima", false)
			await toque("pular", 20)
			continue
		if absf(alvo - u.position.x) < 10 and u.no_chao:
			vai_dir(0)
			await quadros(12)
			return true
		if briga and not _sobre_buraco() and not _nos_espinhos(u.position) and await luta():
			continue
		var s := signf(alvo - u.position.x)
		vai_dir(s)
		if u.no_chao and u.estado == "livre":
			var tx := int((u.position.x + s * 30) / 32)
			var ty := int((u.position.y - 8) / 32)
			var chao := false
			for yy in range(ty + 1, ty + 4):
				chao = chao or mapa.solido(tx, yy)
			for p in mapa.m.plataformas:
				if tx >= p[0] and tx < p[0] + p[2] and p[1] > ty and p[1] < ty + 4:
					chao = true
			if pula_buraco and not _nos_espinhos(u.position) and (_nos_espinhos(Vector2(tx * 32 + 16, u.position.y + 70)) or _nos_espinhos(Vector2(tx * 32 + 16, u.position.y + 100))):      # espinhos la embaixo: pula por cima
				chao = false
			if mapa.solido(tx, ty) or mapa.solido(tx, ty - 1) or (not chao and pula_buraco):
				ap("pular")
				await quadros(26)
				ap("pular", false)
		await quadros(1)
	vai_dir(0)
	print("  info parou em x=%.1f y=%.1f estado=%s" % [u.position.x / 32, u.position.y / 32, u.estado])
	var am = ameaca()
	if am != null:
		print("  info ameaca: %s %s em x=%.1f y=%.1f vida %.0f" % [am.especie, am.estado, am.position.x / 32, am.position.y / 32, am.vida])
	return false

func fecha_dialogos(limite := 900) -> void:
	for i in limite:
		if not mapa.ocupado:
			return
		await toque("confirmar", 2)
		await quadros(6)

# ------------------------------------------------ casos
func caso_movimento() -> void:
	await abre()
	limpa()
	await quadros(20)
	var x0 := u.position.x
	vai_dir(1)
	await quadros(60)
	vai_dir(0)
	ok(u.position.x - x0 > 180, "anda para a direita (%.0f px em 1 s)" % (u.position.x - x0))
	await quadros(20)
	var y0 := u.position.y
	var topo := y0
	ap("pular")
	for i in 50:
		await quadros(1)
		topo = minf(topo, u.position.y)
	ap("pular", false)
	await quadros(30)
	ok(y0 - topo > 110, "pulo alto sobe %.0f px" % (y0 - topo))
	var t2 := y0
	ap("pular")
	await quadros(4)
	ap("pular", false)
	for i in 40:
		await quadros(1)
		t2 = minf(t2, u.position.y)
	ok(y0 - t2 < (y0 - topo) * 0.7, "toque curto pula menos (%.0f px)" % (y0 - t2))
	await quadros(30)
	poe(74, 26)
	await quadros(10)
	var f := u.folego
	x0 = u.position.x
	vai_dir(1)
	await quadros(2)
	x0 = u.position.x
	await toque("esquivar")
	vai_dir(0)
	ok(u.estado == "esquiva" and u.invul > 0, "esquiva com invulnerabilidade")
	ok(u.folego < f, "esquiva gasta folego")
	await quadros(40)
	ok(absf(u.position.x - x0) > 90, "esquiva desloca %.0f px" % absf(u.position.x - x0))
	await quadros(90)
	ok(u.folego >= Jogo.folego_max() - 1, "folego volta")
	poe(130, 17)
	await quadros(30)
	y0 = u.position.y
	ap("baixo")
	await toque("pular")
	await quadros(30)
	ap("baixo", false)
	ok(u.position.y > y0 + 60, "baixo + pulo desce da tabua")
	poe(6, 22)
	ap("baixo")
	await toque("leve")
	ok(u.golpe == "desce", "golpe descendente no ar")
	ap("baixo", false)
	await quadros(60)
	ok(u.estado == "livre", "golpe descendente termina no chao")
	for n in ["leve1", "leve2", "leve3"]:
		await toque("leve", 2)
		await quadros(3)
		var g := u.golpe
		await quadros(17)
		ok(g == n, "combo " + n + " (" + g + ")")
	await quadros(60)
	ap("pesado")
	await quadros(55)
	ap("pesado", false)
	await quadros(3)
	ok(u.golpe == "pesado" and u.carga > 0.7, "ataque pesado carregado")

## Andar, correr com dois toques (do jeito que uma pessoa aperta), virar correndo, e as esquivas novas.
func caso_corrida() -> void:
	await abre()
	limpa()
	corre = false
	poe(34, 26)
	await quadros(20)
	ap("direita")
	await quadros(50)
	ok(absf(u.velocity.x - Uira.ANDA) < 5 and u.spr.animation == "anda", "segurar a direcao anda (%.0f px/s, %s)" % [u.velocity.x, u.spr.animation])
	ap("direita", false)
	await quadros(40)
	for intervalo in [[4, 5], [7, 9], [10, 11]]:      # toque rapido, medio e lento
		poe(34, 26)
		await quadros(20)
		ap("direita")
		await quadros(intervalo[0])
		ap("direita", false)
		await quadros(intervalo[1])
		ap("direita")
		await quadros(40)
		ok(u.correndo and u.velocity.x > Uira.CORRE - 5 and u.spr.animation == "corre", "dois toques (%d + %d quadros) correm: %.0f px/s, %s" % [intervalo[0], intervalo[1], u.velocity.x, u.spr.animation])
		ap("direita", false)
		await quadros(40)
	ok(not u.correndo, "soltar para de correr")
	ap("direita")
	await quadros(4)
	ap("direita", false)
	await quadros(4)
	ap("esquerda")
	await quadros(30)
	ok(not u.correndo, "um toque para cada lado nao corre")
	ap("esquerda", false)
	await quadros(40)
	poe(34, 26)
	corre = true
	vai_dir(1)
	await quadros(30)
	ap("direita", false)
	await quadros(3)
	ap("esquerda")
	await quadros(30)
	ok(u.correndo and u.velocity.x < -Uira.CORRE + 5, "virar de lado correndo continua correndo")
	ap("pular")
	await quadros(8)
	ok(absf(u.velocity.x) > Uira.CORRE - 5, "o pulo leva a velocidade da corrida")
	ap("pular", false)
	ap("esquerda", false)
	_dir = 0.0
	await quadros(60)
	poe(40, 26)
	await quadros(20)
	u.lado = 1
	var x0 := u.position.x
	await toque("esquivar")
	ok(u.recuando and u.spr.animation == "recuo", "esquiva sem direcao recua")
	await quadros(30)
	ok(u.position.x < x0 - 50 and u.lado == 1.0, "recuo de %.0f px sem dar as costas" % (x0 - u.position.x))
	ap("direita")
	ap("esquivar")
	await quadros(50)
	ok(u.correndo and u.velocity.x > Uira.CORRE - 5, "esquiva segurada vira corrida")
	ap("esquivar", false)
	ap("direita", false)
	await quadros(60)
	ap("pular")
	await quadros(14)
	ap("direita")
	await toque("esquivar", 2)
	ok(u.estado == "esquiva" and not u.no_chao, "esquiva no ar")
	await quadros(26)
	var antes := u.te
	await toque("esquivar", 2)
	ok(u.estado != "esquiva", "so uma por pulo")
	ap("pular", false)
	ap("direita", false)
	await quadros(60)
	u.enche()      # por um triz
	u.energia = 0
	u.folego = 60
	ap("direita")
	await toque("esquivar", 2)
	ap("direita", false)
	var r := u.recebe_golpe(20, _golpeador(), {})
	ok(r == "nada" and u.contra_t > 0.5 and Engine.time_scale < 1.0, "esquiva no ultimo instante abre o contra-ataque e desacelera o tempo")
	await quadros(60)
	ok(Engine.time_scale == 1.0, "o tempo volta ao normal")
	u.enche()
	u.afobo = 0
	u.contra_t = 0
	await toque("leve", 2)      # guarda logo depois do golpe
	await quadros(17)
	ap("defender")
	await quadros(3)
	ok(u.estado == "defesa", "a guarda sobe na volta do golpe (%s)" % u.estado)
	r = u.recebe_golpe(20, _golpeador(), {})
	ap("defender", false)
	ok(r == "aparo", "e ainda apara (%s)" % r)
	await quadros(30)
	poe(32, 26)
	await quadros(20)
	ap("defender")      # bola aparada volta para quem lancou
	await quadros(2)
	var alvo := _cria("cacador", u.position.x / 32 + 7, 26)
	alvo.set_physics_process(false)
	u.enche(); u.afobo = 0; u.invul = 0; u.lado = 1
	ap("defender", false)
	await quadros(40)
	var p := Projetil.new()
	p.setup("bola", u.position + Vector2(150, -50), Vector2(-300, 0), 12.0, false, {"dono": alvo})
	mapa.add_child(p)
	for i in 90:
		await quadros(1)
		if is_instance_valid(p) and p.position.x - u.position.x < 60 and u.estado == "livre":
			ap("defender")
	ap("defender", false)
	await quadros(60)
	ok(alvo.vida < alvo.c.vida and u.vida == Jogo.vida_max(), "bola aparada volta e fere quem lancou (vida %.0f de %.0f)" % [alvo.vida, alvo.c.vida])

## Cada magia do Curupira: avisa antes, pode ser evitada e nao deixa nada para tras.
func caso_magias() -> void:
	for m in ["assobio", "brasas", "pegadas"]:
		for modo in ["parado", "evita"]:
			await abre({"feitos": {"taina_inicio": true, "curupira_visto": true}})
			limpa()
			var c := mapa.chefe
			mapa.na_arena = true
			mapa.hud.visible = false
			poe(272, 23)
			c.position.x = 283 * 32
			c.reset_physics_interpolation()
			c.fila = ["cansa"]
			c.muda(m)
			var aviso := -1
			var ferido := -1
			for i in 460:
				await quadros(1)
				if aviso < 0 and (mapa.get_children().any(func(n): return n is Projetil) or c.passo > 0):
					aviso = i
				if u.vida < Jogo.vida_max() and ferido < 0:
					ferido = i
					print("  info %s %s ferido no quadro %d em x=%.1f estado %s te %.2f invul %.2f, chefe %s%d em %.1f; " % [m, modo, i, u.position.x / 32, u.estado, u.te, u.invul, c.estado, c.passo, c.position.x / 32], mapa.get_children().filter(func(n): return n is Projetil).map(func(n): return [n.tipo, snappedf(n.position.x / 32, .1), snappedf(n.t, .01), n.vel.x]))
				if modo == "parado" and i % 40 == 20:
					await foto("%s_%03d" % [m, i])
				if modo == "evita" and u.estado == "livre":
					var perigo: bool = c.passo == 2 and c.te > 0.5 and m == "pegadas"
					for n in mapa.get_children():
						if n is Projetil and n.tipo == "bicho" and n.t > n.espera and (u.position.x - n.position.x) * n.vel.x > 0 and absf(n.position.x - u.position.x) < 95 or n is Projetil and n.tipo == "bola" and n.position.distance_to(u.centro()) < 60:
							perigo = true
					var rumo := 1.0
					for n in mapa.get_children():
						if n is Projetil and n.tipo == "bicho" and n.t > n.espera and absf(n.position.x - u.position.x) < 95:
							rumo = -signf(n.vel.x)
					var foge := 0.0      # sai de onde a brasa vai cair
					for n in mapa.get_children():
						if n is Projetil and n.tipo == "bola" and absf(n.marca.x - u.position.x) < 52:
							foge = signf(u.position.x - c.position.x)
					vai_dir(foge)
					if perigo:
						vai_dir(rumo)
						await toque("esquivar", 2)
						vai_dir(0)
				if c.estado == "pensa":      # so a magia esta em teste
					c.te = 0.0
				if c.estado in ["pensa", "cansa"] and i > 60:
					c.vida = c.vida
					if not mapa.get_children().any(func(n): return n is Projetil):
						break
			if modo == "parado":
				ok(aviso >= 0 and (ferido < 0 or ferido - aviso > 24), "%s avisa %d quadros antes de ferir" % [m, ferido - aviso])
			else:
				ok(u.vida == Jogo.vida_max(), "%s da para evitar esquivando (vida %.0f)" % [m, u.vida])
			ok(not mapa.get_children().any(func(n): return n is Projetil), "%s termina limpa" % m)
			await _fecha_mapa()

## Compila todos os scripts do jogo: erro de escrita aparece aqui em segundos.
func caso_nada() -> void:
	for pasta in DirAccess.get_directories_at("res://scripts"):
		for f in DirAccess.get_files_at("res://scripts/" + pasta):
			if f.ends_with(".gd"):
				var sc: GDScript = load("res://scripts/%s/%s" % [pasta, f])
				if sc == null or not sc.can_instantiate():
					ok(false, "compila " + f)

func caso_combate() -> void:
	await abre()
	for esp in Inimigo.ESPECIES:
		if esp == "enguia" or arg(1) != "" and arg(1) != esp:      # enguia so vive na agua: caso peixes
			continue
		limpa()
		await quadros(3)
		var i := Inimigo.new()
		i.especie = esp
		i.alvo = u
		i.mundo = mapa
		i.position = Vector2(98 * 32, (22 if esp == "vespa" else 26) * 32 - 2)
		mapa.inimigos.add_child(i)
		poe(94, 26)
		poe(95, 26)
		u.enche()
		Jogo.dados.frascos = 3
		var e0: int = Jogo.dados.essencia
		var visto := {}
		var n := 0
		var menor := 100.0
		while n < 3600 and is_instance_valid(i) and i.estado != "morto" and u.estado != "morto":
			visto[i.estado] = true
			if n < 200:          # primeiro deixa atacar
				vai_dir(0)
				await quadros(1)
				n += 1
			else:
				if not await luta():
					vai_dir(signf(i.global_position.x - u.global_position.x) if is_instance_valid(i) else 0.0)
					await quadros(1)
				n += 6
			menor = minf(menor, u.vida)
			if u.no_chao and u.global_position.y > 26 * 32 + 200:      # caiu no buraco do lado: volta para a luta, com o bicho como estava
				print("  info Uira caiu em x %.0f contra %s" % [u.global_position.x / 32, esp])
				poe(95, 26)
			if OS.has_environment("TRACO") and n > 2400 and n < 2700 and is_instance_valid(i):
				print("  info %d %s dx %.0f dy %.0f ux %.0f uy %.0f %s v %.0f" % [n, i.estado, i.global_position.x - u.global_position.x, i.global_position.y - u.global_position.y, u.global_position.x, u.global_position.y, u.estado, i.vida])
			if not is_instance_valid(i) or i.estado == "forma" and i.te > 0.9:      # virou outra criatura
				await quadros(8)
				for q in mapa.inimigos.get_children():
					if q is Inimigo and not q.is_queued_for_deletion():
						i = q
		vai_dir(0)
		ok(visto.has("prepara") and visto.has("ataca"), "%s detecta e ataca %s" % [esp, visto.keys()])
		if is_instance_valid(i) and i.estado != "morto":
			print("  info %s sobrou: vida %.0f, estado %s, a %.0f x %.0f px; uira %s, vida %.0f, folego %.0f, n %d" % [esp, i.vida, i.estado, i.global_position.x - u.global_position.x, i.global_position.y - u.global_position.y, u.estado, u.vida, u.folego, n])
		ok(u.estado != "morto" and Jogo.dados.essencia > e0, "%s derrotado (+%d), menor vida %.0f" % [esp, Jogo.dados.essencia - e0, menor])
		if u.estado == "morto":
			return
		await quadros(120)

func caso_defesa() -> void:
	await abre()
	limpa()
	await quadros(3)
	var i := Inimigo.new()
	i.especie = "cacador"
	i.alvo = u
	i.mundo = mapa
	i.position = Vector2(98 * 32, 26 * 32 - 2)
	mapa.inimigos.add_child(i)
	poe(95, 26)
	u.lado = 1
	ap("defender")
	var f := 100.0
	for k in 300:
		await quadros(1)
		if u.vida < 100 and f < 900:
			print("  info ferido no quadro %d: lado %.0f dx %.0f inimigo %s te %.2f" % [k, u.lado, i.position.x - u.position.x, i.estado, i.te])
			break
		f = minf(f, u.folego)
	ap("defender", false)
	ok(u.vida == 100.0, "defesa segura o golpe (vida %.0f)" % u.vida)
	ok(f < 75, "defesa custa folego (%.0f)" % f)
	u.enche()
	var aparos := 0
	for k in 900:
		await quadros(1)
		if i.estado == "prepara" and i.te > i.golpe.prep - 0.06 and u.estado == "livre":
			ap("defender")
			await quadros(8)
			ap("defender", false)
			if u.estado == "aparo":
				aparos += 1
		if i.estado == "tonto":
			break
	ok(aparos > 0, "aparo no instante do golpe (%d)" % aparos)
	ok(i.estado == "tonto", "aparos quebram a postura")
	var v := i.vida
	vai_dir(signf(i.position.x - u.position.x))
	await quadros(3)
	vai_dir(0)
	for k in 60:
		if absf(i.position.x - u.position.x) < 100: break
		vai_dir(signf(i.position.x - u.position.x))
		await quadros(1)
	vai_dir(0)
	print("  info antes do critico: %s te %.2f lado %.0f dx %.0f fol %.0f, inimigo %s te %.2f" % [u.estado, u.te, u.lado, i.position.x - u.position.x, u.folego, i.estado, i.te])
	await toque("leve")
	await quadros(20)
	ok(v - i.vida > 28 or i.vida <= 0, "critico no inimigo tonto (%.0f)" % (v - i.vida))
	limpa()
	u.vida = 40
	await quadros(60)
	await toque("curar")
	await quadros(75)
	ok(u.vida > 80 and Jogo.dados.frascos == 2, "frasco cura (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])

func caso_morte() -> void:
	Jogo.espaco = 9
	var foi := [""]
	await abre({"essencia": 50})
	mapa.sair.connect(func(p): foi[0] = p)
	limpa()
	poe(102, 26)
	await quadros(20)
	u.invul = 0
	u.recebe_golpe(500, mapa, {"indefensavel": true})
	await quadros(400)
	ok(foi[0] == "mapa", "morte recarrega a regiao")
	ok(Jogo.dados.essencia == 0 and Jogo.dados.perdida.get("n", 0) == 50, "essencia fica onde caiu")
	mapa.queue_free()
	await quadros(3)
	mapa = Mapa.new()
	add_child(mapa)
	u = mapa.uira
	await quadros(5)
	limpa()
	ok(u.vida == 100.0 and u.estado == "livre", "renasce com vida cheia")
	ok(await anda_ate(102, false), "volta ao lugar")
	ok(Jogo.dados.essencia == 50, "recupera a essencia")

func caso_objetos() -> void:
	await abre()
	limpa()
	poe(80, 26)
	await quadros(20)
	await toque("interagir")
	await quadros(90)
	ok("trilha" in Jogo.dados.santuarios, "santuario ativado")
	Jogo.dados.essencia = 100
	await foto("santuario_menu")
	await enter(1)          # Evoluir
	await quadros(12)
	Jogo.dados.essencia = 100
	mapa.hud.get_child(mapa.hud.get_child_count() - 1)._vai("evoluir")
	await quadros(15)
	await enter(1)
	ok(Jogo.dados.nivel == 2 and Jogo.dados.atributos.vitalidade == 1, "evolui vitalidade")
	await foto("santuario_evoluir")
	await toque("voltar")
	await quadros(15)
	await toque("voltar")
	await quadros(30)
	ok(not mapa.ocupado and u.estado == "livre", "sai do santuario (%s)" % u.estado)
	limpa()
	poe(84, 26)
	await quadros(20)
	await toque("interagir")
	await quadros(30)
	await foto("araci")
	await fecha_dialogos()
	ok(Jogo.feito("araci"), "conversa com Araci")
	poe(101.5, 39)
	await quadros(20)
	await toque("interagir")
	await quadros(60)
	ok(Jogo.feito("porta_raizes"), "alavanca acionada")
	ok(await anda_ate(90, false), "porta de raizes abriu e da para passar")
	for p in [["mem_pegadas", 141, 37], ["mem_dez", 79, 37], ["mem_voz", 162, 35]]:
		poe(p[1], p[2])
		await quadros(20)
		await toque("interagir")
		await quadros(60)
		if p[0] == "mem_dez":
			await foto("memoria")
		await fecha_dialogos()
		ok(p[0] in Jogo.dados.memorias, "memoria " + p[0])
	for p in [["bau_copas", 144, 19], ["bau_coreto", 173, 26], ["bau_oculto", 74, 39]]:
		poe(p[1], p[2])
		await quadros(20)
		await toque("interagir")
		await quadros(60)
		await fecha_dialogos()
		ok(Jogo.feito(p[0]), "abre " + p[0])
	ok(Jogo.dados.frascos == 4, "frasco extra")
	poe(148, 39)
	await quadros(10)
	ok(not await anda_ate(157, false, 200), "parede ilusoria fecha sem o Elmo")
	poe(90, 39)
	await quadros(10)
	ok(not await anda_ate(82, false, 200), "barreira espiritual segura sem o Passo")
	Jogo.dados.poderes = ["passo"]
	Jogo.dados.armadura = ["elmo"]
	poe(89, 39)
	vai_dir(-1)
	await quadros(3)
	vai_dir(0)
	await toque("passo")
	await quadros(40)
	ok(u.position.x < 87 * 32, "Passo Fantasma atravessa a barreira (x=%.1f)" % (u.position.x / 32))
	poe(148, 39)
	await quadros(20)
	ok(await anda_ate(157, false, 500), "com o Elmo a parede ilusoria deixa passar")
	poe(168.5, 39)
	await quadros(20)
	await toque("interagir")
	await quadros(60)
	ok(Jogo.feito("bau_ilusao"), "bau atras da ilusao")

func caso_espinhos() -> void:
	await abre()
	limpa()
	poe(131, 38)
	await quadros(60)
	ok(u.vida < 100 and u.estado != "morto", "espinhos ferem (vida %.0f)" % u.vida)
	ok(await anda_ate(136, false, 900), "da para sair dos espinhos")

func caso_rota() -> void:
	await abre()
	await quadros(int(OS.get_environment("ATRASO")))      # outro instante de partida, outra trajetoria
	ok(await anda_ate(80, true, 3600), "inicio -> santuario da trilha (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])
	await toque("interagir")
	await quadros(90)
	await toque("voltar")
	await quadros(30)
	await anda_ate(145)
	if u.position.y > 33 * 32:                # caiu em um buraco: segue pela caverna e sobe pelo poco
		await _sobe_poco()
	ok(await anda_ate(153), "trilha ate o coreto (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])
	ok(await anda_ate(187, true, 5000), "Sentinela e Raiz do Angelim (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])
	await toque("interagir")
	await quadros(90)
	await toque("voltar")
	await quadros(30)
	await anda_ate(227)
	if u.position.y > 33 * 32:                # caiu na gruta: sobe pelo poco
		await _sobe_poco([[229, 36], [231, 33], [229, 30], [230, 26]])
	ok(await anda_ate(246, true, 5000), "bosque do angelim e clareira (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])
	print("  info inimigos vencidos %s, tempo %.0f s" % [Jogo.dados.bestiario, Jogo.dados.tempo])

## Subida da caverna para a trilha pelas tabuas 112..118.
func _sobe_poco(degraus := [[145.5, 36], [148.5, 33], [145.5, 30], [147, 26]]) -> void:
	for p in degraus:
		for k in 6:
			if u.position.y <= p[1] * 32 + 2 and u.no_chao:
				break
			await anda_ate(p[0], false, 200)
			ap("pular")
			await quadros(30)
			ap("pular", false)
			await quadros(25)

func caso_caverna() -> void:
	await abre()
	limpa()
	poe(108, 26)
	await quadros(10)
	ok(await anda_ate(112, false, 600, false), "desce no buraco da trilha (y=%.1f)" % (u.position.y / 32))
	ok(u.position.y > 33 * 32, "esta na caverna")
	ok(await anda_ate(145, false, 2400), "atravessa a caverna")
	await _sobe_poco()
	ok(u.position.y <= 26 * 32 + 2, "sobe de volta para a trilha (y=%.1f)" % (u.position.y / 32))
	poe(102, 39)
	Jogo.marca("porta_raizes")

func caso_copas() -> void:
	await abre()
	limpa()
	poe(114.5, 26)
	for p in [[118, 23], [123.5, 20], [130, 17], [137, 17], [143, 19]]:
		for k in 5:
			if absf(u.position.x - p[0] * 32) < 60 and u.position.y <= p[1] * 32 + 4 and u.no_chao:
				break
			vai_dir(signf(p[0] * 32 - u.position.x))
			ap("pular")
			for q in 55:
				await quadros(1)
				if absf(u.position.x - p[0] * 32) < 14:
					vai_dir(0)
			ap("pular", false)
			vai_dir(0)
			await quadros(15)
		ok(u.position.y <= p[1] * 32 + 4, "tabua %s (x=%.1f y=%.1f)" % [p, u.position.x / 32, u.position.y / 32])

func caso_chefe() -> void:
	seed(int(OS.get_cmdline_user_args()[1]) if OS.get_cmdline_user_args().size() > 1 and OS.get_cmdline_user_args()[1].is_valid_int() else 11)
	await abre({"santuario": "clareira", "santuarios": ["clareira"], "nivel": 4, "essencia": 0, "atributos": {"vitalidade": 1, "forca": 1, "resistencia": 1, "espirito": 0}})
	var c := mapa.chefe
	vai_dir(1)
	for i in 900:
		await quadros(1)
		if mapa.na_arena:
			break
	vai_dir(0)
	ok(mapa.na_arena, "entra na arena")
	await quadros(80)
	await foto("ch_1dialogo")
	for i in 300:
		if c.estado not in ["espera", "transforma"]:
			break
		await toque("confirmar", 2)
		await quadros(6)
	ok(c.estado == "pensa", "luta comeca (%s)" % c.estado)
	var est := {}
	var n := 0
	var f2 := false
	var tirou := {}
	while n < 14000 and c.estado not in ["purifica", "livre"] and u.estado != "morto":
		n += 1
		if OS.has_environment("FORTE"):      # so para fotografar o final: nao vale como teste de dificuldade
			u.vida = Jogo.vida_max()
		if c.estado != "pensa" and not est.has(c.estado + str(c.passo)) and c.te > 0.1 and pasta != "":
			est[c.estado + str(c.passo)] = true
			await foto("ch_%d_%s%d" % [c.fase, c.estado, c.passo])
		est[c.estado] = true
		if mapa.ocupado:
			vai_dir(0)
			await toque("confirmar", 2)
			await quadros(6)
			f2 = true
			continue
		if c.fase == 2 and not f2:
			ok(true, "segunda fase")
		var dx := c.global_position.x - u.global_position.x
		var perigo := (c.estado == "investida" and c.te > 0.5 and absf(dx) < 330) or (c.estado == "corte" and c.passo in [1, 2] and c.te > 0.24 and absf(dx) < 170) or (c.estado == "salto" and c.passo == 1 and c.velocity.y > 250 and absf(dx) < 120) or (c.estado == "costas" and c.passo == 1 and c.te > 0.42)
		for p in mapa.get_children():
			if p is Projetil and p.tipo == "raiz" and p.t > p.espera - 0.14 and absf(p.position.x - u.position.x) < 50:
				perigo = true
		if perigo and u.estado in ["livre", "golpe"] and u.folego > 0:
			vai_dir(signf(dx) if dx != 0 else 1.0)
			await toque("esquivar", 2)
			await quadros(3)
		elif u.vida < 50 and Jogo.dados.frascos > 0 and c.estado in ["cansa", "tonto", "cansa_curto"] and u.estado == "livre":
			vai_dir(0)
			await toque("curar", 2)
		elif c.estado in ["cansa", "cansa_curto", "tonto", "pensa"]:
			if absf(dx) > 112:
				vai_dir(signf(dx))
				await quadros(1)
			elif u.folego > 30:
				if u.lado != signf(dx):
					vai_dir(signf(dx))
					await quadros(2)
				vai_dir(0)
				await toque("leve", 2)
				await quadros(3)
			else:
				vai_dir(0)
				await quadros(1)
		else:
			vai_dir(0)
			await quadros(1)
	vai_dir(0)
	print("  info luta %.0f s de jogo, vida %.0f, chefe %.0f, frascos %d, golpes %s" % [Jogo.dados.tempo, u.vida, c.vida, Jogo.dados.frascos, est.keys().filter(func(k): return not k[-1].is_valid_int())])
	ok(c.estado in ["purifica", "livre"], "robo vence o Curupira")
	if u.estado == "morto":
		return
	await quadros(60)
	await foto("ch_purifica")
	for i in 700:
		if not mapa.ocupado and not mapa.na_arena:
			break
		await toque("confirmar", 2)
		await quadros(8)
		if i == 30:
			await foto("ch_depois")
	ok(Jogo.tem_poder("passo"), "ganha o Passo Fantasma")
	ok(not mapa.ocupado and mapa.portoes.is_empty(), "arena abre")
	await quadros(30)
	ok(await anda_ate(297, false, 1500), "vai ate a barreira")
	vai_dir(1)
	await quadros(4)
	await toque("passo")
	await quadros(40)
	vai_dir(0)
	ok(u.position.x > 300 * 32, "atravessa a barreira com o Passo (x=%.1f)" % (u.position.x / 32))
	ok(await anda_ate(308, false, 900), "chega ao bau")
	await toque("interagir")
	await quadros(60)
	await foto("ch_elmo")
	await fecha_dialogos()
	ok(Jogo.tem_peca("elmo"), "Elmo dos Ancestrais")
	var foi := [""]
	mapa.sair.connect(func(p): foi[0] = p)
	ok(await anda_ate(318, false, 900), "chega ao portal")
	await quadros(10)
	await foto("ch_portal")
	await toque("interagir")
	for i in 200:
		if foi[0] != "": break
		await toque("confirmar", 2)
		await quadros(8)
	ok(foi[0] == "mapa" and Jogo.dados.mapa == "ducke", "a fase seguinte comeca na mesma hora (%s, %s)" % [foi[0], Jogo.dados.mapa])

func caso_save() -> void:
	Jogo.teste = false
	Jogo.apaga(9)
	Jogo.espaco = 9
	Jogo.novo()
	Jogo.dados.essencia = 77
	Jogo.dados.poderes = ["passo"]
	Jogo.marca("curupira")
	ok(Jogo.salva(), "salva")
	Jogo.novo()
	ok(Jogo.carrega(9) and Jogo.dados.essencia == 77 and Jogo.tem_poder("passo") and Jogo.feito("curupira"), "carrega igual")
	Jogo.dados.essencia = 99
	Jogo.salva()
	var f := FileAccess.open(Jogo.ARQ % 9, FileAccess.WRITE)
	f.store_string("{lixo")
	f.close()
	ok(Jogo.carrega(9) and Jogo.dados.essencia == 77, "arquivo estragado recupera a copia anterior")
	Jogo.apaga(9)
	ok(Jogo.espia(9).is_empty(), "apaga")

func tecla(k: int) -> void:
	for v in [true, false]:
		var e := InputEventKey.new()
		e.physical_keycode = k
		e.keycode = k
		e.pressed = v
		Input.parse_input_event(e)
		await quadros(3)
	await quadros(14)

func clica(p: Vector2) -> void:
	var w := get_viewport().get_screen_transform() * p
	var mv := InputEventMouseMotion.new()
	mv.position = w
	mv.global_position = w
	Input.parse_input_event(mv)
	await quadros(4)
	for v in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.position = w
		e.global_position = w
		e.pressed = v
		Input.parse_input_event(e)
		await quadros(3)
	await quadros(14)

## Menu -> novo jogo -> abertura -> mapa -> pausa -> menu, com teclas de verdade e depois com o mouse.
func caso_telas() -> void:
	var pr = load("res://scenes/principal.tscn").instantiate()
	add_child(pr)
	await quadros(70)
	await foto("t1_menu")
	ok(pr.atual is Telas and pr.atual.modo == "menu", "menu abre")
	await tecla(KEY_DOWN)
	var i0: int = pr.atual.lista.i
	await tecla(KEY_UP)
	ok(pr.atual.lista.i != i0, "setas movem um item por toque")
	pr.atual.lista.i = 2
	await tecla(KEY_ENTER)
	await foto("t2_opcoes")
	ok(pr.atual.extra != null, "opcoes abre")
	await tecla(KEY_ESCAPE)
	await quadros(10)
	ok(is_instance_valid(pr.atual.lista), "ESC volta ao menu")
	await clica(Vector2(270, 270 + 38 * 1.5))
	await foto("t3_arquivos")
	ok(pr.atual.lista.itens.size() == 4, "mouse abre Novo jogo")
	Jogo.espaco = 9
	pr.atual._comeca(9)
	await quadros(100)
	ok(pr.atual.modo == "abertura", "abertura")
	for i in 5:
		await quadros(60)
		await foto("t4_cena%d" % (i + 1))
		await tecla(KEY_ENTER)
	await quadros(120)
	ok(pr.atual is Mapa, "abertura leva ao mapa")
	await quadros(150)
	await foto("t5_taina")
	mapa = pr.atual
	u = mapa.uira
	ok(mapa.ocupado, "dialogo de Taina comeca")
	for i in 30:
		if not mapa.ocupado: break
		await tecla(KEY_ENTER)
	ok(not mapa.ocupado, "dialogo termina")
	await tecla(KEY_ESCAPE)
	ok(get_tree().paused, "ESC pausa")
	await foto("t6_pausa")
	await tecla(KEY_DOWN)
	await tecla(KEY_ENTER)
	await foto("t7_controles")
	await tecla(KEY_ESCAPE)
	await tecla(KEY_DOWN)
	await tecla(KEY_DOWN)
	await tecla(KEY_ENTER)
	await foto("t8_bestiario")
	await tecla(KEY_ESCAPE)
	await tecla(KEY_ESCAPE)
	ok(not get_tree().paused, "ESC fecha a pausa")
	await tecla(KEY_ESCAPE)
	await clica(Vector2(480, 160 + 38 * 5.5))
	await quadros(60)
	ok(pr.atual is Telas, "mouse: volta ao menu")
	pr.vai("fim")
	await quadros(90)
	await foto("t9_fim")

func caso_fps() -> void:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	await abre()
	for p in [[20, 26], [102, 26], [130, 17], [124, 39], [166, 26]]:
		poe(p[0], p[1])
		u.invul = 99
		await quadros(40)
		var pior := 0.0
		var t0 := Time.get_ticks_usec()
		var q := 0
		var ant := t0
		while Time.get_ticks_usec() - t0 < 3000000:
			await get_tree().process_frame
			var a := Time.get_ticks_usec()
			pior = maxf(pior, (a - ant) / 1000.0)
			ant = a
			q += 1
		ok(q / 3.0 > 60, "x=%d: %.0f quadros/s, pior quadro %.1f ms" % [p[0], q / 3.0, pior])

## Fotografa o mapa inteiro em tres alturas, sem inimigos, para revisao visual.
func caso_mapa() -> void:
	await abre({"feitos": {"taina_inicio": true, "curupira": true}, "poderes": ["passo"]})
	limpa()
	mapa.hud.visible = false
	u.visible = false
	u.set_physics_process(false)
	mapa.set_process(false)
	mapa.set_physics_process(false)
	mapa.escuro.color = Color(0.9, 0.95, 0.95)
	mapa.cam.position_smoothing_enabled = false
	for y in [[0, 9], [1, 21], [2, 36]]:
		for i in 12:
			mapa.cam.position = Vector2((16 + i * 27) * 32, y[1] * 32)
			await quadros(6)
			await foto("m%d_%d" % [y[0], i])

## Parede secreta sem o elmo: precisa barrar e continuar a coluna de cima. Com o elmo: deixa passar.
func caso_ilusao() -> void:
	await abre()
	limpa()
	poe(148.5, 39)
	await quadros(40)
	await foto("ilusao_fechada")
	ok(not await anda_ate(157, false, 200), "sem o elmo a parede barra")
	ok(u.position.x < 152 * 32 and u.position.x > 151 * 32, "encosta na face da coluna (x=%.1f)" % (u.position.x / 32))
	await foto("ilusao_encostado")
	await abre({"armadura": ["elmo"]})
	limpa()
	poe(148.5, 39)
	await quadros(30)
	ok(await anda_ate(153, false, 300), "com o elmo atravessa")
	await foto("ilusao_dentro")
	ok(await anda_ate(158, false, 300), "sai do outro lado")
	await foto("ilusao_outro_lado")

## Fotografa cada inimigo e o chefe tocando todas as animacoes dentro do jogo, no chao de verdade.
func caso_animais() -> void:
	await abre({"feitos": {"taina_inicio": true}})
	limpa()
	mapa.hud.visible = false
	u.visible = false
	poe(92, 26)
	await quadros(30)
	var nomes := ["rastejante", "cacador", "vespa", "flor", "sentinela", "curupira"]
	for n in nomes:
		var f = Folha.cria(n)
		mapa.add_child(f)
		f.z_index = 5
		f.position = u.position + Vector2(-60, -70 if n == "vespa" else 0)
		for a in f.sprite_frames.get_animation_names():
			f.play(a)
			await quadros(14)
			await foto("a_%s_%s" % [n, a])
			ok(f.sprite_frames.get_frame_count(a) > 0, "%s/%s toca" % [n, a])
		f.queue_free()

## Ataque a parede secreta fechada: correr, pular, esquivar e usar o Passo Fantasma nao podem fura-la.
func caso_ilusao_forca() -> void:
	await abre({"poderes": ["passo"]})
	limpa()
	for lado in [[150.0, 1.0], [155.8, -1.0]]:
		for golpe in ["esquivar", "passo", "pular", "passo"]:
			poe(lado[0], 39)
			await quadros(20)
			vai_dir(lado[1])
			await quadros(4)
			ap(golpe)
			await quadros(4)
			ap(golpe, false)
			await quadros(50)
			vai_dir(0.0)
			var x: float = u.position.x / 32.0
			ok((x < 152.0) if lado[1] > 0 else (x > 154.0), "%s nao fura a parede (x=%.1f)" % [golpe, x])

# ------------------------------------------------ defeitos achados pelo Sunraku: nao podem voltar
## Jogo pelo fluxo principal com salvamento de verdade, no espaco n (o jogador usa 1 a 3; cada caso tem o seu, para rodar em paralelo).
var principal: Node
func abre_fluxo(n: int, op := {}) -> void:
	Jogo.teste = false
	Jogo.apaga(n)
	Jogo.espaco = n
	Jogo.novo()
	Jogo.marca("taina_inicio")
	for k in op:
		Jogo.dados[k] = op[k]
	Jogo.salva()
	principal = load("res://scenes/principal.tscn").instantiate()
	add_child(principal)
	principal.vai("mapa")
	await _pega()

func _pega() -> void:
	await quadros(4)
	mapa = principal.atual
	u = mapa.uira

func _renasce() -> bool:
	var velho = principal.atual
	for i in 900:
		await quadros(1)
		if principal.atual != velho:
			await _pega()
			return true
	return false

func _fecha_mapa() -> void:
	vai_dir(0)
	mapa.queue_free()
	await quadros(3)

func _painel() -> Painel:
	for n in mapa.hud.get_children():
		if n is Painel:
			return n
	return null

func _eixo_joy(a: int, v: float) -> void:
	var m := InputEventJoypadMotion.new()
	m.axis = a
	m.axis_value = v
	Input.parse_input_event(m)

func caso_dupla() -> void:
	await abre_fluxo(11, {"santuario": "clareira", "santuarios": ["clareira"], "frascos": 0, "feitos": {"taina_inicio": true, "curupira_visto": true}})
	ok(Jogo.dados.frascos == 3, "nasce no santuario com os frascos cheios (%d)" % Jogo.dados.frascos)
	limpa()
	Jogo.dados.frascos = 0
	poe(265.5, 23)
	for i in 600:
		if mapa.na_arena and mapa.chefe.estado not in ["espera", "transforma"]:
			break
		await toque("confirmar", 2)
		await quadros(4)
	var c := mapa.chefe
	c.fase = 2
	c.vida = 10
	u.invul = 0
	u.recebe_golpe(500, c, {"indefensavel": true})
	ok(u.estado == "morto", "Uira morre primeiro")
	await quadros(12)
	c.recebe(500, 10, u)
	ok(await _renasce(), "volta ao santuario")
	var d := Jogo.espia(11)
	ok(not d.feitos.has("curupira") or "passo" in d.poderes, "chefe vencido e poder andam juntos (feito %s, poderes %s)" % [d.feitos.has("curupira"), d.poderes])
	ok(Jogo.dados.frascos == 3, "renasce com os frascos (%d)" % Jogo.dados.frascos)
	Jogo.dados.feitos["curupira"] = true     # arquivo ja travado pela versao antiga
	Jogo.dados.poderes = []
	Jogo.salva()
	Jogo.carrega(11)
	ok(Jogo.tem_poder("passo"), "arquivo travado da versao antiga volta a ter o Passo")
	principal.queue_free()
	await quadros(3)
	Jogo.apaga(11)

func caso_barreira() -> void:
	for e in [0, 6, 11]:
		await abre({"poderes": ["passo"], "feitos": {"taina_inicio": true, "curupira": true}})
		limpa()
		poe(84, 39)
		u.energia = e
		for k in 10:
			if u.position.x > 88 * 32:
				break
			vai_dir(1)
			await quadros(60)
			await toque("passo")
			await quadros(30)
		ok(u.position.x > 88 * 32, "sai da camara com %d de energia (x=%.1f)" % [e, u.position.x / 32])
		vai_dir(0)
		await _fecha_mapa()
	await abre({"poderes": ["passo"]})
	limpa()
	poe(30, 26)
	u.energia = 0
	await quadros(200)
	ok(u.energia == 0, "longe da barreira a energia nao volta sozinha")

func caso_sair() -> void:
	await abre_fluxo(12, {"santuario": "trilha", "santuarios": ["trilha"]})
	limpa()
	poe(141, 37)
	await quadros(20)
	await toque("interagir")
	for k in 10:
		await toque("confirmar", 2)
		await quadros(12)
	ok(Jogo.espia(12).memorias.size() == 1, "memoria tocada ja fica gravada")
	Jogo.ganha_essencia(40)
	mapa.notification(NOTIFICATION_WM_CLOSE_REQUEST)
	ok(int(Jogo.espia(12).essencia) == 40, "fechar a janela guarda a essencia")
	Jogo.ganha_essencia(110)
	await tecla(KEY_ESCAPE)
	_painel().fechou.emit("sair")
	await quadros(20)
	ok(int(Jogo.espia(12).essencia) == 150, "voltar ao menu guarda a essencia (%d)" % int(Jogo.espia(12).essencia))
	principal.queue_free()
	await quadros(3)
	Jogo.apaga(12)

func caso_impacto() -> void:
	for modo in ["leve", "critico", "ferido"]:
		await abre()
		limpa()
		await quadros(3)
		var i := Inimigo.new()
		i.especie = "sentinela"
		i.alvo = u
		i.mundo = mapa
		i.position = Vector2(40 * 32, 26 * 32 - 2)
		mapa.inimigos.add_child(i)
		await quadros(2)
		i.set_physics_process(false)
		i.vida = 9999
		poe(38, 26)
		u.lado = 1
		if modo == "critico":
			i.estado = "tonto"
		if modo == "ferido":
			u.recebe_golpe(5, i, {})
		else:
			ap("leve")
		var lentos := 0
		for k in 60:
			await get_tree().process_frame
			lentos += 1 if Engine.time_scale < 1.0 else 0
		ap("leve", false)
		ok(lentos >= 2 and lentos <= 9, "pausa de impacto: %s segura %d quadros" % [modo, lentos])
		ok(Engine.time_scale == 1.0, "e o tempo volta ao normal")
		await _fecha_mapa()
	await abre()                      # pausar no meio do impacto
	limpa()
	await quadros(3)
	mapa.para(0.1)
	ap("pausar")
	await get_tree().process_frame
	ap("pausar", false)
	await get_tree().process_frame
	var p := _painel()
	ok(p != null and get_tree().paused, "pausa abre durante o impacto")
	var i0 := p.lista.i
	var q := 0
	while q < 300 and p.lista.i == i0:
		ap("baixo")
		await get_tree().process_frame
		ap("baixo", false)
		await get_tree().process_frame
		q += 2
	ok(q < 30, "menu de pausa responde em %.2f s" % (q / 60.0))
	get_tree().paused = false

func caso_entradas() -> void:
	await abre()
	limpa()
	await quadros(3)
	await toque("pausar", 2)
	await quadros(20)
	var p := _painel()
	var i0 := p.lista.i
	for v in [0.2, 0.45, 0.6, 0.8, 1.0, 0.9, 0.2, 0.0]:
		_eixo_joy(JOY_AXIS_LEFT_Y, v)
		await quadros(1)
	ok(p.lista.i == i0 + 1, "um empurrao do analogico anda um item (%d)" % (p.lista.i - i0))
	for v in [0.6, 1.0, 0.0]:
		_eixo_joy(JOY_AXIS_LEFT_Y, v)
		await quadros(1)
	ok(p.lista.i == i0 + 2, "o segundo empurrao anda mais um (%d)" % (p.lista.i - i0))
	get_tree().paused = false
	await _fecha_mapa()
	for forma in ["dois toques", "gatilho"]:
		await abre()
		limpa()
		poe(144, 19)
		await quadros(30)
		var e0: int = Jogo.dados.essencia
		if forma == "gatilho":
			_eixo_joy(JOY_AXIS_TRIGGER_RIGHT, 0.5)
			_eixo_joy(JOY_AXIS_TRIGGER_RIGHT, 0.9)
		else:
			for v in [true, false, true, false]:
				ap("interagir", v)
		await quadros(10)
		_eixo_joy(JOY_AXIS_TRIGGER_RIGHT, 0.0)
		ok(Jogo.dados.essencia - e0 == 90, "bau paga uma vez com %s (+%d)" % [forma, Jogo.dados.essencia - e0])
		await _fecha_mapa()
	Jogo.novo()                       # pausar antes da primeira fala
	mapa = Mapa.new()
	add_child(mapa)
	u = mapa.uira
	await quadros(60)
	await toque("pausar", 2)
	await quadros(200)
	var caixas := mapa.hud.get_children().filter(func(n): return n is Caixa).size()
	ok(get_tree().paused and caixas == 0, "a fala de Taina espera a pausa fechar")
	_painel().fechou.emit("voltar")
	await quadros(150)
	ok(mapa.ocupado, "e abre depois da pausa")
	get_tree().paused = false

func caso_recursos() -> void:
	await abre()
	limpa()
	poe(80, 26)
	await quadros(20)
	await toque("interagir")
	await quadros(80)
	Jogo.dados.atributos.espirito = 1
	Jogo.dados.atributos.resistencia = 1
	_painel().fechou.emit("")
	await quadros(30)
	ok(u.energia == Jogo.energia_max() and u.folego == Jogo.folego_max(), "levanta com tudo cheio (energia %.0f/%.0f)" % [u.energia, Jogo.energia_max()])
	limpa()                           # descansar trouxe os inimigos de volta
	poe(40, 26)
	await quadros(10)
	for modo in ["parado", "esquiva"]:
		u.enche()
		u.combo = 0
		for k in 2:
			await toque("leve", 2)
			await quadros(17)
		if modo == "esquiva":
			await toque("esquivar", 2)
		await quadros(300)
		await toque("leve", 2)
		await quadros(2)
		ok(u.golpe == "leve1", "combo antigo expira: %s -> %s" % [modo, u.golpe])
		await quadros(60)
	u.enche()
	u.combo = 0
	for k in 2:
		await toque("leve", 2)
		await quadros(17)
	await quadros(8)
	await toque("leve", 2)
	ok(u.golpe == "leve3", "e o combo no ritmo continua (%s)" % u.golpe)
	Jogo.teste = false                # copia de seguranca
	Jogo.apaga(13)
	Jogo.espaco = 13
	Jogo.novo()
	Jogo.dados.essencia = 77
	Jogo.salva()
	Jogo.salva()
	var f := FileAccess.open(Jogo.ARQ % 13, FileAccess.WRITE)
	f.store_string("{lixo")
	f.close()
	Jogo.carrega(13)
	Jogo.salva()
	ok(int(Jogo._le((Jogo.ARQ % 13) + ".bak").get("essencia", 0)) == 77, "arquivo estragado nao substitui a copia boa")
	for s in ["", ".bak"]:
		f = FileAccess.open((Jogo.ARQ % 13) + s, FileAccess.WRITE)
		f.store_string("{lixo")
		f.close()
	ok(Jogo.has_method("estragado") and Jogo.call("estragado", 13), "arquivo ilegivel nao e tratado como vazio")
	Jogo.apaga(13)
	ok(not Jogo.has_method("estragado") or not Jogo.call("estragado", 13), "vazio de verdade nao e estragado")

func _cria(esp: String, x: float, y: float) -> Inimigo:
	var i := Inimigo.new()
	i.especie = esp
	i.alvo = u
	i.mundo = mapa
	i.position = Vector2(x * 32, y * 32 - 2)
	mapa.inimigos.add_child(i)
	return i

## Os dois truques que venciam o chefe sem ler a luta.
func caso_truques() -> void:
	await abre()
	limpa()
	await quadros(3)
	var e := _cria("sentinela", 40, 26)
	await quadros(2)
	e.set_physics_process(false)
	e.vida = 9999
	e.c = e.c.duplicate()
	e.c.post = 99999.0
	poe(40, 21)
	var danos := []
	var v := e.vida
	ap("baixo")
	for k in 200:
		u.position.x = e.position.x
		if u.estado == "livre":
			await toque("leve", 1)
		await quadros(1)
		if e.vida < v:
			danos.append(v - e.vida)
			v = e.vida
		if danos.size() == 3:
			break
	ap("baixo", false)
	ok(danos.size() == 3 and danos[1] < danos[0] * 0.6 and danos[2] < danos[0] * 0.6, "quicar em cima rende menos: %s" % [danos])
	limpa()
	poe(38, 26)
	await quadros(40)
	# [nome, apertos, quadros segurando, quadros soltos entre um e outro, resultado]
	for caso in [["uma defesa no tempo", 1, 5, 0, "aparo"], ["errar e corrigir logo", 2, 5, 9, "aparo"], ["apertar sem parar, rapido", 6, 5, 6, "defesa"], ["apertar sem parar, 2 por segundo", 6, 5, 25, "defesa"]]:
		u.enche()
		u.muda("livre")
		u.lado = 1
		u.invul = 0
		u.afobo = 0.0
		await quadros(60)
		for k in caso[1]:
			ap("defender")
			await quadros(caso[2])
			if k < caso[1] - 1:
				ap("defender", false)
				await quadros(caso[3])
		var r := u.recebe_golpe(10, _golpeador(), {})
		ap("defender", false)
		ok(r == caso[4], "%s: %s" % [caso[0], r])
		await quadros(40)

func _golpeador() -> Node2D:
	var n := Node2D.new()
	mapa.add_child(n)
	n.global_position = u.global_position + Vector2(60, 0)
	return n

func caso_separa() -> void:
	for t in [["porta de raizes", 93.4, 95.6, 39, true], ["barreira", 88.6, 86.4, 39, true], ["parede ilusoria", 151.4, 154.6, 39, true], ["nada no meio", 38.0, 40.2, 26, false]]:
		await abre()
		limpa()
		await quadros(3)
		var e := _cria("cacador", t[2], t[3])
		await quadros(2)
		e.set_physics_process(false)
		poe(t[1], t[3])
		u.lado = signf(t[2] - t[1])
		await quadros(10)
		var v := e.vida
		await toque("leve", 2)
		await quadros(24)
		ok((e.vida == v) == t[4], "golpe com %s: tirou %.0f" % [t[0], v - e.vida])
		await _fecha_mapa()
	await abre()                      # vespa colada no teto da caverna, com a linha entre os dois limpa
	limpa()
	await quadros(3)
	var v2 := _cria("vespa", 99.1, 35.2)
	v2.set_physics_process(false)
	u.set_physics_process(false)
	u.global_position = Vector2(95.8 * 32, 37.7 * 32)
	await quadros(3)
	ok(not Combate.tapado(u, v2), "vespa perto do teto pode ser atingida")
	await _fecha_mapa()
	await abre()
	limpa()
	await quadros(3)
	u.set_physics_process(false)
	u.global_position = Vector2(200, 100)
	var w := _cria("vespa", 133, 12)
	w.position.x -= 1200
	var vm := 0.0
	for k in 900:
		await quadros(1)
		vm = maxf(vm, w.velocity.length())
	ok(vm <= 160.0 and w.position.distance_to(w.casa) < 120, "vespa volta para casa sem disparar (%.0f px/s)" % vm)
	await _fecha_mapa()
	await abre()
	limpa()
	await toque("pausar", 2)
	await quadros(20)
	var p := _painel()
	var i0 := p.lista.i
	for x in [0.42, 0.38, 0.42, 0.38, 0.42, 0.0]:
		_eixo_joy(JOY_AXIS_LEFT_Y, x)
		await quadros(2)
	ok(p.lista.i == i0 + 1, "analogico tremendo no limite anda um item (%d)" % (p.lista.i - i0))
	get_tree().paused = false

## Pes de Uira de perto: parado, em beiradas, degraus e tabuas, e a sequencia de andar, correr, pular e cair.
func caso_pes() -> void:
	await abre({"feitos": {"taina_inicio": true, "curupira": true}, "poderes": ["passo"]})
	limpa()
	mapa.hud.visible = false
	mapa.cam.limit_bottom = 99999
	mapa.set_process(false)
	mapa.set_physics_process(false)
	mapa.cam.zoom = Vector2(3, 3)
	mapa.escuro.color = Color(0.95, 0.98, 0.98)
	for p in [["plano", 35, 26, 1], ["degrau_d", 27.7, 24, 1], ["degrau_e", 16.3, 24, -1], ["buraco_d", 87.8, 26, 1], ["buraco_e", 115.2, 26, -1], ["costas_d", 87.8, 26, -1], ["tabua_d", 119.8, 23, 1], ["tabua_m", 118, 23, 1], ["tabua_e", 116.2, 23, -1], ["caverna", 103, 39, 1], ["pilar_d", 107.8, 37, 1], ["arena", 278, 23, 1]]:
		poe(p[1], p[2])
		u.lado = p[3]
		await quadros(30)
		mapa.cam.position = u.position + Vector2(0, -40)
		await quadros(3)
		await foto("pe_" + p[0])
	poe(33, 26)
	u.lado = 1.0
	await quadros(20)
	var n := 0
	vai_dir(1)
	for i in 60:
		if i == 26:
			ap("pular")
		if i == 44:
			ap("pular", false)
			vai_dir(0)
		await quadros(2)
		mapa.cam.position = Vector2(u.position.x, 26 * 32 - 60)
		await foto("mov_%02d_%s" % [n, u.spr.animation])
		n += 1

## Fluidez em monitor de 120 Hz (rodar com --fixed-fps 120): em corrida constante, Uira e o cenario precisam andar o mesmo tanto a cada quadro.
func caso_suave() -> void:
	await abre({"feitos": {"taina_inicio": true, "curupira": true}})
	limpa()
	mapa.hud.visible = false
	poe(153, 26)
	var a := ColorRect.new()
	a.color = Color(1, 0, 1)
	a.size = Vector2(12, 12)
	a.position = Vector2(-6, -150)
	u.add_child(a)
	for i in 24:
		var b := ColorRect.new()
		b.color = Color(0, 0, 1)
		b.size = Vector2(12, 12)
		b.position = Vector2(154 * 32 + i * 200, 26 * 32 - 210)
		b.z_index = 90
		mapa.add_child(b)
	a.z_index = 90
	for n in [a] + mapa.get_children().filter(func(x): return x is ColorRect):
		n.material = CanvasItemMaterial.new()
		n.material.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	mapa.escuro.visible = false
	vai_dir(1)
	await quadros(110)
	var xs := []
	var fs := []
	for i in 40:
		await RenderingServer.frame_post_draw
		var im := get_viewport().get_texture().get_image()
		xs.append(_acha(im, Color(1, 0, 1)))
		fs.append(_acha(im, Color(0, 0, 1)))
	vai_dir(0)
	var pior := 0.0
	var passos := []
	for i in range(1, xs.size()):
		var df: float = fs[i] - fs[i - 1]
		if xs[i] < 1 or xs[i - 1] < 1 or fs[i] < 1 or fs[i - 1] < 1 or absf(df) > 60:
			continue
		passos.append((xs[i] - xs[i - 1]) - df)
	print("  info passo de Uira sobre o cenario, por quadro (px da tela): ", passos)
	var media: float = passos.reduce(func(s, v): return s + v, 0.0) / passos.size()
	for p in passos:
		pior = maxf(pior, absf(p - media))
	ok(passos.size() > 25, "mediu %d quadros" % passos.size())
	ok(pior <= 1.1, "passo regular: media %.2f px, maior desvio %.2f px" % [media, pior])

func _acha(im: Image, c: Color) -> float:
	for y in range(0, im.get_height(), 6):
		for x in im.get_width():
			var p := im.get_pixel(x, y)
			if absf(p.r - c.r) + absf(p.g - c.g) + absf(p.b - c.b) < 0.15:
				return x
	return -1.0

## Caixas de conversa e avisos: cada personagem, texto curto e longo, e o que esta por baixo.
func caso_conversa() -> void:
	await abre({"poderes": ["passo"], "armadura": ["elmo"]})
	var vistos := {}
	for cena in mapa.textos.cenas:
		if cena == "abertura":
			continue
		for f in mapa.textos.cenas[cena]:
			if not vistos.has(f[0]) or f[1].length() > vistos[f[0]].length():
				vistos[f[0]] = f[1]
	var medida := Caixa.new()
	medida.nomes = mapa.textos.nomes
	for cena in mapa.textos.cenas:
		if cena != "abertura":
			medida.falas.append_array(mapa.textos.cenas[cena])
	mapa.hud.add_child(medida)
	medida.set_process(false)
	var maior := 0.0
	for k in medida.falas.size():
		medida.i = k
		medida._mostra()
		medida._l.visible_characters = -1
		await quadros(1)
		var alt: float = medida._l.get_line_count() * (medida._l.get_line_height() + medida._l.get_theme_constant("line_spacing"))
		maior = maxf(maior, alt)
	ok(maior <= medida._l.size.y, "toda fala cabe na caixa (maior %d de %d px, %d falas)" % [maior, medida._l.size.y, medida.falas.size()])
	medida.free()
	for q in vistos:
		mapa.hud.fala([[q, vistos[q]]], mapa.textos.nomes)
		await quadros(330)
		await foto("conv_" + q)
		await toque("confirmar", 2)
		await quadros(20)
	mapa.hud.fala([["araci", "Descanse."]], mapa.textos.nomes)
	await quadros(60)
	await foto("conv_curta")
	await toque("confirmar", 2)
	for k in mapa.textos.dicas:
		mapa.hud.dica(mapa.textos.dicas[k])
		mapa.hud.convite("Falar com Araci")
		await quadros(3)
		await foto("dica_" + k)

## Santuario e area segura: quem persegue para na borda, ninguem fere Uira la dentro. O mesmo ensaio sem a protecao precisa ferir.
func caso_segura() -> void:
	for protege in [false, true]:
		await abre({})
		if not protege:
			mapa.segura = Vector2.ZERO
		for s in mapa.m.santuarios.duplicate(true):
			if u.estado == "morto":      # sem protecao os bichos matam mesmo: o proximo santuario comeca de pe
				await _fecha_mapa()
				await abre({})
				mapa.segura = Vector2.ZERO
			limpa()
			await quadros(2)
			var x0: float = s[1]
			var bichos := []
			for k in ["rastejante", "cacador", "vespa", "sentinela"]:
				var i := Inimigo.new()
				i.especie = k
				i.alvo = u
				i.mundo = mapa
				i.position = Vector2(x0 * 32 + (236 + bichos.size() * 14), s[2] * 32 - (60 if k == "vespa" else 1))
				mapa.inimigos.add_child(i)
				bichos.append(i)
			poe(x0, s[2])
			u.vida = Jogo.vida_max()
			var v0: float = u.vida
			var menor: float = v0
			var dentro := 0
			for q in 500:
				if q % 40 == 0:
					for i in bichos:
						if is_instance_valid(i) and i.estado in ["patrulha", "volta"]:
							i.muda("persegue")
				await quadros(1)
				menor = minf(menor, u.vida)
				for i in bichos:
					if is_instance_valid(i) and absf(i.global_position.x - x0 * 32) < 229 and absf(i.global_position.y - s[2] * 32) < 100:
						dentro += 1
			if protege:
				ok(menor >= v0 and dentro == 0, "%s: vida %d de %d, %d quadros com inimigo dentro" % [s[3], menor, v0, dentro])
			else:
				ok(menor < v0, "controle sem protecao em %s: os mesmos bichos ferem (vida %d)" % [s[3], menor])

## Achados da Sunraku nas fases novas: tiro que entra na area segura, bicho no espinho, essencia de quem morre erguido, cor do Boitata livre, mundo depois da purificacao.
func caso_armadilha() -> void:
	for r in ["distrito", "porto", "ponta"]:
		await abre_fase(r)
		limpa()
		for protege in [false, true]:
			mapa.segura = Vector2(230, 150) if protege else Vector2.ZERO
			var s: Array = mapa.m.santuarios[1]
			poe(s[1] + 3.0, s[2])
			u.vida = Jogo.vida_max()
			u.invul = 0.0
			await quadros(10)
			var v0: float = u.vida
			var p := Projetil.new()
			p.setup("bola", u.centro() + Vector2(130, 0), Vector2(-300, 0), 12.0)
			p.alvo = u
			mapa.add_child(p)
			await quadros(50)
			ok((u.vida == v0) == protege, "%s: tiro em Uira junto ao santuario, protecao %s: vida %d de %d" % [r, protege, u.vida, v0])
	await abre_fase("ducke")
	limpa()
	await quadros(2)
	var i := Inimigo.new()
	i.especie = "jaguar"
	i.alvo = u
	i.mundo = mapa
	i.position = Vector2(133.6 * 32, 38.9 * 32)
	mapa.inimigos.add_child(i)
	i.muda("persegue")
	await quadros(90)
	ok(not is_instance_valid(i) or i.estado == "morto", "jaguar que cai nos espinhos morre%s" % ("" if not is_instance_valid(i) else " (%s em %.1f,%.1f)" % [i.estado, i.global_position.x / 32, i.global_position.y / 32]))
	poe(60, 26)
	Jogo.dados.essencia = 40
	u.position.y -= 80.0
	u.reset_physics_interpolation()
	u.vida = 1.0
	mapa._morreu()
	ok(absf(Jogo.dados.perdida.y - 26 * 32) < 4.0, "essencia de quem morre erguido fica no chao (y %.1f, piso %d)" % [Jogo.dados.perdida.y, 26 * 32])
	await quadros(260)
	await abre_fase("distrito")
	var quente := 0
	for k in 2:
		quente = 0
		var j: Node = null
		for o in mapa.objetos.get_children():
			if o.o.t == "jato":
				j = o
				break
		for q in 21 * 60:
			mapa.relogio = q / 60.0
			quente += 1 if j._ciclo() == 2 else 0
		ok((quente > 300) == (k == 0), "jato aceso %d de 1260 quadros, Boitata %s" % [quente, "livre" if k else "corrompido"])
		Jogo.marca("boitata")
	await abre_fase("ponta")
	Jogo.marca("boto")
	await quadros(90)
	for o in mapa.objetos.get_children():
		if o.o.t == "oculta":
			ok(o.spr.modulate.a > 0.3, "ponte oculta a vista depois do Boto (x %.0f)" % o.o.x)
		elif o.o.t == "falso":
			ok(o.spr.modulate.a < 0.2, "chao falso desfeito depois do Boto (x %.0f)" % o.o.x)
	await foto("ponta_livre")
	await abre_fase("ponta")      # corrompida de novo
	limpa()
	for dx in [-1.7, 0.0, 1.7]:
		poe(105 + dx, 26)
		await quadros(30)
		await toque("interagir", 3)
		await quadros(90)
		ok(u.position.y < 21 * 32, "espelho x=105 responde ao E em dx %.1f (Uira em %.1f, %.1f)" % [dx, u.position.x / 32, u.position.y / 32])
	var e := Inimigo.new()
	e.especie = "espectro"
	e.alvo = u
	e.mundo = mapa
	var st: Array = mapa.m.santuarios[1]
	e.position = Vector2(st[1] * 32 + 250, st[2] * 32 - 2)
	mapa.inimigos.add_child(e)
	poe(st[1] + 3, st[2])
	var dentro := 0
	for q in 6:
		e.muda("some")
		for z in 80:
			await quadros(1)
			dentro += 1 if mapa.area_segura(e.global_position) else 0
	ok(dentro == 0, "espectro nao reaparece na area segura (%d quadros)" % dentro)
	limpa()
	for o in mapa.objetos.get_children():
		if o.o.t == "placa_eco":
			poe(o.o.x, o.o.y)
	u.energia = 0.0
	Jogo.dados.poderes.append("reflexo")
	await quadros(240)
	ok(u.energia >= 22.0, "placa do eco da energia para um reflexo (%.1f)" % u.energia)

## Rodada final da Sunraku: golpe e chama em bicho baixo, essencia de quem se afoga, viagem com tudo aberto.
func caso_final() -> void:
	await abre_fase("porto")
	limpa()
	await quadros(2)
	var baixo := {"leve": 0, "chama": 0}
	for arma in baixo:
		for dist in [70, 95, 120]:
			var i := Inimigo.new()
			i.especie = "rastejante"
			i.alvo = u
			i.mundo = mapa
			i.position = Vector2(80 * 32 + dist, 26 * 32 - 1)
			mapa.inimigos.add_child(i)
			i.set_physics_process(false)
			poe(80, 26)
			u.lado = 1
			u.energia = 60.0
			Jogo.dados.ativo = "chama"
			await quadros(20)
			var v: float = i.vida
			await toque("leve" if arma == "leve" else "poder", 3)
			await quadros(18 if arma == "leve" else 60)
			baixo[arma] += 1 if i.vida < v else 0
			await quadros(40)
			i.queue_free()
			await quadros(2)
	ok(baixo.leve == 3, "primeiro golpe acerta o rastejante (%d de 3)" % baixo.leve)
	ok(baixo.chama == 3, "a Chama se inclina ate o rastejante (%d de 3)" % baixo.chama)
	var ag: Dictionary = mapa.m.objetos.filter(func(o): return o.t == "agua" and o.h >= 5 and o.w > 8)[0]
	poe(80, 26)
	await quadros(40)
	var margem := u.seguro
	Jogo.dados.essencia = 40
	u.position = Vector2((ag.x + ag.w * 0.5) * 32, (ag.y - ag.h) * 32 + 40)
	mapa._morreu()
	ok(Vector2(Jogo.dados.perdida.x, Jogo.dados.perdida.y).distance_to(margem) < 40.0, "essencia de quem se afoga fica na margem (%.1f, %.1f)" % [Jogo.dados.perdida.x / 32, Jogo.dados.perdida.y / 32])
	await quadros(260)
	var todos := []
	for r in Jogo.regioes().ordem:
		Jogo.marca("entrou_" + r)
		for st in Jogo.mapa_de(r).santuarios:
			todos.append(st[0])
	Jogo.dados.santuarios = todos
	for daqui in Jogo.regioes().ordem:
		Jogo.dados.mapa = daqui
		var pn := Painel.new()
		pn.modo = "santuario"
		pn.santuarios = Jogo.mapa_de(daqui).santuarios
		pn.atual = pn.santuarios[0][0]
		add_child(pn)
		await quadros(2)
		var achou := []
		pn._vai("viajar")
		for it in pn.lista.itens:
			achou.append(str(it[0]).trim_prefix("ir_"))
		pn._vai("regioes")
		var cabe: bool = pn.lista.position.y + pn.lista.itens.size() * pn.lista.passo_y <= 484
		for rg in pn.lista.itens.filter(func(x): return str(x[0]).begins_with("reg_")).map(func(x): return x[0]):
			pn._vai(rg)
			cabe = cabe and pn.lista.position.y + pn.lista.itens.size() * pn.lista.passo_y <= 484
			for it in pn.lista.itens:
				achou.append(str(it[0]).get_slice(":", 1))
		ok(todos.all(func(x): return x in achou) and cabe, "de %s se viaja aos %d santuarios, menu dentro da moldura" % [daqui, todos.size()])
		pn.queue_free()

## Arquivo salvo antes de o mapa crescer: a essencia caida continua no mesmo lugar do parque, e so muda uma vez.
func caso_antigo() -> void:
	Jogo.teste = false
	Jogo.espaco = 14
	Jogo.novo()
	Jogo.dados.versao = 1
	Jogo.dados.perdida = {"n": 50, "x": 158 * 32, "y": 23 * 32}
	Jogo.salva()
	ok(Jogo.carrega(14) and int(Jogo.dados.perdida.x) == 246 * 32, "essencia caida perto da clareira segue perto da clareira (x=%d)" % (Jogo.dados.perdida.x / 32))
	Jogo.salva()
	Jogo.carrega(14)
	ok(int(Jogo.dados.perdida.x) == 246 * 32, "nao anda de novo na segunda vez")
	Jogo.apaga(14)
	Jogo.teste = true

# ================================================ fases 2 a 5
const PODERES := ["passo", "furia", "chama", "aguas", "reflexo"]
const PECAS := ["elmo", "ombreiras", "bracadeiras", "mascara", "luvas"]
const NIVEIS := {"mindu": 4, "ducke": 9, "distrito": 12, "porto": 14, "ponta": 15}

func arg(i: int, padrao := "") -> String:
	var a := OS.get_cmdline_user_args()
	return a[i] if a.size() > i and not a[i].begins_with("fotos=") else padrao

## Abre uma regiao como quem chegou jogando: poderes e armadura das anteriores, nivel provavel.
func abre_fase(r: String, op := {}) -> void:
	var i := int(Jogo.regioes().ordem.find(r))
	var n := int(NIVEIS[r])
	var k := int((n - 1) / 3.0)
	var base := {"mapa": r, "poderes": PODERES.slice(0, i), "armadura": PECAS.slice(0, i), "nivel": n, "atributos": {"vitalidade": k + 1, "forca": k, "resistencia": k, "espirito": n - 1 - 3 * k - 1}}
	base.merge(op, true)
	Jogo.novo()
	for q in Jogo.regioes().ordem:
		Jogo.marca("taina_" + q)
	Jogo.marca("taina_inicio")
	for q in Jogo.regioes().ordem.slice(0, i):
		Jogo.marca(Jogo.regioes()[q].chefe)
	for q in base:
		Jogo.dados[q] = base[q]
	if is_instance_valid(mapa):      # um mapa por vez, como no jogo
		mapa.queue_free()
		await quadros(3)
	mapa = Mapa.new()
	add_child(mapa)
	u = mapa.uira
	u.vida_mudou.connect(func(): print("  info vida %.0f em x=%.1f y=%.1f %s t=%.1f perto %s" % [u.vida, u.position.x / 32, u.position.y / 32, u.estado, mapa.relogio, mapa.inimigos.get_children().filter(func(i): return i is Inimigo and i.position.distance_to(u.position) < 260).map(func(i): return "%s:%s@%.0f" % [i.especie, i.estado, i.position.distance_to(u.position)])]) if OS.has_environment("VIDA") else null)
	await quadros(5)

## Passeio de fotos por toda a regiao: um retrato a cada trecho, com tudo no lugar.
func caso_passeio() -> void:
	var r := arg(1, "ducke")
	await abre_fase(r)
	u.invul = 1e9
	var n := 0
	var pts := []
	for s in mapa.m.santuarios:
		pts.append([s[1], s[2]])
	for i in mapa.m.inimigos:
		if i[0] not in ["piranha", "enguia"]:
			pts.append([i[1] - 3, i[2]])
	for o in mapa.m.objetos:
		if o.t in ["npc", "portal", "quebra", "braseiro", "placa_eco", "espelho", "movel", "boia", "prensa", "agua", "falso", "oculta", "raio"]:
			pts.append([o.x - 2, o.y])
	pts.sort_custom(func(a, b): return a[0] < b[0])
	var ult := Vector2(-99, 0)
	for p in pts:
		if Vector2(p[0], p[1]).distance_to(ult) < 11.0:
			continue
		ult = Vector2(p[0], p[1])
		poe(p[0], p[1])
		u.invul = 1e9
		await quadros(34)
		await foto("%s_%02d_%d_%d" % [r, n, p[0], p[1]])
		n += 1
	ok(n > 10, "%d fotos de %s" % [n, r])

## Golpe do chefe prestes a acertar?
func _perigo(c: Chefe) -> bool:
	var dx := absf(c.global_position.x - u.global_position.x)
	var k := c.rapido()
	for p in mapa.get_children():
		if p is Projetil and not p.do_uira and not p.falso:
			var q: Projetil = p
			var px := q.position.x - u.position.x
			match q.tipo:
				"coluna", "raiz":
					if q.t > q.espera - 0.12 and q.t < q.espera + q.dur and absf(px) < q.caixa.size.x * 0.5 + 24: return true
				"bola":
					if (q.position + q.vel * 0.13).distance_to(u.centro()) < 62: return true
				"onda":
					if absf(px + q.vel.x * 0.12) < 62: return true
				"bicho":
					if q.t > q.espera and absf(px + q.vel.x * 0.12) < 66: return true
		elif p is Chefe and p.clone and p.estado in ["chute", "garras"] and p.te > 0.4 * k and absf(p.global_position.x - u.global_position.x) < 190:
			return true
	match c.estado:
		"esmaga": return c.te > 0.9 * k - 0.1 and c.te < 0.9 * k + 0.2 and dx < 260
		"duplo": return (absf(c.te - 0.6 * k) < 0.1 or absf(c.te - 1.02 * k) < 0.1) and dx < 280
		"agarrao": return c.te > 0.85 * k - 0.08 and c.te < 0.85 * k + 0.2 and dx < 260
		"investida": return c.te > 0.5 and dx < 200
		"salto": return c.passo == 1 and c.velocity.y > 250 and dx < 150
		"serpenteia": return c.passo == 2 and dx < 170
		"explosao": return c.passo == 1 and c.te > 1.08 and c.te < 1.3 and dx < 230
		"mergulho": return c.passo == 2 and dx < 200
		"cauda": return c.te > 0.55 * k - 0.08 and dx < 230
		"bote": return c.passo == 2 and dx < 130
		"rodopio": return c.te > 0.45 and c.te < 1.4 and dx < 150
		"fundo": return c.passo == 4 and dx < 150
		"canto": return c.te > 1.78 and c.te < 2.0 and dx < 440
		"chute": return c.passo == 1 and c.te > 0.5 * k - 0.08 and c.te < 0.5 * k + 0.25 and dx < 230
		"engano": return c.passo == 2 and c.te > 0.34 and dx < 230
		"garras": return c.passo == 1 and (absf(c.te - 0.62 * k) < 0.1 or absf(c.te - 1.08 * k) < 0.1) and dx < 230
	return false

## Ha onde pisar em x (piso, tabua ou barco), ate 2 tiles abaixo?
func _piso_em(x: float) -> bool:
	var q := PhysicsRayQueryParameters2D.create(Vector2(x, u.global_position.y - 26.0), Vector2(x, u.global_position.y + 58.0), Combate.C_TERRENO | Combate.C_PLATAFORMA)
	return not u.get_world_2d().direct_space_state.intersect_ray(q).is_empty()

## Um passo do robo nas arenas com agua: anda, pula os vaos e sai da agua pulando. Devolve true se cuidou deste quadro.
func _passo_rio(s: float) -> bool:
	if u.estado == "nada":
		vai_dir(s)
		ap("cima")
		await toque("pular", 14)
		ap("cima", false)
		return true
	if s == 0.0 or _piso_em(u.global_position.x + s * 40.0) or not u.is_on_floor():
		vai_dir(s)
		await quadros(1)
		return true
	vai_dir(s)
	ap("pular")
	await quadros(16)
	ap("pular", false)
	return true

## Luta completa com o chefe de qualquer regiao: chefao <regiao> [semente]
func caso_chefao() -> void:
	var r := arg(1, "ducke")
	seed(int(arg(2, "11")))
	var ult: String = {"mindu": "clareira", "ducke": "ducke_fera", "distrito": "distrito_forja", "porto": "porto_abismo", "ponta": "ponta_baile"}[r]
	await abre_fase(r, {"santuario": ult, "santuarios": [ult]})
	var c := mapa.chefe
	var bid := mapa.bid
	vai_dir(1)
	for i in 900:
		await quadros(1)
		if i % 90 == 89 and not mapa.na_arena:      # na primeira cena do processo o comando as vezes se perde
			vai_dir(0)
			await quadros(2)
			vai_dir(1)
		if mapa.na_arena:
			break
	vai_dir(0)
	ok(mapa.na_arena, "entra na arena")
	await quadros(80)
	await foto(r + "_0dialogo")
	for i in 300:
		if c.estado not in ["espera", "transforma"]:
			break
		await toque("confirmar", 2)
		await quadros(6)
	ok(c.estado == "pensa", "luta comeca (%s)" % c.estado)
	if OS.has_environment("PORTAO"):      # mede o corpo do chefe e das copias contra o portao durante a luta inteira
		_olho([])
		olho.rotulo = "luta"
	var est := {}
	var n := 0
	var antes := u.vida
	var dores := {}
	while n < 15000 and c.estado not in ["purifica", "livre"] and u.estado != "morto":
		n += 1
		if u.vida < antes:
			dores[c.estado] = dores.get(c.estado, 0.0) + antes - u.vida
		antes = u.vida
		if OS.has_environment("FORTE"):
			u.vida = Jogo.vida_max()
		var ch: String = "%d_%s%d" % [c.fase, c.estado, c.passo]
		if not est.has(ch) and c.te > 0.12:
			est[ch] = true
			await foto(r + "_" + ch + "a")
			if pasta != "":
				await quadros(20)
				await foto(r + "_" + ch + "b")
		if mapa.ocupado:
			vai_dir(0)
			await toque("confirmar", 2)
			await quadros(6)
			continue
		if u.estado == "preso":
			await toque("leve", 2)
			continue
		var dx := c.global_position.x - u.global_position.x
		var agua := r in ["porto", "ponta"]
		if agua and u.estado == "nada":
			await _passo_rio(signf(dx) if absf(dx) > 90.0 else -signf(dx))
			continue
		if _perigo(c) and u.estado in ["livre", "golpe"] and u.folego > 0:
			vai_dir(signf(dx) if dx != 0 else 1.0)
			await toque("esquivar", 2)
			await quadros(3)
		elif u.vida < Jogo.vida_max() * 0.45 and Jogo.dados.frascos > 0 and (c.estado in ["cansa", "tonto", "cansa_curto"] or absf(dx) > 260) and u.estado == "livre" and u.no_chao:
			vai_dir(0)
			await toque("curar", 2)
		elif c.estado in ["cansa", "cansa_curto", "tonto", "pensa", "canto"] and absf(c.global_position.y - u.global_position.y) < 130:
			if absf(dx) > 100:
				if agua:
					await _passo_rio(signf(dx))
				else:
					vai_dir(signf(dx))
					await quadros(1)
			elif u.folego > 30:
				if u.lado != signf(dx):
					vai_dir(signf(dx))
					await quadros(2)
				vai_dir(0)
				await toque("leve", 2)
				await quadros(3)
			else:
				vai_dir(0)
				await quadros(1)
		else:
			vai_dir(0)
			await quadros(1)
	vai_dir(0)
	print("  info luta %.0f s, vida %.0f/%.0f, chefe %.0f/%.0f fase %d, frascos %d, dores %s" % [n / 60.0, u.vida, Jogo.vida_max(), c.vida, c.vida_total, c.fase, Jogo.dados.frascos, dores])
	if olho != null:
		var foras: Array = olho.resumo("alem", "alem_px")
		for q in foras: print("  info alem do portao %.1f px %s %d/%d %s" % [q[0], q[1], q[2], q[3], q[4] if q.size() > 4 else ""])
		ok(foras.is_empty(), "nenhum corpo do lado de fora do portao")
		olho.ligado = false
	ok(c.estado in ["purifica", "livre"], "robo vence " + bid)
	if u.estado == "morto" or c.estado not in ["purifica", "livre"]:
		return
	await quadros(70)
	await foto(r + "_9purifica")
	for i in 700:
		if not mapa.ocupado and not mapa.na_arena:
			break
		await toque("confirmar", 2)
		await quadros(8)
		if i == 30:
			await foto(r + "_9depois")
	ok(Jogo.tem_poder(mapa.reg.poder), "ganha " + mapa.reg.poder)
	ok(not mapa.ocupado and mapa.portoes.is_empty(), "arena abre")
	await _saida(r)

## Da arena ate o portal, usando o poder recem ganho.
func _saida(r: String) -> void:
	var a := float(mapa.m.arena[1])
	match r:
		"mindu":
			ok(await anda_ate(297, false, 1500), "vai ate a barreira")
			vai_dir(1)
			await quadros(4)
			await toque("passo", 2)
			await quadros(40)
			vai_dir(0)
			ok(u.position.x > 300 * 32, "atravessa a barreira com o Passo (x=%.1f)" % (u.position.x / 32))
		"ducke":
			ok(await anda_ate(290, false, 1500), "chega a muralha")
			vai_dir(1)
			await quadros(3)
			vai_dir(0)
			ap("pesado")
			await quadros(100)
			ap("pesado", false)
			await quadros(60)
			ok(Jogo.feito("ducke_muralha"), "a Furia derruba a muralha")
		"distrito":
			ok(await anda_ate(317, false, 1500), "chega ao braseiro")
			vai_dir(1)
			await quadros(3)
			vai_dir(0)
			await toque("poder")
			await quadros(100)
			ok(Jogo.feito("distrito_fogo"), "a Chama acende o braseiro")
		"porto":
			for i in 900:      # do rio ate o deque da saida
				if u.position.x > (a - 3.0) * 32.0 and u.is_on_floor():
					break
				await _passo_rio(1.0)
			ok(await anda_ate(321, false, 1500), "chega ao fosso")
			vai_dir(1)
			await quadros(120)
			await foto("porto_nado")
			ok(u.estado == "nada", "nada no fosso (%s)" % u.estado)
			for i in 900:
				ap("cima")
				if u.position.x > 338 * 32 and u.estado == "nada":
					await toque("pular", 20)
				await quadros(1)
				if u.position.x > 339.5 * 32 and u.no_chao:
					break
			ap("cima", false)
			vai_dir(0)
		"ponta":
			ok(await anda_ate(328, false, 1500), "chega a placa")
			await toque("poder")
			await quadros(50)
			await foto("ponta_eco")
			vai_dir(1)
			await quadros(130)
	await foto(r + "_saida")
	var bx := 0.0
	for o in mapa.m.objetos:
		if o.t == "bau" and o.x > a:
			bx = o.x
	ok(await anda_ate(bx, false, 1500), "chega ao bau da armadura")
	await toque("interagir")
	await quadros(60)
	await foto(r + "_peca")
	await fecha_dialogos()
	var i := int(Jogo.regioes().ordem.find(r))
	ok(Jogo.tem_peca(PECAS[i]), "veste " + PECAS[i])
	var foi := [""]
	mapa.sair.connect(func(p): foi[0] = p)
	ok(await anda_ate(mapa.m.objetos.filter(func(o): return o.t == "portal")[0].x, false, 1200), "chega ao portal")
	await toque("interagir")
	for q in 300:
		if foi[0] != "": break
		await toque("confirmar", 2)
		await quadros(8)
	if i + 1 < Jogo.regioes().ordem.size():
		ok(foi[0] == "mapa" and Jogo.dados.mapa == Jogo.regioes().ordem[i + 1], "a regiao seguinte comeca na mesma hora")
	else:
		ok(foi[0] == "fim", "fim da ultima regiao")

# ------------------------------------------------ percurso: atravessa a regiao inteira, trecho a trecho
func _obj(t: String, x: float) -> Objeto:
	for o in mapa.objetos.get_children():
		if o is Objeto and o.o.t == t and absf(float(o.o.x) - x) < 0.6:
			return o
	return null

## Pula e manobra no ar ate cair em cima de alvo (x em px por funcao, y do piso em blocos).
func salta_em(fx: Callable, fy: Callable, alcance := 215.0) -> bool:
	for tenta in 14:
		if u.estado == "morto":
			return false
		if absf(fx.call() - u.position.x) > alcance + 60 and tenta > 0 and u.no_chao:      # caiu e voltou para a margem
			return false
		for q in 420:      # espera ao alcance, sem cair
			if u.no_chao and u.estado == "livre" and absf(fx.call() - u.position.x) < alcance:
				break
			vai_dir(0)
			await quadros(1)
		vai_dir(signf(fx.call() - u.position.x))
		await quadros(3)
		ap("pular")
		for q in 90:
			var dx: float = fx.call() - u.position.x
			vai_dir(signf(dx) if absf(dx) > 10 else 0.0)
			await quadros(1)
			if q > 14 and u.no_chao:
				break
			if OS.has_environment("VIDA") and q % 12 == 0:
				print("  info t%d q%d x=%.1f y=%.1f v=%s %s vida %.0f alvo %.1f ponto %.1f" % [tenta, q, u.position.x / 32, u.position.y / 32, u.velocity, u.estado, u.vida, fx.call() / 32, u.seguro.x / 32])
		ap("pular", false)
		vai_dir(0)
		await quadros(6)
		if u.no_chao and absf(u.position.y - fy.call()) < 14 and absf(u.position.x - fx.call()) < 70:
			return true
	print("  info salto falhou em x=%.1f y=%.1f alvo %.1f" % [u.position.x / 32, u.position.y / 32, fx.call() / 32])
	return false

const TRECHOS := {
	"ducke": [["", 60], ["ducke_trilha", 72, ["racha", 81.2, "ducke_racha"], 104, 108, 120, 130, 140, 160, 168],
		["ducke_gruta", 181, ["p", 185, 23], ["p", 180.5, 20], ["p", 185, 17], ["p", 180.5, 14], ["p", 185, 11], ["p", 189, 8], 192, 199, 212, 221, 235, 243]],
	"distrito": [["", 60, 62], ["distrito_portao", 76.6, ["o", "movel", 79], ["p", 88, 25], ["o", "movel", 94], ["p", 99.4, 23], ["desce", 99.4], 105.5, ["prensa", 108], ["prensa", 114], ["prensa", 120], 125, 143, 155, 175, 206],
		["distrito_caldeira", 216.6, ["o", "movel", 219], ["jato", 230], ["p", 230.5, 25], ["o", "movel", 238], ["p", 244.5, 23], ["p", 242, 20], ["p", 247.5, 20], 252, 270]],
	"porto": [["", 48.8, ["o", "boia", 52], ["o", "boia", 58], ["p", 64.5, 26], 70], ["porto_cais", 83, 104.5, ["o", "boia", 108], ["o", "boia", 114], ["p", 121.5, 25], ["o", "boia", 126], ["o", "boia", 131], ["p", 139.5, 23], 140], ["porto_boca", 150, 153, ["mare", 154], ["p", 158.5, 28], ["p", 164.5, 27], ["p", 170.5, 28], ["p", 176.5, 28], ["p", 180, 26], 194],
		["porto_armazem", 202, 214, 230, 248.6, ["o", "boia", 252], ["o", "boia", 257], ["o", "boia", 262], ["p", 267.5, 26], 272]],
	"ponta": [["", 38, 46, 60, 72], ["ponta_orla", 88, ["espelho", 105], 110, ["espelho", 124], 138, 146, 152.6, ["p", 157.5, 25], ["p", 162.5, 24], ["p", 168.5, 25], ["p", 173.5, 26], 180, 194],
		["ponta_hotel", 202, 214, 228, 250, ["racha", 261.2, "ponta_racha"], 278]]}

func caso_percurso() -> void:
	var r := arg(1, "ducke")
	var t: Array = TRECHOS[r][int(arg(2, "0"))].duplicate()
	seed(int(arg(3, "11")))
	var s: String = t.pop_front()
	await abre_fase(r, {"santuario": s, "santuarios": [s] if s != "" else []})
	var i := 0
	var voltas := 0
	while i < t.size():
		var k = t[i]
		i += 1
		if u.vida < Jogo.vida_max() * 0.55 and Jogo.dados.frascos > 0 and u.no_chao and not (i > 1 and t[i - 2] is Array and k is Array):
			await toque("curar", 2)
			await quadros(80)
		var foi := true
		if k is Array:
			match k[0]:
				"p": foi = await salta_em(func(): return k[1] * 32.0, func(): return k[2] * 32.0)
				"o":
					var o := _obj(k[1], k[2])
					foi = await salta_em(func(): return o.plat.global_position.x + o.o.w * 16.0, func(): return o.plat.global_position.y, 205.0)
				"racha":
					await anda_ate(k[1], true, 1500)
					for q in 12:
						if Jogo.feito(k[2]):
							break
						vai_dir(1)
						await quadros(2)
						vai_dir(0)
						await toque("pesado", 3)
						await quadros(60)
					foi = Jogo.feito(k[2])
				"prensa":
					var o := _obj("prensa", k[1])
					await anda_ate(k[1] - 1.6, true, 900)
					for q in 500:
						if absf(fposmod(mapa.relogio + o.o.get("fase", 0.0), o.o.per) / o.o.per - 0.32) < 0.05:
							break
						if ameaca():
							await luta()
						await quadros(1)
					foi = await anda_ate(k[1] + 4.0, false, 300)
				"desce":
					ap("baixo")
					await toque("pular", 4)
					ap("baixo", false)
					await quadros(40)
				"jato":
					var o := _obj("jato", k[1])
					for q in 300:
						var f: float = fposmod(mapa.relogio + o.o.get("fase", 0.0), o.o.per)
						if f > o.o.on + 0.1 and f < o.o.on + 0.3:
							break
						await quadros(1)
				"mare":
					var o := _obj("agua", k[1])
					for q in 900:
						var f: float = fposmod(mapa.relogio, o.o.per) / o.o.per
						if f > 0.71 and f < 0.76:
							break
						await quadros(1)
				"espelho":
					foi = await anda_ate(k[1], true, 1500) or await anda_ate(k[1], false, 900)      # bicho no andar de baixo prende a briga: segue andando
					await toque("interagir")
					await quadros(70)
					foi = foi and u.position.distance_to(Vector2(k[1] * 32, u.position.y)) > 60
		else:
			foi = await anda_ate(k, true, 3600)
		(func(c, n): ok(c, n)).call(foi, "%s  (x=%.1f y=%.1f vida %.0f frascos %d)" % [k, u.position.x / 32, u.position.y / 32, u.vida, Jogo.dados.frascos])
		if not foi:
			if u.estado != "morto" and voltas < 4 and k is Array and k[0] in ["p", "o"]:      # caiu e foi devolvido: refaz a sequencia de saltos
				voltas += 1
				falhas -= 1
				await quadros(60)
				if u.vida < Jogo.vida_max() * 0.6:
					await toque("curar", 2)
					await quadros(90)
				i -= 1
				while i > 0 and t[i - 1] is Array and t[i - 1][0] in ["p", "o", "jato", "mare"]:
					i -= 1
				while i < t.size() - 1 and t[i] is Array and t[i][0] in ["p", "o", "jato", "mare"] and float(t[i][2] if t[i][0] == "o" else t[i][1]) < u.position.x / 32 + 1.0 and (t[i][0] != "mare" or u.position.x > 156 * 32):
					i += 1
				print("  info refaz a partir de %s" % [t[i]])
				continue
			await foto("%s_%s_falha" % [r, arg(2, "0")])
			return

## Quem so anda e aperta ataque, sem defender, esquivar nem curar: quantas lutas vence. teimoso <regiao> <semente inicial>
func caso_teimoso() -> void:
	var r := arg(1, "mindu")
	var s0 := int(arg(2, "500"))
	var v := 0
	var ls := []
	for sem in 4:
		seed(s0 + sem)
		await abre_fase(r)
		var st: Array = mapa.m.santuarios[-1]
		await abre_fase(r, {"santuario": st[0], "santuarios": [st[0]]})
		var c := mapa.chefe
		vai_dir(1)
		for i in 900:
			await quadros(1)
			if mapa.na_arena:
				break
		vai_dir(0)
		var n := 0
		while n < 9000 and c.estado not in ["purifica", "livre"] and u.estado != "morto":
			n += 1
			if mapa.ocupado:
				await toque("confirmar", 2)
				await quadros(5)
				continue
			var dx := c.global_position.x - u.global_position.x
			vai_dir(signf(dx) if absf(dx) > 95 or u.lado != signf(dx) else 0.0)
			if absf(dx) < 130 and n % 8 == 0:
				await toque("leve", 2)
			await quadros(1)
		vai_dir(0)
		v += 1 if c.estado in ["purifica", "livre"] else 0
		ls.append("%s vida %.0f chefe %.0f%%" % ["MORREU" if u.estado == "morto" else c.estado, u.vida, 100 * c.vida / c.vida_total])
		await quadros(150)
	print("  info so ataque em %s: %d de 4 %s" % [r, v, ls])
	ok(true, "mediu")

## Filme de um chefao: forca cada golpe e guarda um quadro a cada <passo>. filme <regiao> <golpe> [fase] [quadros] [passo]
func caso_filme() -> void:
	var r := arg(1, "distrito")
	var g := arg(2, "pensa")
	seed(5)
	await abre_fase(r)
	var st: Array = mapa.m.santuarios[-1]
	await abre_fase(r, {"santuario": st[0], "santuarios": [st[0]]})
	var c := mapa.chefe
	vai_dir(1)
	for i in 900:
		await quadros(1)
		if mapa.na_arena:
			break
	vai_dir(0)
	while c.estado in ["espera", "transforma"]:
		await toque("confirmar", 2)
		await quadros(6)
	if arg(3, "1") == "2":
		c.fase = 2
		c.comeca()
	await quadros(70)
	for i in 120:      # espera pisar no chao: golpe forcado no ar nao e golpe de verdade
		if c.flutua or c.is_on_floor():
			break
		await quadros(1)
	c.velocity = Vector2.ZERO
	c.fila = []
	c.passo = 0
	c.some(0.0)
	c.bateu = false
	c.muda(g)
	u.invul = 99.0
	var n := int(arg(4, "24"))
	for i in n:
		await foto("%s_%s%s_%02d" % [r, g, arg(3, "1"), i])
		await quadros(int(arg(5, "6")))
		u.invul = 99.0
	ok(true, "filme")

## Objetos vivos das arenas da Iara e do Boto: sino, vitoria-regia que protege da onda, lustre que cai e volta, copias sem reflexo.
func caso_arena_viva() -> void:
	for r in ["porto", "ponta"]:
		await abre_fase(r)
		var st: Array = mapa.m.santuarios[-1]
		await abre_fase(r, {"santuario": st[0], "santuarios": [st[0]]})
		var c := mapa.chefe
		vai_dir(1)
		for i in 900:
			await quadros(1)
			if mapa.na_arena:
				break
		vai_dir(0)
		for i in 400:
			if not mapa.ocupado and c.estado == "pensa":
				break
			await toque("confirmar", 2)
			await quadros(4)
		var a: AguaViva = c._agua()
		var objs := mapa.objetos.get_children()
		var piso: float = mapa.m.arena[2] * 32.0
		u.invul = 99.0
		var pe := a.nivel
		for q in 60:
			c.muda("espera")
			vai_dir(1 if q < 30 else -1)
			await quadros(1)
		vai_dir(0)
		var mexeu := 0.0
		for h in a.h:
			mexeu = maxf(mexeu, absf(h))
		ok(mexeu > 0.8, "%s: correr na agua faz onda (%.1f px)" % [r, mexeu])
		if r == "ponta":
			ok(u.estado != "nada" and u.vida > 0, "%s: agua rasa nao afoga nem poe a nadar (%s)" % [r, u.estado])
		else:      # rio fundo: quem cai sem a Bencao boia, consegue sair pulando e, se insistir, volta ao deque com um arranhao
			var seco := u.position
			var topo: float = c._topo(c._vaos()[0])
			u.position = Vector2(c._vaos()[0], topo + 36.0)
			u.velocity = Vector2.ZERO
			for q in 40:
				c.muda("espera")
				await quadros(1)
			ok(u.estado == "nada" and u.raso_so, "porto: cai no rio e boia (%s)" % u.estado)
			await toque("pular", 14)
			await quadros(4)
			ok(u.estado != "nada" and u.position.y < topo - 30.0, "porto: sai da agua pulando (%s)" % u.estado)
			u.invul = 0.0
			var v1 := u.vida
			for q in 700:
				c.muda("espera")
				await quadros(1)
				if u.vida < v1:
					break
			await quadros(30)
			ok(u.vida < v1 and u.vida > v1 - 12.0 and u.estado != "nada" and u.position.distance_to(seco) < 500.0, "porto: sem folego volta ao firme com pouco dano (%.0f -> %.0f, %s)" % [v1, u.vida, u.estado])
			u.invul = 99.0
		var reg: Objeto = objs.filter(func(o): return o.o.t == "regia" and o.global_position.x > mapa.m.arena[0] * 32.0)[0]
		u.position = Vector2(reg.plat.global_position.x + reg.o.w * 16, reg.plat.global_position.y - 60)
		u.velocity = Vector2.ZERO
		for q in 50:
			c.muda("espera")
			await quadros(1)
		ok(u.is_on_floor() and u.position.y < piso + 40.0 and u.estado != "nada", "%s: fica de pe na tabua (%.0f px acima do piso)" % [r, piso - u.position.y])
		u.invul = 0.0
		var vida := u.vida
		c.global_position.x = u.position.x + 330.0
		c.tiro("onda", Vector2(u.position.x + 220.0, piso), Vector2(-350, 0), 20.0, {"tam": 58.0, "dur": 2.2})
		var alto := 0.0
		for q in 70:
			c.muda("espera")
			await quadros(1)
			alto = maxf(alto, piso - u.position.y)
		ok(alto > 100.0 and u.vida == vida, "%s: a onda joga para o alto sem ferir (%.0f px, vida %.0f de %.0f)" % [r, alto, u.vida, vida])
		u.invul = 99.0
		if r == "porto":
			var s: Objeto = objs.filter(func(o): return o.o.t == "sino")[0]
			c.passo = 0
			c.muda("canto")
			u.position = Vector2(s.global_position.x - 30.0, piso - 30.0)
			u.velocity = Vector2.ZERO
			u.lado = 1.0
			await quadros(24)
			ap("pular")
			await quadros(10)
			await toque("leve", 2)
			ap("pular", false)
			await quadros(24)
			ok(s.espera > 0.0, "a lanca alcanca o sino num salto da tabua")
			ok(c.estado == "tonto", "o sino cala o canto (%s)" % c.estado)
			c.muda("pensa")
			s.recebe(1, 1, u)
			ok(c.estado == "pensa", "sino descansando nao funciona de novo")
			c.passo = 0
			c.fila = []
			c.muda("bote")
			var some_ := false
			var viu := false
			for q in 330:
				await quadros(1)
				some_ = some_ or c.area.collision_layer == 0
				viu = viu or c.global_position.y < piso - 20.0      # o arco passa por cima das tabuas
				if c.estado != "bote":
					break
			ok(some_ and viu and c.area.collision_layer != 0 and absf(c.spr.position.y) < 80.0, "mergulha, nada por baixo, salta e volta inteira (%s)" % c.estado)
		else:
			var l: Objeto = objs.filter(func(o): return o.o.t == "lustre")[1]
			c.muda("espera")
			c.global_position.x = l.global_position.x + 30.0
			c.estado = "cansa"
			c.te = 0.0
			var v0 := c.vida
			u.position = Vector2(l.global_position.x - 90.0, piso - 1)
			u.velocity = Vector2.ZERO
			u.lado = 1.0
			await quadros(10)
			ap("pular")
			await quadros(12)
			await toque("leve", 2)
			ap("pular", false)
			await quadros(50)
			ok(l.espera > 0.0, "a lanca alcanca o lustre num salto")
			ok(v0 - c.vida > 60.0, "o lustre fere o Boto (%.0f)" % (v0 - c.vida))
			for q in 1200:
				c.muda("espera")
				await quadros(1)
			ok(l.espera == 0.0 and l.queda == 0 and absf(l.spr.position.y - l.base.y) < 1.0 and l.spr.modulate.a > 0.95, "o lustre volta ao lugar")
			c.passo = 0
			c.fila = []
			c.muda("mascaras")
			await quadros(50)
			var cp := mapa.get_children().filter(func(n): return n is Chefe and n.clone)
			ok(cp.size() == 2 and cp.all(func(n): return n.z_index > 8) and c.z_index < 8, "copias ficam acima da agua: sem reflexo (%d)" % cp.size())
		await quadros(5)

## Quadros por segundo no meio da luta das arenas com agua viva.
func caso_fps_arena() -> void:
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	for r in ["porto", "ponta"]:
		await abre_fase(r)
		mapa.set_physics_process(false)
		poe(mapa.m.arena[0] + 14, mapa.m.arena[2])
		u.invul = 99
		mapa.chefe.fase = 2
		mapa.chefe.comeca()
		await quadros(60)
		var t0 := Time.get_ticks_usec()
		var q := 0
		while Time.get_ticks_usec() - t0 < 5000000:
			await get_tree().process_frame
			q += 1
		ok(q / 5.0 > 60, "%s: %.0f quadros/s na luta" % [r, q / 5.0])

## Custo de CPU por quadro em cada regiao (media de 300 quadros parado no ultimo santuario), por parte desligada.
func caso_custo() -> void:
	var r := arg(1, "porto")
	await abre_fase(r, {"santuario": mapa_ultimo(r), "santuarios": [mapa_ultimo(r)]})
	await quadros(90)
	var mede := func(nome: String):      # rode com --headless --fixed-fps 60: sem espera entre quadros, o tempo e so de CPU
		var t0 := Time.get_ticks_usec()
		await quadros(300)
		print("  info %-26s %.2f ms por quadro" % [nome, (Time.get_ticks_usec() - t0) / 300000.0])
	await mede.call("tudo")
	var grupos := {}
	for q in mapa.find_children("*", "", true, false):
		var k: String = q.get_script().resource_path.get_file() if q.get_script() else q.get_class()
		if not grupos.has(k):
			grupos[k] = []
		grupos[k].append(q)
	for k in grupos:
		var p := 0
		for q in grupos[k]:
			p += int(q.is_processing()) + int(q.is_physics_processing()) + int(q is CPUParticles2D) + int(q is PointLight2D)
		if p == 0:
			continue
		for q in grupos[k]:
			if is_instance_valid(q):
				q.set_process(false)
				q.set_physics_process(false)
				if q is CPUParticles2D or q is PointLight2D:
					q.visible = false
					if q is CPUParticles2D:
						q.set_process_internal(false)
						q.set_physics_process_internal(false)
		await mede.call("sem " + k + " (%d)" % grupos[k].size())
	mapa.visible = false
	await mede.call("mapa invisivel")

func mapa_ultimo(r: String) -> String:
	return Jogo.mapa_de(r).santuarios[-1][0]

## Tela de controles com teclas de verdade: troca, conflito, controle de videogame, cancelar, restaurar, dicas e gravacao.
func caso_controles() -> void:
	var guardado: Dictionary = Jogo.cfg.duplicate(true)
	Teclas.restaura()
	var o := Opcoes.new()
	o.position = Vector2(270, 262)
	add_child(o)
	await quadros(20)
	o.lista.i = 5
	await tecla(KEY_ENTER)
	var c: Controles = null
	for q in o.get_children():
		if q is Controles:
			c = q
	ok(c != null, "Opcoes abre Controles")
	c.col = 0
	c.i = 4
	await foto("ct1")
	await tecla(KEY_ENTER)
	ok(c.captando, "ENTER espera a tecla nova")
	await foto("ct2")
	await tecla(KEY_M)
	ok(Teclas.nome("pular") == "M" and not c.captando, "pular vira M (%s)" % Teclas.nome("pular"))
	var e := InputEventKey.new()
	e.physical_keycode = KEY_M
	e.pressed = true
	ok(InputMap.event_is_action(e, "pular"), "M pula de verdade")
	c.i = 6
	await quadros(20)
	await tecla(KEY_ENTER)
	await tecla(KEY_K)
	ok(Teclas.nome("leve") == "K" and Teclas.nomes("pesado", false) == ["MOUSE DIR."], "tecla repetida muda de dono: leve K, pesado %s" % [Teclas.nomes("pesado", false)])
	await foto("ct3")
	c.i = 2
	await quadros(20)
	await tecla(KEY_ENTER)
	await tecla(KEY_ESCAPE)
	ok(Teclas.nome("cima") == "W" and not c.captando and is_instance_valid(c), "ESC cancela so a troca")
	c.i = 9
	c.col = 1
	await quadros(20)
	await tecla(KEY_ENTER)
	var j := InputEventJoypadButton.new()
	j.button_index = JOY_BUTTON_Y
	j.pressed = true
	Input.parse_input_event(j)
	await quadros(20)
	ok(Teclas.nomes("esquivar", true) == ["Y"] and Teclas.nomes("pesado", true) == ["B"], "controle: esquivar Y, pesado fica com B")
	ok(Teclas.no_controle and Teclas.texto("{esquivar}") == "Y", "dica mostra o botao do controle")
	await tecla(KEY_F1)
	ok(Teclas.texto("{leve} {confirmar}") == "K ENTER", "dica volta para o teclado")
	for a in ["leve", "pular"]:
		c.i = 5
	c.col = 0
	await quadros(20)
	await tecla(KEY_ENTER)
	await tecla(KEY_V)
	ok(Teclas.nome("correr") == "V", "correr ganha tecla")
	for par in Teclas.ACOES:
		ok(not Teclas.nomes(par[0], false).is_empty(), "%s tem tecla" % par[0])
	Jogo.salva_cfg()
	Jogo.cfg.teclas = {}
	Jogo._le_cfg()
	Teclas.aplica()
	ok(Teclas.nome("pular") == "M", "troca continua depois de fechar o jogo")
	c.i = 5      # tomar a unica tecla de Pular deixaria Pular sem nada: a tela recusa
	c.col = 0
	Teclas.restaura()
	await quadros(20)
	await tecla(KEY_ENTER)
	await tecla(KEY_SPACE)
	ok(Teclas.nome("pular") == "ESPAÇO" and Teclas.nomes("correr", false).is_empty(), "nao deixa Pular sem tecla")
	var sorte := RandomNumberGenerator.new()
	sorte.seed = 3
	var vazias := {}
	for k in 400:
		if k % 20 == 0:
			Teclas.restaura()
		var a0: String = Teclas.ACOES[sorte.randi() % Teclas.ACOES.size()][0]
		var usadas: Array = []
		for par in Teclas.ACOES:
			usadas.append_array(Teclas.de(par[0]))
		var c0: String = usadas[sorte.randi() % usadas.size()]
		if Teclas.orfa(a0, c0) == "":
			Teclas.troca(a0, c0)
		for par in Teclas.ACOES:
			for pad in [false, true]:
				if Teclas.nomes(par[0], pad).is_empty() and not par[0] in ["correr", "andar"]:
					vazias[par[0]] = true
	ok(vazias.is_empty(), "400 trocas sorteadas: nenhuma acao sem tecla %s" % [vazias.keys()])
	Teclas.restaura()
	Teclas.troca("cima", "b0")      # Cima no botao A: nos menus A continua confirmando
	c.i = 4
	c.col = 1
	await quadros(20)
	await botao(JOY_BUTTON_A)
	ok(c.captando and c.i == 4, "com Cima no botao A, A ainda confirma")
	c.captando = false
	c.col = 0
	await quadros(20)
	await botao(JOY_BUTTON_A)
	await quadros(20)
	await botao(JOY_BUTTON_B)
	ok(not c.captando and o.get_children().has(c), "B cancela a espera na coluna do teclado")
	Teclas.troca("baixo", "k74")      # quem anda com J: a tecla move, ENTER continua confirmando
	Teclas.troca("cima", "k4194309")
	c.i = 4
	c.col = 0
	await quadros(20)
	await tecla(KEY_J)
	ok(c.i == 5 and not c.captando, "com Baixo no J, J desce e nao confirma")
	await quadros(20)
	await tecla(KEY_ENTER)
	ok(c.i == 5 and c.captando, "com Cima no ENTER, ENTER ainda confirma")
	c.captando = false
	Teclas.troca("pular", "k77")
	c.i = Teclas.ACOES.size()
	await quadros(20)
	await tecla(KEY_ENTER)
	ok(Teclas.nome("pular") == "ESPAÇO" and Teclas.nome("leve") == "J", "restaura o padrao")
	await tecla(KEY_ESCAPE)
	await quadros(10)
	ok(o.lista.visible, "ESC volta para Opcoes")
	o.queue_free()
	Jogo.cfg = guardado
	Jogo.salva_cfg()
	Teclas.aplica()

func botao(b: JoyButton) -> void:
	for p in [true, false]:
		var j := InputEventJoypadButton.new()
		j.button_index = b
		j.pressed = p
		Input.parse_input_event(j)
		await quadros(3)

# ------------------------------------------------ pes no chao, corpo no cenario (tests/detector.gd)
const Detector := preload("res://tests/detector.gd")
var olho: Node
func _olho(so := []) -> void:
	olho = Detector.new()
	olho.mapa = mapa
	olho.so = so
	add_child(olho)

## Imprime e julga. campo, medida, limite de quadros, titulo.
func _julga(nome: String) -> void:
	olho.grava("user://%s.json" % nome)
	print("  info %d combinacoes medidas" % olho.dados.size())
	for j in [["flut", "flut_px", "no piso, com os pes desenhados > 3 px acima dele"], ["sola", "sola_px", "no piso so pela ponta, com a sola > 5 px acima dele"], ["afun", "afun_px", "afundado > 3 px no piso"], ["ar", "ar_px", "no ar em animacao de chao"], ["beira", "beira_f", "mais da metade dos pes sem piso desenhado"], ["fora", "fora_px", "chefe por cima do portao"], ["alem", "alem_px", "chefe do lado de fora do portao"], ["topo", "topo_px", "chefe cortado pelo alto da tela"], ["sumido", "tela_px", "chefe inteiro fora da tela"], ["parede", "parede_px", "dentro da parede"], ["desliza", "desliza_px", "pes patinando"]]:
		var l: Array = olho.resumo(j[0], j[1])
		if nome.begins_with("chao_uira"):      # sair andando de uma beirada, ou o instante em que ela se ajeita, nao e flutuar: conta o que dura
			l = l.filter(func(q): return q[2] > q[3] * 0.25 and (j[0] != "beira" or q[0] < 0.35) and not "|livre|anda" in q[1])
		for i in mini(l.size(), int(OS.get_environment("LINHAS")) if OS.has_environment("LINHAS") else 14):
			print("  info %-8s %6.1f  %-46s %4d/%-5d %s" % [j[0], l[i][0], l[i][1], l[i][2], l[i][3], l[i][4]])
		if not j[0] in ["fora", "sumido", "topo"]:      # so para informar: cobrir a face de dentro do portao e pular alto sao de proposito
			ok(l.is_empty(), "%s: %d casos de %s" % [nome, l.size(), j[2]])

## Bichos de uma regiao: patrulha no lugar deles, depois perseguicao e golpes com Uira de cada lado, dor, tontura e morte. chao_bichos <regiao>
func caso_chao_bichos() -> void:
	var r := arg(1, "mindu")
	await abre_fase(r)
	u.travado = true
	u.invul = 1e9
	if arg(2) != "":      # uma parte dos bichos por vez, para rodar em paralelo: chao_bichos <regiao> <parte 0..5>
		var todos := mapa.inimigos.get_children()
		for i in todos.size():
			if i % 6 != int(arg(2)):
				todos[i].free()
	_olho()
	olho.rotulo = "patrulha"
	await quadros(900)
	for i in mapa.inimigos.get_children():
		if not is_instance_valid(i) or i.c.get("agua", false):
			continue
		var b: Inimigo = i
		olho.so = [b, u]
		var cx: float = b.casa.x
		for s in [-1.0, 1.0]:
			olho.rotulo = "caca%+d" % s
			for alc in [150.0, 40.0]:
				if not is_instance_valid(b) or b.estado == "morto":
					break
				var x: float = b.global_position.x + s * alc
				var y: float = mapa.chao_abaixo(x, b.global_position.y - 70.0)
				if is_inf(y) or mapa.solido(int(x / 32), int((y - 20) / 32)):
					continue
				u.global_position = Vector2(x, y - 1)
				u.velocity = Vector2.ZERO
				for k in 200:
					u.invul = 9.0
					u.vida = 100.0
					await quadros(1)
					if not is_instance_valid(b):
						break
		olho.rotulo = "apanha"
		if is_instance_valid(b) and b.estado != "morto":
			b.recebe(1.0, 0.0, u)
			await quadros(16)
		if is_instance_valid(b) and b.estado != "morto":
			b.recebe(1.0, 9999.0, u)
			await quadros(60)
		if is_instance_valid(b) and b.estado != "morto":
			b.recebe(99999.0, 0.0, u)
			await quadros(50)
	_julga("chao_bichos_" + r)

const GOLPES_CHEFE := {
	"curupira": ["investida", "corte", "salto", "raizes", "assobio", "brasas", "pegadas", "recua", "clones", "costas"],
	"mapinguari": ["esmaga", "investida", "duplo", "rugido", "salto", "agarrao", "chega", "pisao"],
	"boitata": ["rajada", "bote", "serpenteia", "explosao", "brasas", "enterra"],
	"iara": ["ondas", "bolhas", "canto", "invoca", "correntes", "mergulho", "fundo", "cauda", "afasta", "repuxo", "bote", "rabada", "nada", "encosta"],
	"boto1": ["chute", "mascaras", "cartas", "engano", "rodopio", "troca"],
	"boto2": ["garras", "investida", "mascaras", "salto", "troca", "cartas", "fundo"]}

func _na_arena(r: String) -> Chefe:
	await abre_fase(r)
	var st: Array = mapa.m.santuarios[-1]
	await abre_fase(r, {"santuario": st[0], "santuarios": [st[0]]})
	poe(mapa.m.arena[0] + 5.2, mapa.m.arena[2])
	for i in 60:
		await quadros(1)
		if mapa.na_arena:
			break
	while mapa.chefe.estado in ["espera", "transforma"]:
		await toque("confirmar", 2)
		await quadros(6)
	return mapa.chefe

func _coloca(c: Chefe, x: float) -> void:
	if c is Boto and c.fase == 2 and c.spr.sprite_frames.has_animation("reverencia"):      # a purificacao forcada devolveu a forma humana
		c.comeca()
	c.limpa_clones()
	c.some(0.0)
	c.spr.position.y = 0.0
	if c is Iara:      # ela so existe dentro do rio
		for n in mapa.objetos.get_children():
			if n is Objeto and n.o.t == "agua" and n.o.get("id", "") == "arena":
				x = clampf(x, n.global_position.x + 70.0, n.global_position.x + n.o.w * 32.0 - 70.0)
	c.fila = []
	c.passo = 0
	c.postura = 0.0
	c.cerco = 0
	c.vida = c.vida_total * (1.0 if c.fase == 1 else 0.5)
	c.area.collision_layer = Combate.C_FERIDO_INIMIGO
	c.velocity = Vector2.ZERO
	if c is Boitata:
		c.corpo.g = Vector3(clampf(x, c.esq + 230, c.dir - 230), 0, 0)
		c.corpo.enrola()
		c.h = c.corpo.g + Vector3(-30, 150, 0)
		c.hv = Vector3.ZERO
	else:
		c.muda("pensa")
		c.global_position = Vector2(clampf(x, c.esq + 40, c.dir - 40), c.chao_y - (46.0 if c.flutua else 0.5))
		c.reset_physics_interpolation()

func _uira_em(x: float) -> void:
	u.global_position = Vector2(clampf(x, mapa.chefe.esq + 32, mapa.chefe.dir - 32), mapa.chefe.chao_y - 0.5)
	u.velocity = Vector2.ZERO
	u.muda("livre")
	u.reset_physics_interpolation()

## Todos os golpes de um chefe, das duas fases, dos cantos e do centro, com Uira perto e longe; depois cada um interrompido no ar. chao_chefe <regiao> [fase] [golpe]
func caso_chao_chefe() -> void:
	var r := arg(1, "mindu")
	seed(5)
	var c: Chefe = await _na_arena(r)
	limpa()
	_olho([])
	for fase in ([int(arg(2))] if arg(2, "0") != "0" else [1, 2]):
		if fase == 2:
			c.fase = 2
			c.comeca()
			await quadros(30)
		var gs: Array = GOLPES_CHEFE[mapa.bid + (str(fase) if mapa.bid == "boto" else "")]
		if arg(3) != "":
			gs = [arg(3)]
		gs = gs.filter(func(g): return c.has_method("_e_" + g))
		for g in gs:
			for onde in [["esq", c.esq + 40.0], ["meio", (c.esq + c.dir) * 0.5], ["dir", c.dir - 40.0]]:
				for dist in [-600.0, -110.0, 110.0, 600.0]:
					var ux: float = onde[1] + dist
					if ux < c.esq + 20 or ux > c.dir - 20:
						continue
					olho.ligado = false
					_coloca(c, onde[1])
					_uira_em(ux)
					mapa.cam.position.x = clampf(ux, c.esq + 450, c.dir - 450)
					await quadros(20)
					_coloca(c, onde[1])
					_uira_em(ux)
					olho.ligado = true
					olho.rotulo = "%s f%d %s uira%+d" % [g, fase, onde[0], dist]
					c.fila = ["cansa_curto"]
					c._olha()
					c.muda(g)
					for k in 480:
						u.vida = 100.0
						if k % 2 == 0 and dist == 600.0: u.invul = 9.0
						await quadros(1)
						if c.estado == "pensa" and k > 5:
							break
					u.invul = 0.0
		if c is Boitata or c is Iara:
			continue
		# interrompido no ar: tontura (postura quebrada ou lustre), troca de fase, morte
		for g in gs:
			for q in ["tonto", "transforma", "purifica"]:
				for quando in [0.12, 0.3, 0.5]:
					olho.ligado = false
					_coloca(c, (c.esq + c.dir) * 0.5)
					_uira_em(c.global_position.x + 300.0)
					await quadros(4)
					olho.ligado = true
					olho.rotulo = "%s f%d interrompido por %s" % [g, fase, q]
					c.fila = ["cansa_curto"]
					c.muda(g)
					var voo := 0.0
					for k in 240:
						u.invul = 9.0
						await quadros(1)
						if not c.is_on_floor() or c.spr.position.y < -4.0:
							voo += 1.0 / 60.0
						if voo >= quando or c.estado == "pensa":
							break
					if voo < quando:
						break
					if q == "tonto": c._postura(9999.0)
					else:
						c.fila.clear()
						c.muda(q)
					await quadros(60)
	_julga("chao_chefe_" + r)

## Uira em piso, tabua, laje e nas beiras, em cada acao. chao_uira <regiao>
func caso_chao_uira() -> void:
	var r := arg(1, "mindu")
	await abre_fase(r, {"poderes": PODERES.duplicate(), "armadura": PECAS.duplicate()})
	limpa()
	_olho([u])
	var ps := []
	for p in mapa.m.plataformas.slice(0, 4):
		ps.append(["tabua", p[0], p[1], p[2]])
	var achou := 0
	for y in range(6, int(mapa.m.altura) - 2):      # lajes: topo de pedra com vao dos dois lados
		for x in range(4, int(mapa.m.largura) - 12):
			if achou < 4 and mapa.solido(x, y) and not mapa.solido(x, y - 1) and not mapa.solido(x - 1, y) and not mapa.solido(x - 1, y - 1) and not mapa.solido(x, y - 3) and not mapa.solido(x - 1, y - 3):
				var w := 1
				while mapa.solido(x + w, y) and not mapa.solido(x + w, y - 1):
					w += 1
				if w >= 2 and w < 12 and not mapa.solido(x + w, y - 1):
					ps.append(["laje", x, y, w])
					achou += 1
	for o in mapa.objetos.get_children():
		if o is Objeto and o.plat and ps.size() < 14:
			ps.append([o.o.t, o.o.x, o.o.y, o.o.w, o])
	ps.append(["piso", mapa.m.inicio[0], mapa.m.inicio[1], 3])
	if arg(2) != "":      # um quarto dos lugares por vez, para rodar em paralelo
		var todos := ps
		ps = range(todos.size()).filter(func(i): return i % 8 == int(arg(2))).map(func(i): return todos[i])
	for p in ps:
		for lugar in [["meio", p[3] * 16.0], ["beira_d+4", p[3] * 32.0 + 4], ["beira_d+11", p[3] * 32.0 + 11], ["beira_e-4", -4.0], ["beira_e-11", -11.0]]:
			if p[0] == "piso" and lugar[0] != "meio":
				continue
			var fx: float = p[1] * 32.0 + lugar[1]
			if mapa.solido(floori((fx - 13.0) / 32.0), int(p[2]) - 1) or mapa.solido(floori((fx + 13.0) / 32.0), int(p[2]) - 1) or mapa.solido(floori(fx / 32.0), int(p[2]) - 3):
				continue      # a tabua encosta na pedra: nao ha beira ali
			for l in [1.0, -1.0]:
				for ac in ["nada", "leve", "pesado", "defender", "curar", "poder", "dor", "quebrado", "morto", "anda", "anda_guarda"]:
					olho.ligado = false
					var bx: float = p[4].plat.global_position.x if p.size() > 4 else p[1] * 32.0
					var by: float = p[4].plat.global_position.y if p.size() > 4 else p[2] * 32.0
					u.muda("livre")
					u.lado = l
					u.global_position = Vector2(bx + lugar[1], by - 1.0)
					u.velocity = Vector2.ZERO
					u.invul = 0.0
					u.vida = 100.0 if ac != "curar" else 60.0
					u.folego = 100.0; u.energia = 100.0
					Jogo.dados.frascos = 3
					olho.rotulo = "%s %s l%+d %s" % [p[0], lugar[0], l, ac]
					await quadros(2 if ac == "nada" else 24)      # chegou ali e parou: ela se ajeita na beira antes de agir
					olho.ligado = true
					match ac:
						"leve", "pesado", "curar", "poder": await toque(ac, 3)
						"defender": ap("defender")
						"dor": u.muda("dor")
						"quebrado": u.muda("quebrado")
						"morto": u.muda("morto")
						"anda": ap("direita" if l > 0 else "esquerda")
						"anda_guarda":
							ap("defender")
							ap("direita" if l > 0 else "esquerda")
					await quadros(34)
					for q in ["defender", "direita", "esquerda"]: ap(q, false)
	# pulo, queda, esquiva, corrida no piso
	olho.rotulo = "livre"
	poe(mapa.m.inicio[0], mapa.m.inicio[1])
	corre = true
	for l in [1, -1]:
		vai_dir(l)
		await quadros(50)
		await toque("pular", 12)
		await quadros(50)
		await toque("esquivar", 3)
		await quadros(40)
		vai_dir(0)
		await quadros(20)
	u.recebe_golpe(1.0, mapa.inimigos if false else mapa.taina, {})
	await quadros(40)
	_julga("chao_uira_" + r)

## Fotos de prova. chao_foto <regiao> <golpe> <fase> <x do chefe> <distancia de Uira> <quadros ate a foto> [n] [passo] [interrompe]
func caso_chao_foto() -> void:
	var r := arg(1, "ducke")
	seed(5)
	var c: Chefe = await _na_arena(r)
	if arg(3, "1") == "2":
		c.fase = 2
		c.comeca()
	await quadros(30)
	var x: float = {"esq": c.esq + 40.0, "meio": (c.esq + c.dir) * 0.5, "dir": c.dir - 40.0}[arg(4, "meio")]
	_coloca(c, x)
	_uira_em(x + float(arg(5, "110")))
	mapa.cam.position.x = clampf(u.position.x, c.esq + 450, c.dir - 450)
	await quadros(20)
	_coloca(c, x)
	_uira_em(x + float(arg(5, "110")))
	c.fila = ["cansa_curto"]
	c._olha()
	c.muda(arg(2, "esmaga"))
	u.invul = 99.0
	await quadros(int(arg(6, "0")))
	if arg(9) == "tonto": c._postura(9999.0)
	elif arg(9) != "": c.muda(arg(9))
	for i in int(arg(7, "6")):
		u.invul = 99.0
		await foto("%s_%s%s_%s%s_%02d" % [r, arg(2), arg(3), arg(4), arg(9), i])
		await quadros(int(arg(8, "6")))

## Prova de beira, degrau e bicho: chao_foto_em <regiao> <x> <y> <lado> <acao: nada|leve|defender|anda|dor|quebrado> <quadros> [bicho: indice em m.inimigos]
func caso_chao_foto_em() -> void:
	var r := arg(1, "mindu")
	await abre_fase(r)
	var b: Inimigo = mapa.inimigos.get_child(int(arg(7))) if arg(7) != "" else null
	for i in mapa.inimigos.get_children():
		if i != b: i.queue_free()
	mapa.hud.visible = false
	poe(float(arg(2)), float(arg(3)))
	u.lado = float(arg(4, "1"))
	mapa.cam.zoom = Vector2(2, 2)
	await quadros(25)
	var ac := arg(5, "nada")
	if ac in ["dor", "quebrado"]: u.muda(ac)
	elif ac == "anda": vai_dir(u.lado)
	elif ac != "nada": ap(ac)
	for k in 4:
		u.invul = 9.0
		await quadros(int(arg(6, "6")))
		mapa.cam.position = (b.position if b and is_instance_valid(b) else u.position) + Vector2(0, -50)
		mapa.cam.reset_physics_interpolation()
		await foto("em_%s_%s_%s_%s%s_%d" % [r, arg(2), arg(4), ac, arg(7), k])


## Cair em cada fosso do salao do Boto, com a Bencao das Aguas, e sair pelos dois lados.
func caso_fosso() -> void:
	var f := {"taina_inicio": true}
	for q in Jogo.regioes().ordem:
		f["taina_" + q] = true
		f[Jogo.regioes()[q].chefe] = true
	await abre_fase("ponta", {"santuario": "ponta_baile", "santuarios": ["ponta_baile"], "feitos": f})
	limpa()
	for x in [299.5, 301.5, 310.5, 312.5]:
		for s in [-1.0, 1.0]:
			poe(x, 29.5)
			await quadros(10)
			var saida: float = (295.0 if x < 305 else 306.0) if s < 0 else (304.5 if x < 305 else 315.5)
			ok(await anda_ate(saida, false, 400), "sai do fosso x=%.1f para %s (y=%.1f)" % [x, "a esquerda" if s < 0 else "a direita", u.position.y / 32.0])

## Achados da Sunraku de 31/12: vencer em cima da tabua, morrer no alto sobre a agua, Iara colada no cais, mascarado em cima de Uira.
func caso_beiradas() -> void:
	var so := arg(1)      # vitoria, agua, boto ou tudo
	for t in [["regia", 292.6], ["casco", 298.0], ["regia da direita", 303.4], ["regia, no alto do pulo", 292.6], ["regia da direita, no pulo", 303.4], ["agua, no alto do pulo", 295.0]] if so in ["", "vitoria"] else []:
		await _beira_arena("porto")
		var c := mapa.chefe
		poe(t[1], 24)
		await quadros(50)
		var x0 := u.global_position.x
		var agua: bool = t[0].begins_with("agua")
		if "pulo" in t[0]:
			u.global_position.y -= 120.0 if agua else 0.0
			ap("pular")
			await quadros(18 if not agua else 1)
			ap("pular", false)
			ok(not u.no_chao, "esta no ar")
		c.muda("purifica")
		mapa._purifica()
		var preta := 0.0
		var dor := false
		var fora := 0
		for k in 170:
			await quadros(1)
			preta = maxf(preta, mapa.hud.fade.color.a)
			dor = dor or u.estado == "dor"
			if k > 90 and absf(c.global_position.x - mapa.cam.get_screen_center_position().x) > 470.0:
				fora += 1
		if agua:
			ok(u.no_chao and u.estado != "nada", "quem cai na agua assiste da margem (%s)" % u.estado)
			await _fecha_mapa()
			continue
		ok(preta < 0.1 and not dor and absf(u.global_position.x - x0) < 40.0, "vence em cima de %s sem corte (tela %.2f, andou %.0f px)" % [t[0], preta, absf(u.global_position.x - x0)])
		ok(fora == 0, "a Iara fica na tela na cena da vitoria (%d quadros fora)" % fora)
		await _fecha_mapa()
	if so == "vitoria":
		return
	if so != "boto":
		await _beira_agua()
	if so == "agua":
		return
	await _beira_arena("ponta")
	for x in [289.0, 293.0, 303.6, 305.0, 306.5, 316.0, 321.0, 291.5, 292.5, 305.0, 317.5, 318.5]:
		poe(x, 25)
		await quadros(12)
		var c := mapa.chefe
		if x == 291.5:
			c.fase = 2
			c.comeca()
		c.fila.clear()
		c.passo = 0
		c.muda("mascaras")
		u.invul = 99.0
		await quadros(45)
		var perto := INF
		var pos := [c.global_position.x]
		for n in c.get_parent().get_children():
			if n is Boto and n != c:
				pos.append(n.global_position.x)
		for q in pos:
			perto = minf(perto, absf(q - u.global_position.x))
		var par := INF
		for a in pos.size():
			for b in a:
				par = minf(par, absf(pos[a] - pos[b]))
		ok(pos.size() == 3 and perto >= 78.0 and par >= 60.0, "mascarados com Uira em %.1f: %d, o mais perto a %.0f px, entre eles %.0f" % [x, pos.size(), perto, par])
		for n in c.get_parent().get_children():
			if n is Boto and n != c:
				n.queue_free()
		await quadros(3)

func _beira_agua() -> void:
	await _beira_arena("porto")
	var r: Objeto = mapa.rio()
	var x1: float = r.global_position.x
	var x2: float = x1 + r.o.w * 32.0
	var v: Array = mapa.chefe._vaos()
	ok(v.size() >= 3 and v[0] - x1 > 80.0 and x2 - v[-1] > 80.0, "ela emerge longe das pedras do cais: %s" % [v.map(func(q): return snappedf(q / 32.0, 0.1))])
	u.set_physics_process(false)
	u.global_position = Vector2(299.8 * 32, 22.1 * 32)
	Jogo.dados.essencia = 50
	mapa._morreu()
	await quadros(2)
	var p: Dictionary = Jogo.dados.perdida
	ok(absf(mapa.chao_abaixo(p.x, p.y - 6.0) - p.y) < 4.0 and mapa.agua_em(Vector2(p.x, p.y)) == null, "essencia de quem morre no alto fica em chao firme (%.1f, %.1f)" % [p.x / 32.0, p.y / 32.0])
	await _fecha_mapa()

func _beira_arena(r: String) -> void:
	seed(int(OS.get_environment("SEM")) if OS.has_environment("SEM") else 11)
	await abre_fase(r)
	var st: Array = mapa.m.santuarios[-1]
	await _fecha_mapa()
	await abre_fase(r, {"santuario": st[0], "santuarios": [st[0]]})
	vai_dir(1)
	for i in 900:
		await quadros(1)
		if mapa.na_arena:
			break
	vai_dir(0)
	while mapa.chefe.estado in ["espera", "transforma"]:
		await toque("confirmar", 2)
		await quadros(6)
	u.invul = 99.0

## Raizes da fase 2 contra quem fica parado: no canto e no meio. raizes
func caso_raizes() -> void:
	await _beira_arena("mindu")
	var c := mapa.chefe
	c.fase = 2
	c.comeca()
	var pior := 0
	for onde in [0.0, 0.5, 1.0]:
		var l := []
		for k in 8:
			c.fila.clear()
			c.passo = 0
			c.global_position.x = lerpf(c.esq + 80.0, c.dir - 80.0, 0.5 if onde != 0.5 else 0.15)
			u.global_position = Vector2(lerpf(c.esq + 24.0, c.dir - 24.0, onde), c.chao_y - 2.0)
			u.muda("livre")
			u.velocity = Vector2.ZERO
			u.vida = Jogo.vida_max()
			u.invul = 0.0
			await quadros(4)
			var v := u.vida
			c.muda("raizes")
			var n := 0
			for q in 190:
				await quadros(1)
				if c.estado != "raizes" and q > 5:
					c.fila.clear()
					c.muda("cansa")
				if u.vida < v:
					n += 1
				v = u.vida
			l.append(n)
		pior = maxi(pior, l.max())
		print("  info parado em %.0f%% da arena: acertos %s" % [onde * 100.0, l])
	ok(pior <= 2, "quem fica parado leva no maximo 2 raizes (%d)" % pior)

## Vitoria com Uira e o chefe em cantos opostos: os dois aparecem na conversa. longe <regiao>
func caso_longe() -> void:
	for lado_u in [0.0, 1.0]:
		await _beira_arena(arg(1, "mindu"))
		var c := mapa.chefe
		u.global_position.x = lerpf(c.esq + 40.0, c.dir - 40.0, lado_u)
		c.global_position.x = lerpf(c.dir - 90.0, c.esq + 90.0, lado_u)
		await quadros(30)
		var d0 := absf(c.global_position.x - u.global_position.x)
		c.muda("purifica")
		mapa._purifica()
		var fora_c := 0
		var fora_u := 0
		var antes := 0
		var falando := 0
		for k in 420:
			await quadros(1)
			var m: float = mapa.cam.get_screen_center_position().x
			if k > 40 and not mapa.conversa and absf(c.global_position.x - m) > 470.0:
				antes += 1
			if mapa.conversa:
				falando += 1
				if falando > 40:
					fora_c += int(absf(c.global_position.x - m) > 450.0)
					fora_u += int(absf(u.global_position.x - m) > 465.0)
				if falando == 90:
					await foto("longe_%s_%d" % [arg(1, "mindu"), int(lado_u)])
			if falando > 130:
				break
		ok(falando > 100 and fora_c + fora_u == 0, "de %.0f px: na conversa a %.0f px, chefe fora %d, Uira fora %d quadros" % [d0, absf(c.global_position.x - u.global_position.x), fora_c, fora_u])
		ok(antes == 0, "a purificacao acontece na tela (%d quadros fora)" % antes)
		ok(absf(mapa.chao_abaixo(c.global_position.x, c.chao_y - 20.0) - c.chao_y) < 4.0 or c.flutua, "o chefe esta em chao firme")
		await _fecha_mapa()

## Quem voa nao foge para o alto: Uira pulando e parado, a altura fica na da especie. altura
func caso_altura() -> void:
	await abre()
	for esp in ["vespa", "drone", "sereia", "espectro", "mascara"]:
		limpa()
		await quadros(3)
		var i := Inimigo.new()
		i.especie = esp
		i.alvo = u
		i.mundo = mapa
		i.position = Vector2(98 * 32, 26 * 32 - 160)
		mapa.inimigos.add_child(i)
		poe(95, 26)
		var alto := 0.0
		var golpes := 0
		var ant := ""
		for k in 1500:
			u.invul = 99.0
			ap("pular", k % 70 < 20)
			await quadros(1)
			if not is_instance_valid(i):
				break
			if i.estado == "ataca" and ant != "ataca":
				golpes += 1
			ant = i.estado
			if k > 240 and u.no_chao:
				alto = maxf(alto, u.global_position.y - i.global_position.y)
		ap("pular", false)
		if is_instance_valid(i):      # o reflexo tambem e alvo, e nao e um corpo com piso
			u.global_position = Vector2(95 * 32, 26 * 32 - 2)
			await quadros(40)
			Jogo.dados.poderes = ["reflexo"]
			Jogo.dados.ativo = "reflexo"
			u.energia = 100.0
			await toque("poder", 2)
			var viu := false
			var longe := 0.0
			for k in 300:
				await quadros(1)
				if not is_instance_valid(i):
					break
				if i.alvo != u and is_instance_valid(i.alvo):
					viu = true
					longe = maxf(longe, i.global_position.distance_to(i.alvo.global_position))
			ok(viu and longe < 400.0, "%s: atras do reflexo, no maximo a %.0f px" % [esp, longe])
		ok(alto < 215.0 and golpes >= 3, "%s: no maximo %.0f px acima de Uira no chao, %d golpes" % [esp, alto, golpes])
