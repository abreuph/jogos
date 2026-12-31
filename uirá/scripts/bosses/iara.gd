class_name Iara
extends Chefe
## Chefao 04. Dona do rio: nada por baixo das tabuas, sobe ate a cintura num dos vaos e ataca dali.
## Depois de cada sequencia ela emerge ao lado de Uira e descansa: e a hora de bater. O canto se cala com golpes ou com o sino.
## Fase 2: a agua encosta nas tabuas e os encantamentos se juntam.

const NADO := 340.0
const CINTURA := 84.0      # quanto do corpo fica debaixo da superficie quando ela emerge
var gritos := 0.0
var fundo_y := 150.0       # profundidade do nado
var vao := 0.0             # x do vao para onde ela vai
var _emerso := true
var _gira := 0.0
var _sobe := 0.0         # quanto ela sai da agua para dar a rabada

func _init() -> void:
	vida_total = 1450.0
	post_total = 160.0
	alto = 84.0
	flutua = true
	exposto = 1.2
	materia = "agua"
	dorso = Color(0.07, 0.24, 0.27)

func _ready() -> void:
	cor_luz = Color(0.35, 0.85, 1.0)
	monta("iara", Vector2(44, 120), Vector2(78, 158), -110, 0.0)
	collision_mask = 0      # as tabuas passam por cima dela
	vao = _vaos()[-1]
	global_position = Vector2(vao, _topo() + CINTURA)

# ---------------------------------------------------------- o rio
func _topo(x := INF) -> float:
	var a := _agua()
	if a == null:
		return chao_y
	return (a.get_parent() as Node2D).global_position.y - a.altura(global_position.x if x == INF else x)

## Meio de cada vao de agua entre as tabuas, da esquerda para a direita.
func _vaos() -> Array:
	var r: Objeto = mundo.rio()
	if r == null:
		return [esq + 200.0, dir - 200.0]
	var x0: float = r.global_position.x
	var x1: float = x0 + r.o.w * 32.0
	var t: Array = []
	for n in mundo.objetos.get_children():
		if n is Objeto and n.plat and n.global_position.x >= x0 and n.global_position.x < x1:
			t.append([n.global_position.x, n.global_position.x + n.o.w * 32.0])
	t.sort_custom(func(p, q): return p[0] < q[0])
	var s: Array = []
	var ant := x0
	for p in t + [[x1, x1]]:
		if p[0] - ant > 40.0:
			s.append((ant + p[0]) * 0.5)
		ant = p[1]
	var cabe := s.filter(func(x): return x > x0 + 80.0 and x < x1 - 80.0)      # colada no cais, a cauda entraria na pedra
	return cabe if cabe.size() > 1 else s

func _perto(x: float, menos := INF) -> float:
	var m := INF
	var qual := x
	for v in _vaos():
		if absf(v - menos) > 8.0 and absf(v - x) < m:
			m = absf(v - x)
			qual = v
	return qual

func _tabua_de(x: float) -> Objeto:
	for n in mundo.objetos.get_children():
		if n is Objeto and n.o.t in ["regia", "boia"] and x > n.global_position.x - 20.0 and x < n.global_position.x + n.o.w * 32.0 + 20.0 and n.global_position.x > esq:
			return n
	return null

func _move(d: float) -> void:
	if not estado in ["bote", "nada", "encosta"]:      # emersa: a cintura acompanha a onda
		var baixa := CINTURA + (26.0 if estado in ["cansa", "cansa_curto", "tonto"] else 0.0) * -0.5 + sin(mundo.relogio * 2.2) * 4.0
		velocity.y = clampf((_topo() + baixa - global_position.y) * 6.0, -420.0, 420.0)
		velocity.x = clampf((vao - global_position.x) * 5.0, -160.0, 160.0)
		if estado in ["cauda", "rabada"]:
			velocity.y = clampf((_topo() + baixa - _sobe - global_position.y) * 14.0, -520.0, 520.0)
		else:
			_gira = lerpf(_gira, 0.0, minf(1.0, d * 10.0))
	super._move(d)
	spr.rotation = _gira * lado
	spr.position = Vector2(0, -alto).rotated(0.0) - Vector2(0, -alto).rotated(spr.rotation)      # gira pela cintura, nao pela cauda

