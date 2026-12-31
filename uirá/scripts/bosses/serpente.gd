class_name Serpente
extends Node2D
## Corpo de serpente com volume. Tudo e calculado em tres dimensoes (x, altura, profundidade) e so no fim projetado na tela:
## por isso ela faz a volta de verdade, passando de frente para quem olha, sem achatar nem trocar a crista de lado.
## No chao, o corpo passa por onde o anterior passou, em S, como cobra de verdade. O pescoco e uma curva de comprimento fixo entre a base e a
## cabeca: cabeca perto = S fechado; cabeca longe = pescoco esticado. O bote e so isso: um S que se desfaz.

const COMP := 1080.0      # comprimento total
const PESC := 340.0       # o maximo que ela ergue do chao
const PASSO := 13.0       # distancia entre aneis
const GRAO := 6.0
const CAM := 0.42         # quanto a profundidade desce na tela
const LADOS := 8          # faces da metade visivel
const V0 := 0.43          # na textura, acima daqui sao chamas; abaixo, escamas do dorso ate a barriga
var chao := 0.0
var lim := Vector2(-INF, INF)      # portoes da arena
var tex: Texture2D
var g := Vector3.ZERO     # base: onde o pescoco deixa o chao
var teta := PI            # para onde a base aponta (0 direita, PI esquerda, PI/2 para quem olha)
var trilha := PackedVector3Array()
var pesc := 250.0         # quanto esta erguido agora: ela recolhe e solta corpo conforme a cabeca vai longe
var psi := PI             # para onde o rosto aponta
var rumo := PI            # rumo da base sem o serpentear
var brota := 0.0          # 1: a base sai reta de um buraco
var nuca := Vector3.ZERO
var nuca_dir := Vector3.LEFT
var fase := 0.0
var t := 0.0
var p := PackedVector3Array()      # eixo do corpo
var dorso := PackedVector3Array()

func _init() -> void:
	z_index = 4
	texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	material = ShaderMaterial.new()
	material.shader = load("res://scripts/bosses/serpente.gdshader")

static func tela(q: Vector3) -> Vector2:
	return Vector2(q.x, -q.y + q.z * CAM)

func frente() -> Vector3:
	return Vector3(cos(teta), 0, sin(teta))

## Enrolada em volta da base, a espera.
func enrola() -> void:
	trilha.clear()
	var r := 74.0
	var a := teta - PI * 0.5
	var c := g - Vector3(cos(a), 0, sin(a)) * r
	var s := 0.0
	while s < COMP:
		trilha.append(c + Vector3(cos(a) * r, 0, sin(a) * r))
		a -= GRAO / r
		r += GRAO * 0.085
		s += GRAO

## Trilha reta para baixo, dentro do buraco.
func no_buraco(x: float) -> void:
	g = Vector3(x, 0, 0)
	trilha.clear()
	for i in int(COMP / GRAO):
		trilha.append(Vector3(x, -i * GRAO, 0))

func _poe_base(q: Vector3) -> void:
	g = q
	while trilha[0].distance_to(g) >= GRAO:
		trilha.insert(0, trilha[0].move_toward(g, GRAO))
	var n := int(COMP / GRAO) + 4
	if trilha.size() > n:
		trilha.resize(n)

## Rasteja: a base avanca serpenteando no rumo de x.
func rasteja(sentido: float, v: float, d: float, amp := 0.85, onda := 270.0) -> void:
	var b := clampf(-g.z * 0.016, -0.7, 0.7)
	fase += v * d * TAU / onda
	b += sin(fase) * amp
	var quer := b if sentido > 0.0 else PI - b
	teta = move_toward(teta, quer, (3.0 + v * 0.0125) * d)      # sempre passa por PI/2: a volta e feita pela frente da tela
	_poe_base(g + frente() * v * d)

func gira(centro: Vector3, r: float, v: float, d: float) -> void:
	var a := atan2(g.z - centro.z, g.x - centro.x) + v * d / r
	_poe_base(centro + Vector3(cos(a), 0, sin(a)) * r)
	teta = wrapf(a + PI * 0.5, -PI * 0.5, PI * 1.5)

func desce(v: float, d: float) -> void:
	_poe_base(g + Vector3(0, -v * d, 0))

## A cabeca puxa a base quando o pescoco acaba.
func puxa() -> void:
	var q := nuca - g
	if q.length() > PESC * 0.96 and g.y > -1.0:
		var n := nuca - q.normalized() * PESC * 0.96
		_poe_base(Vector3(n.x, 0, lerpf(g.z, 0.0, 0.1)))

func raio(s: float) -> float:
	var k := s / COMP
	return lerpf(20.0, 28.0, smoothstep(0.10, 0.42, k)) * (1.0 - 0.93 * pow(maxf(0.0, (k - 0.5) / 0.5), 1.35))

