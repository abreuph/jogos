extends Node
## Olha os PIXELS de cada personagem a cada quadro de fisica e compara com o piso DESENHADO, os portoes, a tela e as paredes.
## Nao confia na posicao logica. Uso: ver casos chao_* em teste.gd. Resultado em .dados[quem|fase|estado|anim].

const SUB := 2                 # le uma coluna a cada SUB
const NADA := -9999
const NO_AR := ["sobe", "apice", "cai", "ar", "desce", "pula", "salta", "esquiva_ar", "nado", "passo", "mergulho", "voa", "pende", "recuo", "esquiva"]
const PONTAS := ["aranha", "caranguejo", "flor"]      # apoiam-se em pontas finas: a sola nao vale para eles
var mapa: Mapa
var rotulo := ""               # cenario em curso, para achar o pior caso depois
var dados := {}
var ligado := true
var so: Array = []             # se nao vazio, so estes nos
var antes := {}
static var _img := {}
static var _quadro := {}
static var _passo := {}
var _piso := []
var _sup := {}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	process_physics_priority = 100
	var idx: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/environments/%s_pedacos.json" % mapa.id))
	for p in idx.pedacos:
		if p[3] == "frente":
			var im := imagem("res://assets/environments/" + p[0])
			_piso.append([Rect2i(int(p[1]), int(p[2]), im.get_width(), im.get_height()), im])

static func imagem(c: String) -> Image:
	if not _img.has(c):
		var i := Image.load_from_file(ProjectSettings.globalize_path(c))      # o PNG de origem: funciona sem placa de video
		i.convert(Image.FORMAT_RGBA8)
		_img[c] = i
	return _img[c]

## Perfil do quadro: por coluna, o pixel opaco mais baixo e o mais alto; e a base (linha com pelo menos 4 colunas).
static func quadro(sf: SpriteFrames, a: String, f: int) -> Dictionary:
	var t: AtlasTexture = sf.get_frame_texture(a, f)
	var k := "%s%s" % [t.atlas.resource_path, t.region]
	if _quadro.has(k):
		return _quadro[k]
	var im := imagem(t.atlas.resource_path)
	var r := Rect2i(t.region)
	var w := r.size.x; var h := r.size.y
	var by := im.get_region(r).get_data()
	var bot := PackedInt32Array(); bot.resize(w)
	var top := PackedInt32Array(); top.resize(w)
	var x0 := w; var x1 := -1
	for x in w:
		bot[x] = NADA; top[x] = NADA
		for y in range(h - 1, -1, -1):
			if by[(y * w + x) * 4 + 3] > 100:
				bot[x] = y
				break
		if bot[x] == NADA:
			continue
		for y in h:
			if by[(y * w + x) * 4 + 3] > 100:
				top[x] = y
				break
		x0 = mini(x0, x); x1 = maxi(x1, x)
	var o := Array(bot); o.sort()
	_quadro[k] = {"bot": bot, "top": top, "x0": x0, "x1": x1, "base": o[maxi(w - 4, 0)], "alto": Array(top).filter(func(v): return v != NADA).min() if x1 >= 0 else 0, "sola": o[maxi(w - maxi(10, int(o.filter(func(v): return v != NADA).size() * 0.12)), 0)], "w": w}
	return _quadro[k]

## Velocidade (px/s) para a qual o ciclo foi desenhado: quanto o pe de apoio recua de um quadro para o outro.
static func passo(sf: SpriteFrames, a: String) -> float:
	var k := "%s%s" % [sf.get_instance_id(), a]
	if _passo.has(k):
		return _passo[k]
	var n := sf.get_frame_count(a)
	var bons := []
	for i in n:
		var A := quadro(sf, a, i); var P := quadro(sf, a, (i + 1) % n)
		var xs := []
		for x in A.w:
			if A.bot[x] >= A.base - 3: xs.append(x)
		var melhor := 0; var erro := 1e9
		for s in range(-60, 61):
			var e := 0.0
			for x in xs:
				e += minf(12.0, absf(A.bot[x] - P.bot[x + s])) if x + s >= 0 and x + s < A.w else 12.0
			e = e / maxi(xs.size(), 1) + absf(s) * 0.001
			if e < erro:
				erro = e; melhor = s
		if erro < 1.3 and melhor < 0:
			bons.append([-melhor, sf.get_frame_duration(a, i) / sf.get_animation_speed(a)])
	var maior := 0.0
	for b in bons: maior = maxf(maior, b[0] / b[1])
	var soma := 0.0; var tempo := 0.0
	for b in bons:
		if b[0] / b[1] > maior * 0.6:      # o quadro em que o pe toca ou solta o chao engana
			soma += b[0]; tempo += b[1]
	_passo[k] = soma / tempo if tempo > 0.0 else 0.0
	return _passo[k]

