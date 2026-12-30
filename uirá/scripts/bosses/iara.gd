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

func _ready() -> void:
	cor_luz = Color(0.35, 0.85, 1.0)
	monta("iara", Vector2(44, 120), Vector2(70, 158), -110, 46.0)
	position.y -= ALTURA

func _opcoes() -> Array:
	if fase == 1:
		return [["ondas", "cansa"], ["bolhas", "cansa_curto"], ["canto", "cansa"], ["invoca", "cansa_curto"], ["correntes", "cansa"], ["mergulho", "cansa"]] + ([["cauda", "cansa_curto"]] if absf(alvo.global_position.x - global_position.x) < 170 else [])
	return [["ondas", "bolhas", "cansa"], ["mergulho", "mergulho", "cansa"], ["correntes", "ondas", "cansa"], ["canto", "cansa"], ["invoca", "bolhas", "cansa"], ["cauda", "mergulho", "cansa"], ["afasta", "canto", "cansa"]]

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
		if _comecou(d):
			_aviso(Color(0.4, 0.9, 1))
		return
	anim("conjura")
	for i in n:
		if _passou(0.8 + i * 0.75, d):
			Som.toca("onda", 2.0)
			tiro("onda", Vector2(global_position.x + lado * 60, chao_y), Vector2(lado * 350, 0), 20.0, {"cor": Color(0.3, 0.8, 1), "tam": 58.0, "dur": 2.2})
	if te > 1.2 + (n - 1) * 0.75:
		_fim()

func _e_bolhas(d: float) -> void:
	_para(d)
	_olha()
	var n := 3 if fase == 1 else 5
	anim("conjura_prep" if te < 0.6 else "conjura")
	for i in n:
		if _passou(0.6 + i * 0.3, d):
			Som.toca("tiro", -4.0, 0.8 + i * 0.06)
			var v: Vector2 = (alvo.centro() - centro()).normalized().rotated((i % 3 - 1) * 0.3) * 260.0
			tiro("bola", centro() + Vector2(lado * 60, -20), v, 14.0, {"segue": 0.7, "cor": Color(0.4, 0.9, 1), "tam": 13.0, "dur": 2.4})
	if te > 0.8 + n * 0.3:
		_fim()

## O canto: um anel cresce por quase dois segundos. Tres golpes calam a voz; sem isso, so a esquiva no instante certo salva.
func _e_canto(d: float) -> void:
	_para(d)
	anim("canta")
	if _comecou(d):
		gritos = vida
		Som.toca("canto", 3.0)
	if fmod(te, 0.28) < d and te < 1.8:
		Efeito.solta(get_parent(), centro() + Vector2(0, -50), "anel", {"tam": 90.0 + te * 90.0, "cor": Color(0.6, 0.85, 1), "dur": 0.35})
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
	anim("cauda")
	if te < pr + 0.2:
		_bate([-20, -120, 190, 150], 22.0)
	if te > pr + 0.5:
		_fim()