func _bez(a: Vector3, b: Vector3, c: Vector3, e: Vector3, k: float) -> Vector3:
	return a.bezier_interpolate(b, c, e, k)

func passo(d: float) -> void:
	t += d
	var baixo := 1.0 - smoothstep(20.0, 120.0, nuca.y)
	rumo = lerp_angle(rumo, teta, 1.0 - exp(-7.0 * d))
	var u := Vector3(cos(rumo), 0.75 * (1.0 - baixo), sin(rumo)).normalized().lerp(Vector3.UP, brota).normalized()
	var lateral := Vector3(0, 0, 0.6 * baixo)      # deitado, o S se fecha no plano do chao
	var reto := nuca.distance_to(g)
	pesc = lerpf(pesc, clampf(reto * lerpf(1.42, 1.05, baixo), 150.0, PESC), 1.0 - exp(-9.0 * d))
	pesc = clampf(pesc, reto * 1.02, PESC)
	var t0 := (u + lateral).normalized()
	var t1 := (nuca_dir + lateral).normalized()
	if nuca.y < -20.0 or g.y < -20.0:
		t0 = Vector3.DOWN if g.y < -20.0 else u
		t1 = nuca_dir
	# tamanho das alcas para o pescoco ter sempre o mesmo comprimento
	var lo := 0.0
	var hi := 700.0
	for i in 9:
		var k := (lo + hi) * 0.5
		var l := 0.0
		var ant := g
		for j in range(1, 13):
			var q := _bez(g, g + t0 * k, nuca - t1 * k, nuca, j / 12.0)
			l += q.distance_to(ant)
			ant = q
		if l > pesc:
			hi = k
		else:
			lo = k
	var cru := PackedVector3Array()
	for j in 41:
		cru.append(_bez(g, g + t0 * lo, nuca - t1 * lo, nuca, 1.0 - j / 40.0))
	cru.append_array(trilha)
	p = PackedVector3Array([nuca])
	var m := int(COMP / PASSO)
	var de := nuca
	var soma := 0.0
	var i2 := 1
	while p.size() < m and i2 < cru.size():
		var l := de.distance_to(cru[i2])
		if soma + l >= PASSO and l > 0.001:
			de = de.lerp(cru[i2], (PASSO - soma) / l)
			p.append(de)
			soma = 0.0
		else:
			soma += l
			de = cru[i2]
			i2 += 1
	m = p.size()
	for k in range(1, m):      # no portao o corpo dobra e volta, como cobra num canto; nunca atravessa
		var a0: float = p[k].x - lim.x
		var a1: float = lim.y - p[k].x
		if a0 < 300.0:
			p[k].x = lim.x + sqrt(a0 * a0 + 400.0)
			p[k].z -= clampf(-a0 * 0.5, 0.0, 26.0)
		elif a1 < 300.0:
			p[k].x = lim.y - sqrt(a1 * a1 + 400.0)
			p[k].z -= clampf(-a1 * 0.5, 0.0, 26.0)
	for v in 3:
		var a := p.duplicate()
		for k in range(1, m - 1):
			p[k] = (a[k - 1] + a[k] * 2.0 + a[k + 1]) * 0.25
	for k in range(1, m):
		var s := k * PASSO
		p[k] += Vector3(0, raio(s), sin(t * 2.2 - s * 0.016) * 7.0 * smoothstep(PESC, COMP, s))
		if p[k].z > 0.0:      # a volta feita pela frente nao passa da beira do piso
			p[k].z = 34.0 * (1.0 - exp(-p[k].z / 34.0))
		# respira; a ponta do rabo nunca para
	p[0].y += 0.0
	_dorso(m)
	queue_redraw()

func _tan(k: int) -> Vector3:
	return (p[maxi(k - 1, 0)] - p[mini(k + 1, p.size() - 1)]).normalized()      # aponta para a cabeca

## Direcao da crista em cada anel. No pescoco ela fica presa ao plano para onde a cobra olha: o dorso nunca rola para a barriga.
func _dorso(m: int) -> void:
	dorso.resize(m)
	for k in m:
		var tg := _tan(k)
		var a := lerpf(psi, rumo, smoothstep(0.15, 1.0, k * PASSO / pesc))
		var f := Vector3(cos(a), 0, sin(a))
		var q := f * -tg.y + Vector3.UP * tg.dot(f)
		if k * PASSO > pesc:
			q = q.lerp(Vector3.UP, smoothstep(0.0, 80.0, k * PASSO - pesc) * (1.0 - absf(tg.y)))
		q -= tg * q.dot(tg)
		dorso[k] = q.normalized() if q.length() > 0.02 else (dorso[k - 1] if k else Vector3.UP)
	for v in 2:
		var a := dorso.duplicate()
		for k in range(1, m - 1):
			dorso[k] = (a[k - 1] + a[k] * 2.0 + a[k + 1]).normalized()