func _mergulhada(sim: bool) -> void:
	if sim == not _emerso:
		return
	_emerso = not sim
	var a := _agua()
	Som.toca("onda", -4.0, 0.9 if sim else 1.2)
	Vfx.espirro(get_parent(), Vector2(global_position.x, _topo()), 1.3)
	if a:
		a.toca(global_position.x, -260.0 if sim else 300.0, 3)

func _bolhas(d: float) -> void:
	if fmod(te, 0.09) < d:
		Vfx.jorro(get_parent(), global_position + Vector2(-lado * 70, -50), "gota", Color(0.8, 1, 1, 0.8), 2, 30.0, {"vida": 0.9, "g": -90.0, "ext": Vector2(20, 14), "z": 6, "soma": false})

## Nada ate x por baixo d'agua. Devolve true quando chegou.
func _nada_ate(x: float, d: float, vel: float) -> bool:
	var dx := x - global_position.x
	if absf(dx) > 6.0:
		lado = signf(dx)
	anim("nada", 1.25)
	velocity.x = move_toward(velocity.x, clampf(dx * 4.0, -vel, vel), 1500.0 * d)
	velocity.y = clampf((_topo() + fundo_y + sin(te * 5.0) * 8.0 - global_position.y) * 5.0, -320.0, 320.0)
	_gira = lerpf(_gira, clampf(velocity.y * lado * 0.0, -0.4, 0.4) + clampf(velocity.y / 500.0, -0.6, 0.6), minf(1.0, d * 7.0))
	_bolhas(d)
	return absf(dx) < 26.0

# ---------------------------------------------------------- escolhas
func _opcoes() -> Array:
	var perto := absf(alvo.global_position.x - global_position.x) < 125
	if fase == 1:
		return [["ondas", "encosta", "cansa"], ["bolhas", "encosta", "cansa"], ["encosta", "canto", "cansa"], ["invoca", "encosta", "cansa"], ["correntes", "encosta", "cansa"], ["bote", "encosta", "cansa"], ["encosta", "rabada", "cansa"]] + ([["cauda", "cansa"]] if perto else [])
	return [["ondas", "bolhas", "encosta", "cansa"], ["bote", "bote", "encosta", "cansa"], ["correntes", "bote", "encosta", "cansa"], ["encosta", "canto", "cansa"], ["invoca", "ondas", "encosta", "cansa"], ["encosta", "cauda", "bote", "encosta", "cansa"], ["encosta", "rabada", "correntes", "encosta", "cansa"]]

func _resposta() -> Array:
	return ["repuxo", "nada", "cansa_curto"] if fase == 1 else ["repuxo", "bote", "encosta", "cansa"]

## O sino do barco quebra o encanto: se ela estiver cantando, cai; senao, perde o que ia fazer.
func ouve_sino() -> void:
	if estado == "canto":
		mundo.hud.mensagem("O sino calou o canto")
		_postura(post_total)
	elif not estado in ["espera", "transforma", "purifica", "livre", "tonto", "bote", "nada", "encosta"]:
		_postura(38.0)
		if estado != "tonto":
			fila.clear()
			muda("cansa")

func muda(e: String) -> void:
	if estado in ["bote", "nada", "encosta"] and not e in ["bote", "nada", "encosta"]:
		vao = _perto(global_position.x)
		_mergulhada(false)
		if is_instance_valid(area) and area.collision_layer == 0 and not e in ["purifica", "livre"]:
			area.collision_layer = Combate.C_FERIDO_INIMIGO
	super.muda(e)

func _e_pensa(d: float) -> void:
	super._e_pensa(d)
	if estado == "pensa" and te > 0.2 and te - d <= 0.2 and fila.is_empty() and randf() < 0.5:
		fila = ["nada"]
		_proximo()

# ---------------------------------------------------------- nado
## Muda de vao por baixo das tabuas, para longe de Uira.
func _e_nada(d: float) -> void:
	if _comecou(d):
		var v := _vaos().filter(func(x): return absf(x - alvo.global_position.x) > 150.0 and absf(x - global_position.x) > 40.0)
		vao = v.pick_random() if not v.is_empty() else _perto(global_position.x)
		_mergulhada(true)
	if te > 0.15 and _nada_ate(vao, d, NADO) or te > 3.0:
		global_position.x = clampf(global_position.x, vao - 30.0, vao + 30.0)
		_olha()
		_fim()