## Trechos opacos de cada coluna do cenario da frente: [comeco, fim, comeco, fim...]
func _coluna(xi: int) -> PackedInt32Array:
	if _sup.has(xi):
		return _sup[xi]
	var l := PackedInt32Array()
	var ps := _piso.filter(func(p): return xi >= p[0].position.x and xi < p[0].end.x)
	var ini := -1
	for yy in int(mapa.m.altura) * 32:
		var op := false
		for p in ps:
			if yy >= p[0].position.y and yy < p[0].end.y and p[1].get_pixel(xi - p[0].position.x, yy - p[0].position.y).a > 0.4:
				op = true
				break
		if op and ini < 0:
			ini = yy
		elif not op and ini >= 0:
			if yy - ini >= 4: l.append_array([ini, yy])
			ini = -1
	if ini >= 0: l.append_array([ini, 99999])
	_sup[xi] = l
	return l

var _tabuas: Array = []        # tabuas que andam, boiam ou enganam, perto de quem esta sendo medido
func _perto_tabuas(x: float) -> void:
	_tabuas = mapa.objetos.get_children().filter(func(o): return o is Objeto and is_instance_valid(o.plat) and o.spr is Sprite2D and o.plat.collision_layer != 0 and absf(o.plat.global_position.x + o.o.w * 16.0 - x) < 400.0)

## Primeira linha de piso desenhado em x, de y para baixo (y, se ja esta dentro dele). INF se nao ha ate y + fundo.
func superficie(x: float, y: float, fundo := 48) -> float:
	var r := INF
	for o in _tabuas:
		var s: Sprite2D = o.spr
		var l := s.global_transform.affine_inverse() * Vector2(x, y)
		var im := imagem(s.texture.resource_path)
		if l.x >= 0 and l.x < im.get_width():
			for yy in range(maxi(int(l.y), 0), im.get_height()):
				if im.get_pixel(int(l.x), yy).a > 0.4:
					r = minf(r, maxf(y, (s.global_transform * Vector2(l.x, yy)).y))
					break
	var c := _coluna(floori(x))
	for i in range(0, c.size(), 2):
		if c[i + 1] > y:
			r = minf(r, maxf(y, c[i]))
			break
	return r if r <= y + fundo else INF

func _physics_process(_d: float) -> void:
	if not ligado or not is_instance_valid(mapa):
		return
	if not so.is_empty():
		for n in so:
			if is_instance_valid(n): ve(n)
		return
	ve(mapa.uira)
	for n in mapa.inimigos.get_children() + mapa.get_children():
		if n is Inimigo or n is Chefe: ve(n)

func quem(n: Node2D) -> String:
	if n is Uira: return "uira"
	if n is Inimigo: return n.especie
	return n.get_script().resource_path.get_file().get_basename() + ("(copia)" if n.clone else "")

