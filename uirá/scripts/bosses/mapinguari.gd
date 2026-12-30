class_name Mapinguari
extends Chefe
## Chefao 02. Forca bruta: tudo e lento, avisado e pesado. Depois de esmagar ele fica com os punhos presos no chao: e a hora de bater.
## Fase 2: encadeia os golpes. O agarrao brilha vermelho e nao pode ser defendido, so evitado.

func _init() -> void:
	vida_total = 1400.0
	post_total = 170.0
	alto = 120.0
	exposto = 1.3
	materia = "terra"

func _ready() -> void:
	cor_luz = Color(1.0, 0.35, 0.2)
	monta("mapinguari", Vector2(96, 230), Vector2(120, 250), -200, 96.0)

func _opcoes() -> Array:
	var perto := absf(alvo.global_position.x - global_position.x) < 210
	if fase == 1:
		return [["esmaga", "cansa"], ["investida", "cansa"], ["duplo", "cansa_curto"], ["rugido", "cansa_curto"], ["salto", "cansa"]] + ([["agarrao", "cansa"]] if perto else [["chega", "esmaga", "cansa"]])
	return [["duplo", "esmaga", "cansa"], ["investida", "duplo", "cansa"], ["rugido", "investida", "cansa"], ["salto", "salto", "cansa"], ["esmaga", "esmaga", "cansa"]] + ([["agarrao", "esmaga", "cansa"]] if perto else [["chega", "duplo", "esmaga", "cansa"]])

func _resposta() -> Array:
	return ["pisao", "cansa"]

## Pisao: quem fica colado batendo e jogado para longe. Da para pular ou esquivar.
func _e_pisao(d: float) -> void:
	_para(d)
	var pr := 0.62 * rapido() + 0.08
	if te < pr:
		anim("pula")      # encolhe e salta no lugar: silhueta so deste golpe
		spr.position.y = -54.0 * sin(clampf((te / pr - 0.35) / 0.65, 0, 1) * PI)
		if _comecou(d):
			_aviso(Color(1, 0.6, 0.3))
			Som.toca("rosna", 2.0, 0.6)
		return
	anim("pisa")
	if _passou(pr, d):
		spr.position.y = 0.0
		mundo.treme(13.0)
		Som.toca("impacto", 2.0, 0.8)
		Vfx.impacto(get_parent(), global_position, Color(0.95, 0.62, 0.32), 2.0, "terra")
	if te < pr + 0.12 and _bate([-150, -64, 300, 70], 16.0, {"indefensavel": true}) == "dano" and alvo is Uira and alvo.estado != "morto":
		alvo.velocity = Vector2(signf(alvo.global_position.x - global_position.x) * 420.0, -330.0)
	if te > pr + 0.5:
		_fim()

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
	elif te > pr and te < pr + 0.3 and fmod(te, 0.06) < d:      # torroes que ainda rolam dos punhos
		Vfx.jorro(get_parent(), global_position + Vector2(lado * 150, -4), "brasa", Color(0.38, 0.32, 0.25), 3, 240.0, {"dir": Vector2(lado * 0.5, -1), "abre": 40.0, "g": 900.0, "vida": 0.7, "tam": 1.8, "soma": false})
	if te < pr + 0.14:
		_bate([20, -150, 190, 150], 30.0, {"indefensavel": true})
	if te > pr + 0.5:
		_fim()

func muda(e: String) -> void:
	spr.position.y = 0.0
	super.muda(e)