## Emerge no vao mais perto de Uira: daqui a lanca alcanca.
func _e_encosta(d: float) -> void:
	if _comecou(d):
		_mergulhada(true)
		area.collision_layer = 0
	vao = _perto(alvo.global_position.x) if te < 1.6 else vao
	if te > 0.15 and _nada_ate(vao, d, NADO * 1.25) or te > 3.0:
		_olha()
		_fim()

## Bote: some no fundo, a sombra para num vao, e ela salta em arco por cima das tabuas ate outro vao.
var _de := 0.0
var _ate := 0.0
func _e_bote(d: float) -> void:
	match passo:
		0:
			if _comecou(d):
				_mergulhada(true)
				area.collision_layer = 0
				var v := _vaos()
				var i := v.find(_perto(alvo.global_position.x))
				var antes := randf() < 0.5
				_de = v[clampi(i - 1 if antes else i + 1, 0, v.size() - 1)]
				if absf(_de - alvo.global_position.x) < 60.0:
					_de = v[clampi(i + 1 if antes else i - 1, 0, v.size() - 1)]
			if te > 0.15 and _nada_ate(_de, d, NADO * 1.5) or te > 2.4:
				passo = 1
				te = 0.0
				Som.toca("alerta", -4.0)
				Efeito.solta(get_parent(), Vector2(_de, _topo() - 30.0), "alerta", {"tam": 32.0, "cor": cor_luz})
		1:      # a agua ferve onde ela vai sair
			var a := _agua()
			velocity = (Vector2(_de, _topo() + 170.0) - global_position) * 6.0
			lado = signf(alvo.global_position.x - _de)
			_gira = lerpf(_gira, -1.0, minf(1.0, d * 8.0))
			anim("nada", 0.6)
			if a: a.toca(_de + randf_range(-30, 30), randf_range(10.0, 90.0), 1)
			if fmod(te, 0.07) < d:
				Vfx.jorro(get_parent(), Vector2(_de, _topo()), "gota", Color(0.8, 0.96, 1), 3, 150.0, {"abre": 30.0, "g": 720.0, "vida": 0.5, "ext": Vector2(30, 2)})
			if te > (0.62 if fase == 1 else 0.5):
				passo = 2
				te = 0.0
				bateu = false
				var longe := _vaos().filter(func(x): return (x - _de) * lado > 120.0)
				_ate = _de + lado * 380.0
				var m := INF
				for x in longe:
					if absf(absf(x - _de) - 370.0) < m:
						m = absf(absf(x - _de) - 370.0)
						_ate = x
				if longe.is_empty():
					_ate = _vaos()[0 if lado < 0 else -1]
				area.collision_layer = Combate.C_FERIDO_INIMIGO
				_emerso = false
				_mergulhada(false)
				mundo.treme(5.0)
				Vfx.espirro(get_parent(), Vector2(_de, _topo()), 2.4)
		2:      # arco: sai de frente, passa por cima, entra de cabeca
			var dur := 0.86 if fase == 1 else 0.78
			var k := clampf(te / dur, 0.0, 1.0)
			var y0 := _topo(_de) + 110.0
			var p := Vector2(lerpf(_de, _ate, k), y0 - 215.0 * 4.0 * k * (1.0 - k) + 40.0 * k)
			velocity = (p - global_position) / d
			_gira = lerpf(_gira, clampf(atan2(-215.0 * 4.0 * (1.0 - 2.0 * k), absf(_ate - _de)), -1.15, 1.15), minf(1.0, d * 16.0))
			anim("nada", 1.0)
			if k > 0.12 and k < 0.9:
				_bate([-46, -120, 112, 84], 20.0)
			if fmod(te, 0.05) < d and k < 0.8:
				Vfx.jorro(get_parent(), global_position + Vector2(-lado * 50, -60), "gota", Color(0.75, 0.96, 1), 3, 90.0, {"g": 760.0, "vida": 0.6, "ext": Vector2(26, 12)})
			if k >= 1.0:
				_mergulhada(true)
				Vfx.espirro(get_parent(), Vector2(global_position.x, _topo()), 2.0)
				vao = _perto(global_position.x)
				passo = 3
				te = 0.0
		3:
			_nada_ate(vao, d, NADO)
			if te > 0.35:
				_fim()

