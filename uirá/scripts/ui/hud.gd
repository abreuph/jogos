class_name Hud
extends CanvasLayer
## Interface minimalista: vida, folego, energia, frascos, essencia, chefe, dialogos, conquistas, pausa e santuario.

var mapa: Mapa
var uira: Uira
var tela: Control           # desenho das barras
var fade: ColorRect
var _dica := ""
var _dica_t := 0.0
var _titulo_t := 0.0      # a dica espera o nome da regiao sair da tela
var _conv := ""
var _conv_t := 0.0
var _msg := ""
var _msg_t := 0.0
var _chefe := ""
var _chefe_v := 1.0
var _chefe_atr := 1.0
var _vida_atr := 1.0
var _faixa := 0.0
var _faixa_alvo := 0.0
var _ess_vista := 0.0
var _f: Font
var _t := 0.0

func _ready() -> void:
	layer = 10
	process_mode = Node.PROCESS_MODE_ALWAYS
	_f = Estilo.fonte()
	_ess_vista = Jogo.dados.essencia
	tela = Control.new()
	tela.set_anchors_preset(Control.PRESET_FULL_RECT)
	tela.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tela.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tela.draw.connect(_desenha)
	add_child(tela)
	fade = ColorRect.new()
	fade.color = Color(0.01, 0.02, 0.02, 0)
	fade.set_anchors_preset(Control.PRESET_FULL_RECT)
	fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fade.z_index = 50
	add_child(fade)
	Jogo.aviso.connect(mensagem)

func _process(d: float) -> void:
	_t += d
	_dica_t -= d
	_titulo_t -= d
	_conv_t -= d
	_msg_t -= d
	_faixa = move_toward(_faixa, _faixa_alvo, d * 3.0)
	_ess_vista = move_toward(_ess_vista, Jogo.dados.essencia, maxf(60.0, absf(Jogo.dados.essencia - _ess_vista) * 4.0) * d)
	if uira:
		_vida_atr = maxf(uira.vida, move_toward(_vida_atr, uira.vida, 34.0 * d))
	_chefe_atr = maxf(_chefe_v, move_toward(_chefe_atr, _chefe_v, 0.22 * d))
	tela.queue_redraw()

func dica(s: String) -> void:
	_dica = Teclas.texto(s)
	_dica_t = 0.25
func convite(s: String) -> void:
	_conv = Teclas.texto(s)
	_conv_t = 0.1
func mensagem(s: String) -> void:
	_msg = s
	_msg_t = 3.2
func faixas(v: bool) -> void:
	_faixa_alvo = 1.0 if v else 0.0
func mostra_chefe(n: String) -> void:
	_chefe = n
	_chefe_v = 1.0
	_chefe_atr = 1.0
func esconde_chefe() -> void:
	_chefe = ""
func chefe(v: float) -> void:
	_chefe_v = maxf(0, v)

func _barra(p: Vector2, w: float, h: float, v: float, atr: float, c: Color) -> void:
	tela.draw_rect(Rect2(p - Vector2(3, 3), Vector2(w + 6, h + 6)), Color(0.13, 0.09, 0.05))
	tela.draw_rect(Rect2(p - Vector2(2, 2), Vector2(w + 4, h + 4)), Color(Estilo.OURO, 0.8), false, 1.0)
	tela.draw_rect(Rect2(p, Vector2(w, h)), Color(0.03, 0.04, 0.04))
	if atr > v:
		tela.draw_rect(Rect2(p, Vector2(w * clampf(atr, 0, 1), h)), Color(0.9, 0.75, 0.45, 0.8))
	var r := Rect2(p, Vector2(w * clampf(v, 0, 1), h))
	tela.draw_rect(r, c)
	tela.draw_rect(Rect2(r.position, Vector2(r.size.x, maxf(1, h * 0.35))), Color(c.lightened(0.35), 0.8))

func _txt(p: Vector2, s: String, tam: int, c: Color, al := HORIZONTAL_ALIGNMENT_LEFT, w := -1.0) -> void:
	tela.draw_string_outline(_f, p, s, al, w, tam, 5, Color(0.01, 0.02, 0.02, 0.9 * c.a))
	tela.draw_string(_f, p, s, al, w, tam, c)

