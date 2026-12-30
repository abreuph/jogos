class_name Iara
extends Chefe
## Chefao 04. Magia e distancia. O canto pode ser interrompido com golpes: e a melhor abertura da luta.
## Fase 2: a agua da arena sobe (so ate os joelhos) e os encantamentos se juntam.

const ALTURA := 46.0      # flutua com a cauda perto do piso: a lanca sempre alcanca
var gritos := 0.0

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
	monta("iara", Vector2(44, 120), Vector2(70, 158), -110, 46.0)
	position.y -= ALTURA

func _opcoes() -> Array:
	if fase == 1:
		return [["ondas", "cansa"], ["bolhas", "cansa_curto"], ["canto", "cansa"], ["invoca", "cansa_curto"], ["correntes", "cansa"], ["mergulho", "cansa"], ["fundo", "cansa"]] + ([["cauda", "cansa_curto"]] if absf(alvo.global_position.x - global_position.x) < 170 else [])
	return [["ondas", "bolhas", "cansa"], ["mergulho", "mergulho", "cansa"], ["correntes", "ondas", "cansa"], ["canto", "cansa"], ["invoca", "bolhas", "cansa"], ["cauda", "mergulho", "cansa"], ["afasta", "canto", "cansa"], ["fundo", "cauda", "cansa"], ["fundo", "fundo", "cansa"]]

func _resposta() -> Array:
	return ["repuxo", "afasta", "cansa_curto"] if fase == 1 else ["repuxo", "ondas", "cansa"]

## O sino do barco quebra o encanto: se ela estiver cantando, cai; senao, perde o que ia fazer.
func ouve_sino() -> void:
	if estado == "canto":
		mundo.hud.mensagem("O sino calou o canto")
		_postura(post_total)
	elif not estado in ["espera", "transforma", "purifica", "livre", "tonto", "fundo"]:
		_postura(38.0)
		if estado != "tonto":
			fila.clear()
			muda("cansa")

## Repuxo: junta a agua em volta do corpo e solta de uma vez. Afasta quem ficou colado batendo.
func _e_repuxo(d: float) -> void:
	_para(d)
	var pr := 0.6 if fase == 1 else 0.5
	var a := _agua()
	if te < pr:
		anim("conjura_prep", 1.6)
		if _comecou(d):
			_aviso(Color(0.4, 0.9, 1))
			Som.toca("onda", -4.0, 0.7)
		if fmod(te, 0.05) < d:      # gotas correm para ela
			var ang := randf() * TAU
			Vfx.jorro(get_parent(), centro() + Vector2(cos(ang), sin(ang) * 0.7) * 130.0, "gota", Color(0.6, 0.92, 1), 3, 260.0, {"dir": -Vector2(cos(ang), sin(ang)), "abre": 8.0, "vida": 0.42})
		if a: a.toca(global_position.x + randf_range(-90, 90), -30.0, 1)
		return
	anim("conjura")
	if _passou(pr, d):
		Som.toca("onda", 3.0, 1.1)
		mundo.treme(6.0)
		Efeito.solta(get_parent(), centro(), "anel", {"tam": 170.0, "cor": Color(0.45, 0.9, 1), "dur": 0.42, "materia": "agua"})
		for s in [-1.0, 1.0]:
			Vfx.espirro(get_parent(), Vector2(global_position.x + s * 70.0, chao_y - 14.0), 1.6)
		if a: a.toca(global_position.x, 330.0, 5)
	if te < pr + 0.14 and _bate([-135, -150, 270, 200], 13.0) == "dano" and alvo is Uira and alvo.estado != "morto":
		alvo.velocity = Vector2(signf(alvo.global_position.x - global_position.x) * 460.0, -260.0)
	if te > pr + 0.4:
		_fim()

func _brilho_mao(d: float, x := 62.0, y := -26.0) -> void:
	if fmod(te, 0.05) < d:
		Vfx.jorro(get_parent(), centro() + Vector2(lado * x, y), "gota", Color(0.6, 0.95, 1), 2, 70.0, {"vida": 0.4, "g": -90.0, "ext": Vector2(12, 12)})