# ---------------------------------------------------------- golpes
## Repuxo: junta a agua em volta do corpo e solta de uma vez. Afasta quem ficou colado batendo.
func _e_repuxo(d: float) -> void:
	var pr := 0.62 if fase == 1 else 0.52
	var a := _agua()
	if te < pr:
		anim("conjura_prep", 1.3)
		if _comecou(d):
			_aviso(Color(0.4, 0.9, 1))
			Som.toca("onda", -4.0, 0.7)
		if fmod(te, 0.04) < d:      # gotas giram e correm para ela
			var ang := randf() * TAU
			Vfx.jorro(get_parent(), Vector2(global_position.x + cos(ang) * 130.0, _topo() - 20.0 + sin(ang) * 40.0), "gota", Color(0.6, 0.92, 1), 3, 260.0, {"dir": -Vector2(cos(ang), sin(ang) * 0.4), "abre": 8.0, "vida": 0.42})
		if a: a.toca(global_position.x + randf_range(-90, 90), -30.0, 1)
		return
	anim("conjura")
	if _passou(pr, d):
		Som.toca("onda", 3.0, 1.1)
		mundo.treme(6.0)
		for s in [-1.0, -0.5, 0.5, 1.0]:
			Vfx.espirro(get_parent(), Vector2(global_position.x + s * 96.0, _topo()), 1.7)
		if a: a.toca(global_position.x, 420.0, 6)
	if te < pr + 0.14 and _bate([-150, -190, 300, 200], 12.0) == "dano" and alvo is Uira and alvo.estado != "morto":
		alvo.velocity = Vector2(signf(alvo.global_position.x - global_position.x) * 300.0, -330.0)
	if te > pr + 0.5:
		_fim()

func _mao() -> Vector2:
	return global_position + Vector2(lado * 88, -132)

func _brilho_mao(d: float, onde: Vector2) -> void:
	if fmod(te, 0.05) < d:
		Vfx.jorro(get_parent(), onde, "gota", Color(0.6, 0.95, 1), 2, 60.0, {"vida": 0.4, "g": -90.0, "ext": Vector2(9, 9)})

## Onda na superficie: levanta as vitorias-regias; no barco ela passa por baixo.
func _e_ondas(d: float) -> void:
	var n := 1 if fase == 1 else 2
	if te < 0.8:
		anim("conjura_prep")
		_brilho_mao(d, global_position + Vector2(-lado * 6, -180))
		var ag := _agua()      # a agua recua antes da onda
		if ag:
			ag.toca(global_position.x + lado * 70.0, -34.0, 3)
		if _comecou(d):
			_aviso(Color(0.4, 0.9, 1))
		return
	anim("conjura")
	for i in n:
		if _passou(0.8 + i * 0.75, d):
			Som.toca("onda", 2.0)
			Vfx.espirro(get_parent(), Vector2(global_position.x + lado * 60, _topo()), 1.8)
			var ag := _agua()
			if ag:
				ag.toca(global_position.x + lado * 50.0, 380.0, 3)
			tiro("onda", Vector2(global_position.x + lado * 60, chao_y + 14.0), Vector2(lado * 340, 0), 18.0, {"cor": Color(0.3, 0.8, 1), "tam": 52.0, "dur": 2.4})
	if te > 1.3 + (n - 1) * 0.75:
		_fim()

func _e_bolhas(d: float) -> void:
	_olha()
	var n := 3 if fase == 1 else 5
	anim("conjura_prep" if te < 0.6 else "conjura")
	_brilho_mao(d, _mao() if te > 0.6 else global_position + Vector2(-lado * 6, -180))
	for i in n:
		if _passou(0.68 + i * 0.32, d):
			Som.toca("tiro", -4.0, 0.8 + i * 0.06)
			Vfx.jorro(get_parent(), _mao(), "gota", Color(0.6, 0.95, 1), 8, 160.0, {"dir": Vector2(lado, 0), "abre": 50.0, "vida": 0.4, "g": 400.0})
			var v: Vector2 = (alvo.centro() - _mao()).normalized().rotated((i % 3 - 1) * 0.3) * 215.0
			tiro("bola", _mao(), v, 13.0, {"segue": 0.7, "cor": Color(0.4, 0.9, 1), "tam": 14.0, "dur": 2.8, "forma": "bolha"})
	if te > 0.9 + n * 0.32:
		_fim()