func _desenha() -> void:
	if uira == null:
		return
	if _faixa > 0:
		tela.draw_rect(Rect2(0, 0, 960, 46 * _faixa), Color.BLACK)
		tela.draw_rect(Rect2(0, 540 - 46 * _faixa, 960, 46 * _faixa), Color.BLACK)
	if _faixa < 0.5:
		var icone: Texture2D = Util.tex("res://assets/ui/retrato_uira.png")
		tela.draw_circle(Vector2(44, 44), 31, Color(0.13, 0.09, 0.05))
		tela.draw_texture_rect(icone, Rect2(18, 18, 52, 52), false)
		tela.draw_arc(Vector2(44, 44), 29, 0, TAU, 40, Estilo.OURO, 2.0)
		var vm := Jogo.vida_max()
		_barra(Vector2(84, 22), 1.75 * vm, 12, uira.vida / vm, _vida_atr / vm, Color(0.68, 0.13, 0.12))
		_barra(Vector2(84, 42), 1.45 * Jogo.folego_max(), 7, uira.folego / Jogo.folego_max(), 0, Color(0.42, 0.62, 0.26))
		_barra(Vector2(84, 57), 1.7 * Jogo.energia_max(), 6, uira.energia / Jogo.energia_max(), 0, Color(0.2, 0.75, 0.62))
		var fr: Texture2D = Util.tex("res://assets/ui/frasco.png")
		var cheio: bool = Jogo.dados.frascos > 0
		tela.draw_texture_rect(fr, Rect2(22, 82, 34, 34), false, Color.WHITE if cheio else Color(0.35, 0.35, 0.35))
		_txt(Vector2(56, 112), str(Jogo.dados.frascos), 22, Estilo.CLARO if cheio else Estilo.FRACO)
		var x := 84.0
		for p in [["passo", "passo", 12.0], ["furia", "pesado", 14.0], [Jogo.poder_ativo(), "poder", 14.0 if Jogo.poder_ativo() == "chama" else 22.0], ["aguas", "", 0.0]]:
			if p[0] == "" or not Jogo.tem_poder(p[0]):
				continue
			tela.draw_texture_rect(Util.tex("res://assets/ui/poder_%s.png" % p[0]), Rect2(x, 80, 38, 38), false, Color.WHITE if uira.energia >= p[2] else Color(0.4, 0.4, 0.4))
			tela.draw_rect(Rect2(x, 80, 38, 38), Color(Estilo.OURO, 0.8), false, 1.0)
			if p[1] != "":
				var tc := Teclas.nome(p[1])
				var tt := 15 if tc.length() < 3 else 10
				_txt(Vector2(x + 36 - _f.get_string_size(tc, HORIZONTAL_ALIGNMENT_LEFT, -1, tt).x, 116), tc, tt, Estilo.CLARO)
			x += 44.0
		for p in Jogo.dados.armadura:      # pecas da armadura, menores, embaixo do frasco
			var i: int = Jogo.dados.armadura.find(p)
			tela.draw_texture_rect(Util.tex("res://assets/ui/%s.png" % p), Rect2(22 + i * 30, 124, 26, 26), false)
			tela.draw_rect(Rect2(22 + i * 30, 124, 26, 26), Color(Estilo.OURO, 0.6), false, 1.0)
		var es := str(int(_ess_vista))
		tela.draw_circle(Vector2(930, 508), 7 + sin(_t * 3), Color(0.3, 1, 0.6, 0.35))
		tela.draw_circle(Vector2(930, 508), 4, Color(0.7, 1, 0.8))
		_txt(Vector2(760, 516), es, 24, Estilo.CLARO, HORIZONTAL_ALIGNMENT_RIGHT, 154)
	if _chefe != "":
		_txt(Vector2(190, 484), _chefe, 21, Estilo.CLARO)
		_barra(Vector2(190, 494), 580, 11, _chefe_v, _chefe_atr, Color(0.72, 0.18, 0.10))
		tela.draw_rect(Rect2(190 + 289, 492, 2, 15), Estilo.OURO)
		if mapa.chefe:
			tela.draw_rect(Rect2(190, 510, 580 * clampf(mapa.chefe.postura / mapa.chefe.post_total, 0, 1), 2), Color(0.95, 0.8, 0.4))
	if _dica_t > 0 and _titulo_t <= 0 and not mapa.ocupado:
		_caixa_txt(_dica, 150, 20)
	if _conv_t > 0 and _conv != "":
		_caixa_txt("E    " + _conv, 462, 21)
	if _msg_t > 0:
		_txt(Vector2(0, 196), _msg, 25, Color(Estilo.OURO, clampf(_msg_t, 0, 1)), HORIZONTAL_ALIGNMENT_CENTER, 960)

func _caixa_txt(s: String, y: float, tam: int) -> void:
	var w := ceilf(_f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x) + 48
	var r := Rect2(roundf(480 - w * 0.5), y - 25, w, 38)
	tela.draw_rect(r, Color(0.02, 0.04, 0.04, 0.82))
	tela.draw_rect(r, Color(Estilo.OURO, 0.6), false, 1.0)
	_txt(Vector2(r.position.x, roundf(r.get_center().y + (_f.get_ascent(tam) - _f.get_descent(tam)) * 0.5)), s, tam, Estilo.CLARO, HORIZONTAL_ALIGNMENT_CENTER, w)