func _move(d: float) -> void:
	if estado != "mergulho":
		var baixa: float = 14.0 if estado in ["cansa", "cansa_curto", "tonto", "purifica"] else ALTURA + sin(mundo.relogio * 2.2) * 6.0
		velocity.y = (chao_y - 2.0 - baixa - global_position.y) * 5.0
	super._move(d)

func _e_pensa(d: float) -> void:
	super._e_pensa(d)
	if estado == "pensa" and alvo.estado != "morto":      # mantem distancia
		var dx := alvo.global_position.x - global_position.x
		if absf(dx) < 250:
			velocity.x = move_toward(velocity.x, -signf(dx) * 190.0, 900 * d)
		anim("anda")

func _e_afasta(d: float) -> void:
	_olha()
	anim("anda")
	velocity.x = move_toward(velocity.x, -lado * 380.0, 1600 * d)
	if te > 0.5:
		_fim()

func _e_ondas(d: float) -> void:
	_para(d)
	var n := 1 if fase == 1 else 2
	if te < 0.8:
		anim("conjura_prep")
		_brilho_mao(d, 40.0)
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
			Vfx.espirro(get_parent(), Vector2(global_position.x + lado * 60, chao_y - 14), 1.6)
			tiro("onda", Vector2(global_position.x + lado * 60, chao_y), Vector2(lado * 350, 0), 20.0, {"cor": Color(0.3, 0.8, 1), "tam": 58.0, "dur": 2.2})
	if te > 1.2 + (n - 1) * 0.75:
		_fim()

func _e_bolhas(d: float) -> void:
	_para(d)
	_olha()
	var n := 3 if fase == 1 else 5
	anim("conjura_prep" if te < 0.6 else "conjura")
	_brilho_mao(d)
	for i in n:
		if _passou(0.6 + i * 0.3, d):
			Som.toca("tiro", -4.0, 0.8 + i * 0.06)
			Vfx.jorro(get_parent(), centro() + Vector2(lado * 60, -20), "gota", Color(0.6, 0.95, 1), 8, 200.0, {"dir": Vector2(lado, 0), "abre": 60.0, "vida": 0.4, "g": 400.0})
			var v: Vector2 = (alvo.centro() - centro()).normalized().rotated((i % 3 - 1) * 0.3) * 260.0
			tiro("bola", centro() + Vector2(lado * 60, -20), v, 14.0, {"segue": 0.7, "cor": Color(0.4, 0.9, 1), "tam": 13.0, "dur": 2.4})
	if te > 0.8 + n * 0.3:
		_fim()

## O canto: um anel cresce por quase dois segundos. Tres golpes calam a voz; sem isso, so a esquiva no instante certo salva.
func _e_canto(d: float) -> void:
	_para(d)
	anim("canta0" if te < 0.45 else "canta")
	if _comecou(d):
		gritos = vida
		Som.toca("canto", 3.0)
	if fmod(te, 0.28) < d and te < 1.8:
		Efeito.solta(get_parent(), centro() + Vector2(0, -50), "anel", {"tam": 90.0 + te * 90.0, "cor": Color(0.6, 0.85, 1), "dur": 0.35, "materia": "magia"})
		Vfx.jorro(get_parent(), centro() + Vector2(lado * 18, -46), "estrela", Color(0.75, 0.9, 1), 3, 150.0, {"dir": Vector2(lado, -0.5), "abre": 50.0, "vida": 0.9, "g": -40.0, "tam": 0.9})
		var ag := _agua()
		if ag:
			ag.toca(global_position.x, 60.0 + te * 50.0, 2)
	if gritos - vida >= 34.0:
		Som.toca("quebra")
		mundo.hud.mensagem("O canto se calou")
		_postura(post_total)
		return
	if _passou(1.9, d):
		Efeito.solta(get_parent(), centro(), "anel", {"tam": 460.0, "cor": Color(0.6, 0.85, 1), "dur": 0.45})
		mundo.treme(5.0)
		if alvo.global_position.distance_to(global_position) < 430 and alvo.recebe_golpe(13.0, self, {"indefensavel": true}) == "dano" and alvo is Uira:
			alvo.encanto = 3.0
			mundo.hud.mensagem("O canto pesa nas pernas")
	if te > 2.3:
		_fim()