func ve(n: Node2D) -> void:
	var spr: AnimatedSprite2D = n.spr
	if n.is_queued_for_deletion() or spr == null or not spr.visible or spr.modulate.a < 0.35 or n is Boitata and n.corpo == null or n.te < 0.02:      # te 0: trocou de estado agora, a pose nova entra no quadro seguinte
		return
	var some = spr.material.get_shader_parameter("some") if spr.material is ShaderMaterial else null
	if some != null and float(some) > 0.4:
		return
	var a := String(spr.animation)
	var q := quadro(spr.sprite_frames, a, spr.frame)
	if q.x1 < 0:
		return
	var tr := spr.global_transform
	var no_piso: bool = n.is_on_floor()
	var linha: float = n.global_position.y
	var voa: bool = n is Inimigo and n.c.get("voa", false) or n is Chefe and n.flutua
	var ch: String = "%s|%s|%s|%s" % [quem(n), n.fase if n is Chefe else 0, n.estado + (str(n.passo) if n is Chefe else ""), a]
	if not dados.has(ch):
		dados[ch] = {"n": 0, "flut": 0, "flut_px": 0.0, "sola": 0, "sola_px": 0.0, "topo": 0, "topo_px": 0.0, "afun": 0, "afun_px": 0.0, "ar": 0, "ar_px": 0.0, "ar_seg": 0, "beira": 0, "beira_f": 1.0, "fora": 0, "fora_px": 0.0, "alem": 0, "alem_px": 0.0, "tela": 0, "tela_px": 0.0, "sumido": 0, "parede": 0, "parede_px": 0, "teto": 0, "desliza": 0, "desliza_px": 0.0, "nv": 0, "v": 0.0, "pe": 0.0, "pior": {}}
	var r: Dictionary = dados[ch]
	r.n += 1
	var onde := "%s x=%.1f y=%.1f q%d t=%.2f lado%+d" % [rotulo, n.global_position.x / 32.0, n.global_position.y / 32.0, spr.frame, n.te, int(n.lado)]
	# colunas no mundo
	_perto_tabuas(n.global_position.x)
	var perto := INF; var fundo := -INF; var apoio := 0; var contato := 0
	var wx0 := INF; var wx1 := -INF; var par := 0; var teto := 0; var cima := INF
	var no_ar := not no_piso
	for x in range(q.x0, q.x1 + 1, SUB):
		if q.bot[x] == NADA: continue
		var p := tr * (spr.offset + Vector2(x + 0.5, q.bot[x] + 1))
		wx0 = minf(wx0, p.x); wx1 = maxf(wx1, p.x)
		fundo = maxf(fundo, p.y)
		if not voa or n.estado == "morto":
			var s := superficie(p.x, linha - 1.0 if no_piso else p.y - 1.0, 48 if no_piso else 260)
			if not no_piso or q.bot[x] >= q.base - 24:
				perto = minf(perto, s - p.y)
			if q.bot[x] >= q.base - 4:
				contato += 1
				if s - p.y < 10.0: apoio += 1
		if mapa.solido(floori(p.x / 32.0), floori(minf(p.y, linha) / 32.0 - 0.2)): par += SUB
		cima = minf(cima, (tr * (spr.offset + Vector2(x + 0.5, q.top[x]))).y)
		var tp := tr * (spr.offset + Vector2(x + 0.5, q.top[x]))
		if mapa.solido(floori(tp.x / 32.0), floori((tp.y + 6.0) / 32.0)) and tp.y < linha - 40.0: teto += SUB
	if n is Boitata:      # o corpo tambem conta, nao so a cabeca
		for k in range(1, n.corpo.p.size(), 2):
			var pt: Vector3 = n.corpo.p[k]
			if pt.y > -10.0:
				wx0 = minf(wx0, pt.x - n.corpo.raio(k * Serpente.PASSO)); wx1 = maxf(wx1, pt.x + n.corpo.raio(k * Serpente.PASSO))
	if n is Chefe and mapa.na_arena:
		var c: Chefe = n
		var fe := maxf(c.esq + 16.0 - wx0, wx1 - (c.dir - 16.0))      # passa da face de dentro do portao
		if fe > 3.0: r.fora += 1; _pior(r, "fora_px", fe, onde)
		if fe - 32.0 > 3.0: r.alem += 1; _pior(r, "alem_px", fe - 32.0, onde)      # passa da face de fora
		var cx := mapa.get_viewport().get_camera_2d().get_screen_center_position().x
		var ft := maxf(cx - 480.0 - wx0, wx1 - (cx + 480.0))
		if ft > 3.0: r.tela += 1; _pior(r, "tela_px", ft, onde)
		var tt := mapa.get_viewport().get_camera_2d().get_screen_center_position().y - 270.0 - cima
		if tt > 12.0: r.topo += 1; _pior(r, "topo_px", tt, onde)
		if wx1 < cx - 480.0 or wx0 > cx + 480.0: r.sumido += 1
	if (n is Inimigo or n is Uira) and par > 24: r.parede += 1; _pior(r, "parede_px", par, onde)
	if teto > 6: r.teto += 1
	if voa:      # quem voa ou nada nao precisa de chao; morto, cai de verdade
		return
	if no_piso and not a in NO_AR and not (a == "corre" and absf(n.velocity.x) > 100.0):      # a sola: uma unha fina no chao nao segura o corpo
		var ys: float = linha - (tr * (spr.offset + Vector2(0, q.sola + 1))).y
		if ys > maxf(5.0, (q.base - q.alto) * 0.05) and not quem(n) in PONTAS and not (n is Boto and a in ["golpe", "golpe_prep", "gira", "ruge"]):      # chute e pirueta: um pe so, de proposito
			r.sola += 1; _pior(r, "sola_px", ys, onde)
	var salto: bool = n is Inimigo and n.estado == "ataca" and n.golpe.has("salto") or a in NO_AR or n is Boto and a == "investe" or n.estado == "preso"
	if n.estado == "fundo":      # mergulho: some e brota de proposito
		return
	var passada: bool = a == "corre" and absf(n.velocity.x) > 100.0      # correndo, os dois pes saem do chao por um instante
	var pulinho := 24.0 if n.estado in ["morto", "dor"] else 3.0      # quem apanha da um pulinho de proposito
	if no_piso:
		if perto > 3.0 and is_finite(perto) and not a in NO_AR and not passada: r.flut += 1; _pior(r, "flut_px", perto, onde)
		if tr.origin.y > linha + 0.5 or fundo > linha + 3.0: r.afun += 1; _pior(r, "afun_px", fundo - linha, onde)
		if spr.position.y < -3.0 and not a in NO_AR: r.ar += 1; _pior(r, "ar_px", -spr.position.y, onde)
		if contato > 0 and not a in NO_AR:
			var f := float(apoio) / contato
			if f < 0.5:
				r.beira += 1
				if f < r.beira_f: r.beira_f = f; r.pior.beira_f = onde
	elif not salto and perto > pulinho and not (n is Inimigo and n.estado in ["dor", "tonto", "morto", "recupera"]) and not (n is Uira and (n.estado == "dor" or absf(n.velocity.y) < 130.0)):      # jogada longe por um golpe, ou saindo da beirada agora
		r.ar += 1
		_pior(r, "ar_px", minf(perto, 999.0), onde + " vy=%.0f" % n.velocity.y)
	# pes contra o chao
	if no_piso and a in ["anda", "corre"] and absf(n.get_real_velocity().x) > 12.0 and absf(n.get_real_velocity().x) < 900.0:
		var v: float = n.get_real_velocity().x * n.lado
		var pe := passo(spr.sprite_frames, a) * spr.speed_scale
		if v < -20.0 and pe < 0.0:      # recua com as pernas andando para tras
			v = -v; pe = -pe
		if v < -20.0:      # anda de costas com as pernas indo para a frente
			r.desliza += 1; _pior(r, "desliza_px", absf(v) + pe, onde + " DE COSTAS corpo=%.0f pe=%.0f" % [v, pe])
		elif pe > 0.0:
			r.nv += 1; r.v += v; r.pe += pe
			if absf(v - pe) > 25.0 and absf(v - pe) > 0.25 * absf(v): r.desliza += 1; _pior(r, "desliza_px", absf(v - pe), onde + " corpo=%.0f pe=%.0f" % [v, pe])

func _pior(r: Dictionary, k: String, v: float, onde: String) -> void:
	if v > r[k]:
		r[k] = v
		r.pior[k] = onde

func grava(arq: String) -> void:
	var f := FileAccess.open(arq, FileAccess.WRITE)
	f.store_string(JSON.stringify(dados))
	f.close()

## Soma por defeito: quantas chaves estouram e a pior. LIMITES em quadros por chave (1 quadro solto e tolerado).
func resumo(campo: String, px: String, minimo := 3) -> Array:
	var l := []
	for k in dados:
		if dados[k][campo] >= minimo: l.append([dados[k][px], k, dados[k][campo], dados[k].n, dados[k].pior.get(px, "")])
	l.sort_custom(func(a, b): return a[0] > b[0])
	return l