# ---------------------------------------------------------- transicoes
func escurece(a: float, dur: float) -> void:
	if dur <= 0.0:
		fade.color.a = a
		return
	var t := create_tween()
	t.tween_property(fade, "color:a", a, dur)
	await t.finished

func clarao(c: Color) -> void:
	if Jogo.cfg.flashes <= 0.01:
		return
	var r := ColorRect.new()
	r.color = Color(c, 0.75 * Jogo.cfg.flashes)
	r.set_anchors_preset(Control.PRESET_FULL_RECT)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(r)
	var t := create_tween()
	t.tween_property(r, "color:a", 0.0, 1.3)
	t.tween_callback(r.queue_free)

func _grande(a: String, b: String, ca: Color, y: float, fica: float) -> void:
	var c := Control.new()
	add_child(c)
	var l := Estilo.rotulo(a, 46, ca, true)
	l.size = Vector2(960, 60)
	l.position = Vector2(0, y)
	c.add_child(l)
	if b != "":
		var s := Estilo.rotulo(b, 24, Estilo.FRACO.lightened(0.3), true)
		s.size = Vector2(960, 30)
		s.position = Vector2(0, y + 58)
		c.add_child(s)
	c.modulate.a = 0
	var t := create_tween()
	t.tween_property(c, "modulate:a", 1.0, 0.6)
	t.tween_interval(fica)
	t.tween_property(c, "modulate:a", 0.0, 0.7)
	t.tween_callback(c.queue_free)

func titulo_regiao(n: String) -> void:
	_titulo_t = 2.4
	_grande(n, "Manaus, depois do Eclipse", Estilo.CLARO, 120, 1.3)
func titulo_chefe(n: String, s: String) -> void:
	_grande(n, s, Color(0.95, 0.5, 0.25), 330, 0.8)

func morte() -> void:
	var l := Estilo.rotulo("A FLORESTA ESPERA", 58, Color(0.72, 0.16, 0.13), true)
	l.size = Vector2(960, 80)
	l.position = Vector2(0, 220)
	l.modulate.a = 0
	l.z_index = 60
	add_child(l)
	var t := create_tween()
	t.tween_property(fade, "color:a", 1.0, 1.3)
	t.parallel().tween_property(l, "modulate:a", 1.0, 1.0)
	t.tween_interval(0.7)
	t.tween_property(l, "modulate:a", 0.0, 0.5)
	await t.finished

# ---------------------------------------------------------- dialogo
func fala(cena: Array, nomes: Dictionary) -> void:
	var c := Caixa.new()
	c.falas = cena
	c.nomes = nomes
	add_child(c)
	mapa.conversa = true
	await c.acabou
	mapa.conversa = false
	c.queue_free()

func conquista(icone: String, titulo: String, texto: String) -> void:
	var c := Conquista.new()
	c.icone = icone
	c.titulo = titulo
	c.texto = texto
	add_child(c)
	await c.acabou
	c.queue_free()

# ---------------------------------------------------------- menus
func pausa() -> void:
	get_tree().paused = true
	Som.toca("menu")
	var p := Painel.new()
	p.modo = "pausa"
	add_child(p)
	var r: String = await p.fechou
	p.queue_free()
	get_tree().paused = false
	if r == "sair":
		Jogo.salva()
		mapa.sair.emit("menu")

## Pergunta simples com sim ou nao.
func pergunta(texto: String, sim: String) -> bool:
	var f := Control.new()
	f.set_anchors_preset(Control.PRESET_FULL_RECT)
	f.draw.connect(func():
		f.draw_rect(Rect2(0, 0, 960, 540), Color(0, 0.02, 0.02, 0.5))
		Estilo.moldura(f, Rect2(230, 170, 500, 200)))
	add_child(f)
	var l := Estilo.rotulo(texto, 22, Estilo.CLARO, true)
	l.position = Vector2(250, 186)
	l.size = Vector2(460, 70)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	f.add_child(l)
	var li := Lista.new()
	li.largura = 420
	li.itens = [["sim", sim], ["voltar", "Agora não"]]
	li.position = Vector2(480, 272)
	f.add_child(li)
	var r: String = await li.escolheu
	f.queue_free()
	return r == "sim"

func menu_santuario(todos: Array, atual: String) -> String:
	var p := Painel.new()
	p.modo = "santuario"
	p.santuarios = todos
	p.atual = atual
	add_child(p)
	var r: String = await p.fechou
	p.queue_free()
	return r
