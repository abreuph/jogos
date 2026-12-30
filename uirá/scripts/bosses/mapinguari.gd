class_name Mapinguari
extends Chefe
## Chefao 02. Forca bruta: tudo e lento, avisado e pesado. Depois de esmagar ele fica com os punhos presos no chao: e a hora de bater.
## Fase 2: encadeia os golpes. O agarrao brilha vermelho e nao pode ser defendido, so evitado.

func _init() -> void:
	vida_total = 1400.0
	post_total = 170.0
	alto = 120.0
	exposto = 1.3

func _ready() -> void:
	cor_luz = Color(1.0, 0.35, 0.2)
	monta("mapinguari", Vector2(96, 230), Vector2(120, 250), -200, 96.0)

func _opcoes() -> Array:
	var perto := absf(alvo.global_position.x - global_position.x) < 210
	if fase == 1:
		return [["esmaga", "cansa"], ["investida", "cansa"], ["duplo", "cansa_curto"], ["rugido", "cansa_curto"], ["salto", "cansa"]] + ([["agarrao", "cansa"]] if perto else [["chega", "esmaga", "cansa"]])
	return [["duplo", "esmaga", "cansa"], ["investida", "duplo", "cansa"], ["rugido", "investida", "cansa"], ["salto", "salto", "cansa"], ["esmaga", "esmaga", "cansa"]] + ([["agarrao", "esmaga", "cansa"]] if perto else [["chega", "duplo", "esmaga", "cansa"]])

func _e_chega(d: float) -> void:
	_olha()
	anim("anda", 1.2)
	velocity.x = lado * 170.0
	if absf(alvo.global_position.x - global_position.x) < 150 or te > 1.6:
		_fim()

func _e_esmaga(d: float) -> void:
	var pr := 0.9 * rapido()
	if te < pr:
		_para(d)
		if te < pr * 0.6:
			_olha()
		anim("esmaga_prep")
		if _comecou(d):
			_aviso(Color(1, 0.6, 0.3))
		return
	anim("esmaga")
	velocity.x = 0
	if _passou(pr, d):
		_impacto(150.0, true)
	if te < pr + 0.14:
		_bate([20, -150, 190, 150], 30.0, {"indefensavel": true})
	if te > pr + 0.5:
		_fim()

func _impacto(x: float, uma := false) -> void:
	mundo.treme(12.0)
	Som.toca("impacto", 2.0)
	Efeito.solta(get_parent(), global_position + Vector2(lado * x, 0), "poeira", {"tam": 130.0, "dur": 0.6})
	var cor := Color(0.85, 0.6, 0.35) if fase == 1 else Color(1, 0.35, 0.25)
	for s in ([lado] if uma else [-1.0, 1.0]):
		tiro("onda", global_position + Vector2(s * (x + 40.0 if uma else 90.0), 0), Vector2(s * 330.0, 0), 16.0, {"cor": cor, "tam": 42.0, "dur": 1.1})

func _e_investida(d: float) -> void:
	var pr := 0.85 * rapido()
	if te < pr:
		_para(d)
		anim("corre", 0.35)
		if _comecou(d):
			_olha()
			_aviso()
			Som.toca("rosna", 0.0, 0.7)
		return
	anim("corre", 1.3)
	velocity.x = lado * (520.0 if fase == 1 else 610.0)
	if fmod(te, 0.16) < d:
		mundo.treme(3.0)
		Efeito.solta(get_parent(), global_position + Vector2(-lado * 60, 0), "poeira", {"tam": 60.0, "dur": 0.4})
	_bate([-20, -150, 130, 146], 25.0)
	var parede := global_position.x < esq + 90 and lado < 0 or global_position.x > dir - 90 and lado > 0
	if parede:      # bate na raiz e fica tonto por um instante
		mundo.treme(12.0)
		Som.toca("impacto", 2.0)
		velocity.x = 0
		_postura(26.0)
		if estado != "tonto":
			_fim()
	elif te > pr + 1.5 or (te > pr + 0.35 and (alvo.global_position.x - global_position.x) * lado < -190):
		_fim()