func _draw() -> void:
	var m := p.size()
	if tex == null or m < 4:
		return
	var pts := PackedVector2Array()
	var uv := PackedVector2Array()
	var cs := PackedColorArray()
	var ind := PackedInt32Array()
	var w := float(tex.get_width())
	var ver := Vector3(0, CAM, 1).normalized()      # para quem olha
	var base := Vector2(0, chao)
	var ini := []
	# sombra no piso
	for k in m:
		var q := p[k]
		var r := raio(k * PASSO) * 1.15
		var al := 0.42 * (1.0 - clampf((q.y - r) / 130.0, 0.0, 1.0)) * (1.0 if q.y > 0.0 else 0.0)
		var e := base + Vector2(q.x, q.z * CAM)
		var tg := _tan(k)
		var n := Vector2(-tg.z, tg.x * CAM)
		n = (n.normalized() if n.length() > 0.05 else Vector2.RIGHT) * r
		n.y *= 0.55
		pts.append(e + n); pts.append(e - n)
		uv.append(Vector2.ZERO); uv.append(Vector2.ZERO)
		cs.append(Color(0, 0, 0.5, al)); cs.append(Color(0, 0, 0.5, al))
		if k:
			var b := (k - 1) * 2
			ind.append_array(PackedInt32Array([b, b + 1, b + 2, b + 1, b + 3, b + 2]))
	# aneis
	for k in m:
		var c := p[k]
		var tg := _tan(k)
		var up := dorso[k]
		var ld := tg.cross(up).normalized()
		var r := raio(k * PASSO)
		var x := -k * PASSO / w
		var q := 1.0 - float(k) / (m - 1)
		ini.append(pts.size())
		var vis := ver - tg * ver.dot(tg)      # centro da metade visivel, em volta do anel
		vis = vis.normalized() if vis.length() > 0.02 else up
		var lat := tg.cross(vis).normalized()
		var a0 := base + tela(c)
		var ho := clampf(0.5 + (c.y - r) / 200.0, 0.0, 1.0)
		for j in LADOS + 1:
			var a := -PI * 0.5 + PI * j / LADOS
			var n := vis * cos(a) + lat * sin(a)
			var al := acos(clampf(n.dot(up), -1.0, 1.0)) / PI
			var luz := clampf(0.60 + 0.34 * n.dot(Vector3(0, 0.75, 0.66)) , 0.3, 1.0)
			pts.append(a0 + tela(n) * r)
			uv.append(Vector2(x, lerpf(V0 + 0.02, 0.985, al)))
			cs.append(Color(q, luz, clampf(0.5 + (c.y + n.y * r) / 200.0, 0.0, 1.0), 1.0))
		for f in [-1.0, 1.0]:      # contorno
			pts.append(a0 + tela(lat * f) * (r + 2.6))
			uv.append(Vector2.ZERO)
			cs.append(Color(q, 0, ho, 1.0))
		# crista de fogo, em pe sobre o dorso
		var am := 34.0 * lerpf(0.75, 1.0, smoothstep(0.0, 0.2, 1.0 - q)) * lerpf(0.35, 1.0, r / 28.0)
		pts.append(a0 + tela(up) * r * 0.86)
		uv.append(Vector2(x, V0))
		pts.append(a0 + tela(up) * r * 0.86 + tela(up + Vector3(0, 0.25, 0)) * am)
		uv.append(Vector2(x, 0.02))
		for f in 2:
			cs.append(Color(q, 0.99, clampf(0.5 + (c.y + r) / 200.0, 0.0, 1.0), 1.0))
	# do mais longe para o mais perto
	var ordem := []
	for k in m - 1:
		ordem.append([(p[k] + p[k + 1]).dot(ver), k])
	ordem.sort_custom(func(a, b): return a[0] < b[0])
	var L := LADOS + 1
	for o in ordem:
		var k: int = o[1]
		var a: int = ini[k]
		var b: int = ini[k + 1]
		ind.append_array(PackedInt32Array([a + L, a + L + 1, b + L, a + L + 1, b + L + 1, b + L]))
		var na_frente := dorso[k].dot(ver) > 0.3
		if not na_frente:
			ind.append_array(PackedInt32Array([a + L + 2, a + L + 3, b + L + 2, a + L + 3, b + L + 3, b + L + 2]))
		for j in LADOS:
			ind.append_array(PackedInt32Array([a + j, a + j + 1, b + j, a + j + 1, b + j + 1, b + j]))
		if na_frente:
			ind.append_array(PackedInt32Array([a + L + 2, a + L + 3, b + L + 2, a + L + 3, b + L + 3, b + L + 2]))
	RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), ind, pts, cs, uv, PackedInt32Array(), PackedFloat32Array(), tex.get_rid())