func _e_invoca(d: float) -> void:
	_para(d)
	anim("conjura_prep" if te < 0.5 else "conjura")
	var n := 2 if fase == 1 else 3
	for i in n:      # cardume espectral: uma vem baixa, outra na altura do peito
		if _passou(0.5 + i * 0.55, d):
			var s := 1.0 if i % 2 == 0 else -1.0
			var x := esq + 60.0 if s > 0 else dir - 60.0
			tiro("bicho", Vector2(x, chao_y - (8.0 if i % 2 == 0 else 14.0)), Vector2(s * 390, 0), 15.0, {"folha": "piranha", "anim": "ataca", "espera": 0.75, "dur": 3.2, "caixa": Rect2(-26, -42, 52, 40), "cor": Color(0.4, 0.9, 1)})
			Efeito.solta(get_parent(), Vector2(x, chao_y - 30), "anel", {"tam": 60.0, "cor": Color(0.4, 0.9, 1), "dur": 0.6})
	if te > 1.0 + n * 0.55:
		_fim()

func _e_correntes(d: float) -> void:
	_para(d)
	anim("conjura_prep" if te < 0.55 else "conjura")
	if _passou(0.55, d):
		var n := 5 if fase == 1 else 7
		for i in n:
			var x := global_position.x + lado * (110.0 + i * 96.0)
			if x > esq + 30 and x < dir - 30:
				tiro("coluna", Vector2(x, chao_y), Vector2.ZERO, 18.0, {"espera": 0.5 + i * 0.16, "dur": 0.35, "cor": Color(0.35, 0.85, 1), "caixa": Rect2(-28, -190, 56, 190)})
	if te > 1.6:
		_fim()

func _e_mergulho(d: float) -> void:
	if passo == 0:      # sobe com a cauda esticada
		anim("sobe")
		velocity = Vector2(0, -330)
		if _comecou(d):
			_aviso(Color(0.4, 0.9, 1))
		if te > 0.45 * rapido() + 0.15:
			passo = 1
			te = 0.0
			_olha()
	elif passo == 1:      # para, mira
		anim("mergulho", 0.5)
		velocity = Vector2(0, (chao_y - 62.0 - global_position.y) * 9.0)
		if te > 0.42:
			passo = 2
			te = 0.0
			Som.toca("onda", 2.0, 1.2)
			Vfx.espirro(get_parent(), Vector2(global_position.x, chao_y - 16), 1.8)
	elif passo == 2:
		anim("mergulho", 1.6)
		velocity = Vector2(lado * (640.0 if fase == 1 else 720.0), (chao_y - 34.0 - global_position.y) * 8.0)
		_risca(d, Color(0.4, 0.85, 1, 0.5))
		_bate([-50, -84, 130, 76], 22.0)
		if te > 0.95 or global_position.x < esq + 70 and lado < 0 or global_position.x > dir - 70 and lado > 0:
			passo = 3
			te = 0.0
	else:
		_para(d, 2600)
		velocity.y = (chao_y - ALTURA - global_position.y) * 5.0
		anim("parado")
		if te > 0.3:
			_fim()

func _e_cauda(d: float) -> void:
	var pr := 0.55 * rapido()
	_para(d, 1300)
	if te < pr:
		_olha()
		anim("cauda_prep")
		if _comecou(d):
			_aviso()
		return
	if _passou(pr, d):
		velocity.x = lado * 380
		Som.toca("corte", 2.0, 0.8)
		Efeito.solta(self, Vector2(lado * 40, -40), "arco", {"lado": lado, "tam": 118.0, "ang": -1.0, "cor": Color(0.45, 0.9, 1), "dur": 0.26, "materia": "agua"})
		Vfx.espirro(get_parent(), Vector2(global_position.x + lado * 90, chao_y - 16), 1.8)
	anim("cauda")
	if te < pr + 0.2:
		_bate([-20, -120, 190, 150], 22.0)
	if te > pr + 0.5:
		_fim()
