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
	seed(11)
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
	u.vida_mudou.connect(func(): print("  info vida %.0f em x=%.1f y=%.1f" % [u.vida, u.position.x / 32, u.position.y / 32]) if OS.has_environment("VIDA") else null)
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

func enter(vezes: int) -> void:
	for i in vezes:
		await toque("confirmar", 2)
		await quadros(10)

# ------------------------------------------------ fotos
func caso_fotos() -> void:
	await abre({"poderes": ["passo"], "armadura": ["elmo"]})
	for p in [["01_inicio", 8, 26], ["02_santuario", 49, 26], ["03_trilha", 67, 26], ["04_copas", 98, 17], ["05_caverna", 92, 39], ["06_coreto", 131, 26], ["07_altar2", 158, 23], ["08_portal", 226, 23], ["09_oculto", 124, 39], ["10_desce", 60, 39]]:
		poe(p[1], p[2])
		u.vida = 100
		await quadros(50)
		await foto(p[0])

# ------------------------------------------------ robo
var _dir := 0.0
func vai_dir(s: float) -> void:
	if s == _dir:
		return
	ap("esquerda", s < 0)
	ap("direita", s > 0)
	_dir = s

func ameaca() -> Node2D:
	var m: Node2D = null
	for i in mapa.inimigos.get_children():
		if i is Inimigo and i.estado != "morto" and i.global_position.distance_to(u.global_position) < 190 and absf(i.global_position.y - u.global_position.y) < 130:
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
	elif absf(dx) > alcance:
		vai_dir(signf(dx) if u.no_chao else 0.0)
		await quadros(2)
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

## Anda ate x pulando paredes e buracos. Devolve true se chegou.
func anda_ate(x: float, briga := true, limite := 2400, pula_buraco := true) -> bool:
	var alvo := x * 32
	for q in limite:
		if u.estado == "morto":
			vai_dir(0)
			return false
		if absf(alvo - u.position.x) < 10 and u.no_chao:
			vai_dir(0)
			await quadros(12)
			return true
		if briga and await luta():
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
			if mapa.solido(tx, ty) or mapa.solido(tx, ty - 1) or (not chao and pula_buraco):
				ap("pular")
				await quadros(26)
				ap("pular", false)
		await quadros(1)
	vai_dir(0)
	print("  info parou em x=%.1f y=%.1f estado=%s" % [u.position.x / 32, u.position.y / 32, u.estado])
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
	poe(42, 26)
	await quadros(10)
	var f := u.folego
	x0 = u.position.x
	await toque("esquivar")
	ok(u.estado == "esquiva" and u.invul > 0, "esquiva com invulnerabilidade")
	ok(u.folego < f, "esquiva gasta folego")
	await quadros(40)
	ok(absf(u.position.x - x0) > 90, "esquiva desloca %.0f px" % absf(u.position.x - x0))
	await quadros(90)
	ok(u.folego >= Jogo.folego_max() - 1, "folego volta")
	poe(98, 17)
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

func caso_combate() -> void:
	await abre()
	for esp in Inimigo.ESPECIES:
		limpa()
		await quadros(3)
		var i := Inimigo.new()
		i.especie = esp
		i.alvo = u
		i.mundo = mapa
		i.position = Vector2(66 * 32, (22 if esp == "vespa" else 26) * 32 - 2)
		mapa.inimigos.add_child(i)
		poe(62, 26)
		poe(63, 26)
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
		vai_dir(0)
		ok(visto.has("prepara") and visto.has("ataca"), "%s detecta e ataca %s" % [esp, visto.keys()])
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
	i.position = Vector2(66 * 32, 26 * 32 - 2)
	mapa.inimigos.add_child(i)
	poe(63, 26)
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
	poe(70, 26)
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
	ok(await anda_ate(70, false), "volta ao lugar")
	ok(Jogo.dados.essencia == 50, "recupera a essencia")

func caso_objetos() -> void:
	await abre()
	limpa()
	poe(48, 26)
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
	poe(52, 26)
	await quadros(20)
	await toque("interagir")
	await quadros(30)
	await foto("araci")
	await fecha_dialogos()
	ok(Jogo.feito("araci"), "conversa com Araci")
	poe(69.5, 39)
	await quadros(20)
	await toque("interagir")
	await quadros(60)
	ok(Jogo.feito("porta_raizes"), "alavanca acionada")
	ok(await anda_ate(58, false), "porta de raizes abriu e da para passar")
	for p in [["mem_pegadas", 109, 37], ["mem_dez", 47, 37], ["mem_voz", 130, 35]]:
		poe(p[1], p[2])
		await quadros(20)
		await toque("interagir")
		await quadros(60)
		if p[0] == "mem_dez":
			await foto("memoria")
		await fecha_dialogos()
		ok(p[0] in Jogo.dados.memorias, "memoria " + p[0])
	for p in [["bau_copas", 112, 19], ["bau_coreto", 141, 26], ["bau_oculto", 42, 39]]:
		poe(p[1], p[2])
		await quadros(20)
		await toque("interagir")
		await quadros(60)
		await fecha_dialogos()
		ok(Jogo.feito(p[0]), "abre " + p[0])
	ok(Jogo.dados.frascos == 4, "frasco extra")
	poe(116, 39)
	await quadros(10)
	ok(not await anda_ate(125, false, 200), "parede ilusoria fecha sem o Elmo")
	poe(58, 39)
	await quadros(10)
	ok(not await anda_ate(50, false, 200), "barreira espiritual segura sem o Passo")
	Jogo.dados.poderes = ["passo"]
	Jogo.dados.armadura = ["elmo"]
	poe(57, 39)
	vai_dir(-1)
	await quadros(3)
	vai_dir(0)
	await toque("passo")
	await quadros(40)
	ok(u.position.x < 55 * 32, "Passo Fantasma atravessa a barreira (x=%.1f)" % (u.position.x / 32))
	poe(116, 39)
	await quadros(20)
	ok(await anda_ate(125, false, 500), "com o Elmo a parede ilusoria deixa passar")
	poe(136.5, 39)
	await quadros(20)
	await toque("interagir")
	await quadros(60)
	ok(Jogo.feito("bau_ilusao"), "bau atras da ilusao")