func _e_duplo(d: float) -> void:
	var pr := 0.6 * rapido()
	var t2 := pr + 0.42 * rapido()
	_para(d, 1800)
	if te < pr:
		anim("garra_prep")
		if _comecou(d):
			_aviso()
	elif te < t2:
		if _passou(pr, d):
			Som.toca("corte", 2.0, 0.7)
			velocity.x = lado * 330
		anim("garra1")
		if te < pr + 0.16:
			_bate([10, -190, 200, 150], 21.0)
	else:
		if _passou(t2, d):
			_olha()
			bateu = false
			Som.toca("corte", 2.0, 0.6)
			velocity.x = lado * 300
		anim("garra2")
		if te < t2 + 0.16:
			_bate([10, -210, 200, 200], 23.0)
		if te > t2 + 0.45:
			_fim()

func _e_agarrao(d: float) -> void:
	var pr := 0.85 * rapido()
	if te < pr:
		_para(d)
		_olha()
		anim("agarra_prep")
		if _comecou(d):
			_aviso(Color(1, 0.25, 0.2))
			Som.toca("rosna", 2.0, 0.8)
		return
	anim("agarra")
	if _passou(pr, d):
		velocity.x = lado * 430
		Som.toca("bote", 0.0, 0.7)
	_para(d, 1100)
	if te < pr + 0.26:
		if _bate([10, -140, 165, 138], 8.0, {"indefensavel": true}) == "dano" and alvo is Uira and alvo.estado != "morto":
			alvo.muda("preso")
			muda("aperta")
			return
	if te > pr + 0.75:
		_fim()

func _e_aperta(d: float) -> void:
	velocity.x = 0
	anim("aperta", 1.4)
	if alvo.estado != "preso":
		_fim()
		return
	alvo.global_position = global_position + Vector2(lado * 58, -78)
	alvo.lado = -lado
	if fmod(te, 0.3) < d:
		mundo.treme(3.0)
	if te > 0.95:
		alvo.invul = 0.0
		alvo.recebe_golpe(14.0, self, {"indefensavel": true})
		alvo.velocity = Vector2(lado * 460, -330)
		alvo.invul = 1.1
		_fim()

func _e_rugido(d: float) -> void:
	_para(d)
	if te < 0.5:
		anim("garra_prep")
		return
	anim("ruge")
	if _passou(0.5, d):
		Som.toca("rugido", 3.0, 0.85)
		Efeito.solta(get_parent(), centro() + Vector2(lado * 40, -60), "anel", {"tam": 420.0, "cor": Color(1, 0.6, 0.4), "dur": 0.7})
		mundo.treme(12.0)
	if te < 1.1 and alvo is Uira and absf(alvo.global_position.x - global_position.x) < 420 and alvo.estado != "esquiva":
		alvo.empurra = lado * 120.0
	var n := 4 if fase == 1 else 6
	for i in n:      # a copa treme: pedras e galhos caem onde a sombra marca
		if _passou(0.75 + i * 0.22, d):
			var x := clampf(alvo.global_position.x + (randf_range(-1, 1) * 190 if i > 0 else 0.0), esq + 50, dir - 50)
			tiro("bola", Vector2(x, chao_y - 430), Vector2(0, 40), 15.0, {"g": 700.0, "marca": Vector2(x, chao_y), "voo": 1.05, "cor": Color(0.6, 0.55, 0.45), "tam": 15.0})
	if te > 0.95 + n * 0.22:
		_fim()

func _e_salto(d: float) -> void:
	if passo == 0:
		_para(d)
		anim("esmaga_prep")
		if _comecou(d):
			_aviso(Color(1, 0.6, 0.3))
		if te > 0.6 * rapido():
			passo = 1
			te = 0.0
			velocity = Vector2(clampf((alvo.global_position.x - global_position.x) / 0.95, -520, 520), -710)
			Som.toca("investida", 0.0, 0.7)
	elif passo == 1:
		anim("esmaga_prep")
		if is_on_floor() and te > 0.2:
			passo = 2
			te = 0.0
			velocity.x = 0
			_impacto(40.0)
	else:
		anim("esmaga")
		if te < 0.12:
			_bate([-90, -120, 190, 120], 26.0, {"indefensavel": true})
		if te > 0.55:
			_fim()

func _por_cima(de: Node2D) -> bool:      # quem fica pulando na cabeca leva um safanao
	if de is Uira and de.golpe == "desce":
		pisoes = pisoes + 1 if t_pisao > 0 else 1
		t_pisao = 3.0
		if pisoes >= 3 and estado in ["pensa", "cansa", "cansa_curto"]:
			pisoes = 0
			fila = ["cansa"]
			muda("duplo")
			return true
	return false