## O canto cresce por quase dois segundos em fitas de luz que saem da boca. Tres golpes calam a voz; o sino tambem; ou a esquiva no fim.
func _e_canto(d: float) -> void:
	anim("canta0" if te < 0.45 else "canta")
	if _comecou(d):
		gritos = vida
		Som.toca("canto", 3.0)
		_aviso(Color(0.8, 0.7, 1))
	var boca := global_position + Vector2(lado * 10, -138)
	if te > 0.45 and te < 1.9 and fmod(te, 0.11) < d:
		var ang := randf_range(-0.9, 0.5)
		Vfx.jorro(get_parent(), boca, "estrela", Color(0.75, 0.9, 1), 2, 190.0, {"dir": Vector2(lado, ang), "abre": 14.0, "vida": 1.3, "g": -20.0, "tam": 0.9})
	if te > 0.45 and te < 1.8 and fmod(te, 0.30) < d:
		Efeito.solta(get_parent(), boca, "canto", {"tam": 110.0 + te * 130.0, "lado": lado, "cor": Color(0.66, 0.86, 1), "dur": 0.75})
		var ag := _agua()
		if ag:
			ag.toca(global_position.x, 60.0 + te * 50.0, 2)
	if gritos - vida >= 34.0:
		Som.toca("quebra")
		mundo.hud.mensagem("O canto se calou")
		_postura(post_total)
		return
	if _passou(2.0, d):
		for s in [-1.0, 1.0]:
			Efeito.solta(get_parent(), boca, "canto", {"tam": 460.0, "lado": s, "cor": Color(0.66, 0.86, 1), "dur": 0.5})
		mundo.treme(5.0)
		if alvo.global_position.distance_to(global_position) < 430 and alvo.recebe_golpe(12.0, self, {"indefensavel": true}) == "dano" and alvo is Uira:
			alvo.encanto = 3.0
			mundo.hud.mensagem("O canto pesa nas pernas")
	if te > 2.4:
		_fim()

## Piranhas saltam em arco nos vaos, uma por vez, a partir do mais perto de Uira.
func _e_invoca(d: float) -> void:
	anim("conjura_prep" if te < 0.5 else "conjura")
	var n := 3 if fase == 1 else 5
	for i in n:
		if _passou(0.5 + i * 0.5, d):
			var x := _perto(alvo.global_position.x)
			if absf(x - global_position.x) < 40.0:
				x = _perto(alvo.global_position.x, x)
			var s := signf(alvo.global_position.x - x)
			tiro("bicho", Vector2(x - s * 10.0, _topo(x) + 26.0), Vector2(s * 150.0, -560.0), 13.0, {"folha": "piranha", "anim": "ataca", "espera": 0.6, "dur": 0.86, "g": 1300.0, "caixa": Rect2(-24, -40, 48, 36), "cor": Color(0.4, 0.9, 1)})
	if te > 1.1 + n * 0.5:
		_fim()

## Jatos rompem debaixo das tabuas, uma sim, uma nao: quem esta em cima muda de tabua ou volta para o deque.
func _e_correntes(d: float) -> void:
	anim("conjura_prep" if te < 0.55 else "conjura")
	if _comecou(d):
		_aviso(Color(0.4, 0.9, 1))
	for v in (1 if fase == 1 else 2):
		if _passou(0.55 + v * 1.05, d):
			var xs: Array = []
			for q in mundo.objetos.get_children():
				if q is Objeto and q.plat and q.global_position.x > esq and q.global_position.x < dir:
					xs.append(q.global_position.x + q.o.w * 16.0)
			xs.sort()
			var par := 0
			for i in xs.size():
				if absf(xs[i] - alvo.global_position.x) < absf(xs[par] - alvo.global_position.x):
					par = i
			for i in xs.size():
				if i % 2 == par % 2:
					tiro("coluna", Vector2(xs[i], _topo(xs[i])), Vector2.ZERO, 17.0, {"espera": 0.85, "dur": 0.35, "cor": Color(0.35, 0.85, 1), "caixa": Rect2(-40, -190, 80, 190)})
	if te > (1.7 if fase == 1 else 2.7):
		_fim()