func caso_espinhos() -> void:
	await abre()
	limpa()
	poe(99, 38)
	await quadros(60)
	ok(u.vida < 100 and u.estado != "morto", "espinhos ferem (vida %.0f)" % u.vida)
	ok(await anda_ate(104, false, 900), "da para sair dos espinhos")

func caso_rota() -> void:
	await abre()
	ok(await anda_ate(48), "inicio -> santuario da trilha (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])
	await toque("interagir")
	await quadros(90)
	await toque("voltar")
	await quadros(30)
	ok(await anda_ate(121), "trilha ate o coreto (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])
	ok(await anda_ate(158, true, 5000), "Sentinela e clareira (vida %.0f, frascos %d)" % [u.vida, Jogo.dados.frascos])
	print("  info inimigos vencidos %s, tempo %.0f s" % [Jogo.dados.bestiario, Jogo.dados.tempo])

func caso_caverna() -> void:
	await abre()
	limpa()
	poe(76, 26)
	await quadros(10)
	ok(await anda_ate(80, false, 600, false), "desce no buraco da trilha (y=%.1f)" % (u.position.y / 32))
	ok(u.position.y > 33 * 32, "esta na caverna")
	ok(await anda_ate(113, false, 2400), "atravessa a caverna")
	# subida pelas tabuas 112..118
	for p in [[113.5, 36], [116.5, 33], [113.5, 30], [115, 26]]:
		for k in 6:
			if u.position.y <= p[1] * 32 + 2 and u.no_chao:
				break
			await anda_ate(p[0], false, 200)
			ap("pular")
			await quadros(30)
			ap("pular", false)
			await quadros(25)
	ok(u.position.y <= 26 * 32 + 2, "sobe de volta para a trilha (y=%.1f)" % (u.position.y / 32))
	poe(70, 39)
	Jogo.marca("porta_raizes")

func caso_copas() -> void:
	await abre()
	limpa()
	poe(82.5, 26)
	for p in [[86, 23], [91.5, 20], [98, 17], [105, 17], [111, 19]]:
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
	ok(await anda_ate(209, false, 1500), "vai ate a barreira")
	vai_dir(1)
	await quadros(4)
	await toque("passo")
	await quadros(40)
	vai_dir(0)
	ok(u.position.x > 212 * 32, "atravessa a barreira com o Passo (x=%.1f)" % (u.position.x / 32))
	ok(await anda_ate(220, false, 900), "chega ao bau")
	await toque("interagir")
	await quadros(60)
	await foto("ch_elmo")
	await fecha_dialogos()
	ok(Jogo.tem_peca("elmo"), "Elmo dos Ancestrais")
	var foi := [""]
	mapa.sair.connect(func(p): foi[0] = p)
	ok(await anda_ate(230, false, 900), "chega ao portal")
	await quadros(10)
	await foto("ch_portal")
	await toque("interagir")
	for i in 200:
		if foi[0] != "": break
		await toque("confirmar", 2)
		await quadros(8)
	ok(foi[0] == "fim", "fase termina")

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
	for p in [[20, 26], [70, 26], [98, 17], [92, 39], [134, 26]]:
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
	mapa.escuro.color = Color(0.9, 0.95, 0.95)
	mapa.cam.position_smoothing_enabled = false
	for y in [[0, 9], [1, 21], [2, 36]]:
		for i in 9:
			mapa.cam.position = Vector2((16 + i * 27) * 32, y[1] * 32)
			await quadros(6)
			await foto("m%d_%d" % [y[0], i])

## Parede secreta sem o elmo: precisa barrar e continuar a coluna de cima. Com o elmo: deixa passar.
func caso_ilusao() -> void:
	await abre()
	limpa()
	poe(116.5, 39)
	await quadros(40)
	await foto("ilusao_fechada")
	ok(not await anda_ate(125, false, 200), "sem o elmo a parede barra")
	ok(u.position.x < 120 * 32 and u.position.x > 119 * 32, "encosta na face da coluna (x=%.1f)" % (u.position.x / 32))
	await foto("ilusao_encostado")
	await abre({"armadura": ["elmo"]})
	limpa()
	poe(116.5, 39)
	await quadros(30)
	ok(await anda_ate(121, false, 300), "com o elmo atravessa")
	await foto("ilusao_dentro")
	ok(await anda_ate(126, false, 300), "sai do outro lado")
	await foto("ilusao_outro_lado")

## Fotografa cada inimigo e o chefe tocando todas as animacoes dentro do jogo, no chao de verdade.
func caso_animais() -> void:
	await abre({"feitos": {"taina_inicio": true}})
	limpa()
	mapa.hud.visible = false
	u.visible = false
	poe(60, 26)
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
	for lado in [[118.0, 1.0], [123.8, -1.0]]:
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
			ok((x < 120.0) if lado[1] > 0 else (x > 122.0), "%s nao fura a parede (x=%.1f)" % [golpe, x])