func _impacto(x: float, uma := false) -> void:
	mundo.treme(12.0)
	Som.toca("impacto", 2.0)
	var cor := Color(0.92, 0.64, 0.36) if fase == 1 else Color(1, 0.38, 0.24)
	Vfx.impacto(get_parent(), global_position + Vector2(lado * x, 0), cor, 1.7, "terra")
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
		Efeito.solta(get_parent(), global_position + Vector2(-lado * 60, 0), "poeira", {"tam": 90.0, "dur": 0.45})
		Vfx.jorro(get_parent(), global_position + Vector2(-lado * 50, -4), "brasa", Color(0.36, 0.30, 0.22), 6, 330.0, {"dir": Vector2(-lado, -0.9), "abre": 34.0, "g": 900.0, "vida": 0.7, "tam": 1.8, "soma": false})
		Vfx.jorro(get_parent(), centro() + Vector2(-lado * 30, 0), "folha", Color(0.42, 0.55, 0.22), 1, 160.0, {"dir": Vector2(-lado, -0.4), "abre": 50.0, "vida": 0.9, "g": 240.0, "soma": false, "gira": 360.0})
	_bate([-20, -150, 130, 146], 25.0)
	var parede := global_position.x < esq + 90 and lado < 0 or global_position.x > dir - 90 and lado > 0
	if parede:      # bate na raiz e fica tonto por um instante
		mundo.treme(12.0)
		Som.toca("impacto", 2.0)
		velocity.x = 0
		Vfx.impacto(get_parent(), global_position + Vector2(lado * 60, 0), Color(0.95, 0.62, 0.32), 1.4, "terra")
		Vfx.folhas(get_parent(), centro() + Vector2(lado * 60, -80), Color(0.42, 0.55, 0.22), 18)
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
			Efeito.solta(self, Vector2(lado * 30, -112), "garra", {"lado": lado, "tam": 158.0, "ang": -1.7, "cor": Color(1, 0.42, 0.26), "dur": 0.24, "materia": "fogo"})
		anim("garra1")
		if te < pr + 0.16:
			_bate([10, -190, 200, 150], 21.0)
	else:
		if _passou(t2, d):
			_olha()
			bateu = false
			Som.toca("corte", 2.0, 0.6)
			velocity.x = lado * 300
			Efeito.solta(self, Vector2(lado * 30, -124), "garra", {"lado": lado, "tam": 170.0, "ang": -0.9, "cor": Color(1, 0.55, 0.28), "dur": 0.24, "materia": "fogo"})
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
		if fmod(te, 0.05) < d:      # os bracos se acendem: nao tente defender
			Vfx.jorro(self, Vector2(lado * 70, -100), "brasa", Color(1, 0.22, 0.16), 3, 90.0, {"vida": 0.4, "g": -160.0, "ext": Vector2(34, 34)})
		return
	anim("agarra")
	if te < pr + 0.26:
		_risca(d, Color(1, 0.25, 0.2, 0.35))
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
		mundo.treme(12.0)
	if te > 0.5 and te < 1.25 and fmod(te, 0.13) < d:      # o grito sai das duas bocas
		Efeito.solta(get_parent(), centro() + Vector2(lado * 62, -58), "anel", {"tam": 70.0 + (te - 0.5) * 170.0, "cor": Color(1, 0.62, 0.4, 0.8), "dur": 0.42, "materia": "terra"})
		Vfx.jorro(get_parent(), centro() + Vector2(lado * 40, 10), "gota", Color(0.8, 0.9, 0.6), 4, 420.0, {"dir": Vector2(lado, -0.25), "abre": 26.0, "vida": 0.5, "g": 620.0, "soma": false})
		Vfx.jorro(get_parent(), Vector2(randf_range(esq, dir), chao_y - 400), "folha", Color(0.42, 0.55, 0.22), 3, 60.0, {"dir": Vector2.DOWN, "vida": 1.8, "g": 120.0, "soma": false, "gira": 300.0, "ext": Vector2(120, 6)})
	if te < 1.1 and alvo is Uira and absf(alvo.global_position.x - global_position.x) < 420 and alvo.estado != "esquiva":
		alvo.empurra = lado * 120.0
	var n := 4 if fase == 1 else 6
	for i in n:      # a copa treme: pedras e galhos caem onde a sombra marca
		if _passou(0.75 + i * 0.22, d):
			var x := clampf(alvo.global_position.x + (randf_range(-1, 1) * 190 if i > 0 else 0.0), esq + 50, dir - 50)
			tiro("bola", Vector2(x, chao_y - 430), Vector2(0, 40), 15.0, {"g": 700.0, "marca": Vector2(x, chao_y), "voo": 1.05, "cor": Color(0.85, 0.62, 0.38), "tam": 15.0, "forma": "pedra"})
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
			Vfx.impacto(get_parent(), global_position, Color(0.9, 0.62, 0.36), 1.0, "terra")
	elif passo == 1:
		anim("pula")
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