## Tomba para tras pela cintura e a cauda passa pela frente: k de 0 (armada) a 1 (fim do golpe).
func _chicote(k: float, alto_: float, d: float) -> void:
	anim("parado")
	var a := lerpf(0.35, -2.1, smoothstep(0.0, 0.3, k)) if k < 0.3 else lerpf(-2.1, -1.35, smoothstep(0.3, 0.62, k))
	if k > 0.7:
		a = lerpf(-1.35, 0.0, smoothstep(0.7, 1.0, k))
	_gira = lerpf(_gira, a, minf(1.0, d * 30.0))
	_sobe = alto_ * smoothstep(0.0, 0.25, k) * (1.0 - smoothstep(0.65, 1.0, k))

func _arma(d: float) -> void:
	anim("cauda_prep")
	_gira = lerpf(_gira, 0.35, minf(1.0, d * 6.0))
	_sobe = lerpf(_sobe, -14.0, minf(1.0, d * 6.0))

## Rabada de lado: a cauda sai da agua e varre quem esta perto do vao.
func _e_cauda(d: float) -> void:
	if te < 0.05 and absf(alvo.global_position.x - global_position.x) > 140.0:      # longe demais para a cauda: manda ondas
		muda("ondas")
		return
	var pr := 0.58 * rapido()
	if te < pr:
		_olha()
		_arma(d)
		if _comecou(d):
			_aviso()
		return
	if _passou(pr, d):
		Som.toca("corte", 2.0, 0.8)
		var a := _agua()
		if a: a.toca(global_position.x + lado * 60.0, 360.0, 4)
		Vfx.espirro(get_parent(), Vector2(global_position.x + lado * 70, _topo()), 2.0)
	_chicote((te - pr) / 0.62, 34.0, d)
	if te > pr + 0.10 and te < pr + 0.34:
		_bate([-10, -150, 104, 120], 20.0)
		if fmod(te, 0.03) < d:
			Vfx.jorro(get_parent(), global_position + Vector2(lado * randf_range(60, 150), randf_range(-130, -70)), "gota", Color(0.7, 0.95, 1), 4, 190.0, {"dir": Vector2(lado, -0.6), "abre": 40.0, "g": 760.0, "vida": 0.6})
	if te > pr + 0.62:
		_fim()

## Rabada na tabua: a cauda bate por baixo, a tabua afunda por um instante e as vizinhas balancam.
func _e_rabada(d: float) -> void:
	var pr := 0.75 * rapido()
	var t := _tabua_de(alvo.global_position.x)
	if t == null and passo == 0:      # no deque ou no barco nao ha o que afundar
		muda("cauda")
		return
	if te < pr:
		_arma(d)
		if _comecou(d):
			_aviso()
			passo = 1
			_de = t.global_position.x + t.o.w * 16.0
		var a := _agua()
		if a: a.toca(_de + randf_range(-40, 40), randf_range(-20.0, 60.0), 1)
		if fmod(te, 0.08) < d:
			Vfx.jorro(get_parent(), Vector2(_de, _topo(_de)), "gota", Color(0.8, 0.96, 1), 4, 130.0, {"abre": 40.0, "g": 720.0, "vida": 0.5, "ext": Vector2(48, 2)})
		return
	_chicote((te - pr) / 0.7, -30.0, d)
	if _passou(pr + 0.1, d):
		Som.toca("onda", 3.0, 0.8)
		mundo.treme(6.0)
		var q := _tabua_de(_de)
		if q:
			q.bate_tabua()
		var a := _agua()
		if a: a.toca(_de, 420.0, 6)
		for s in [-46.0, 46.0]:
			Vfx.espirro(get_parent(), Vector2(_de + s, _topo(_de)), 1.8)
	if te > pr + 0.7:
		_fim()
