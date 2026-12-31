class_name Teclas
## Controles que o jogador pode trocar. Cada entrada e um codigo curto: "k65" tecla, "m1" botao do mouse, "b0" botao do controle, "a5+" eixo do controle.
## Os menus tambem aceitam sempre setas, ENTER e ESC (acoes menu_*), entao nunca da para se trancar do lado de fora.
const ACOES := [["esquerda", "Andar para a esquerda"], ["direita", "Andar para a direita"], ["cima", "Cima"], ["baixo", "Baixo"], ["pular", "Pular"], ["correr", "Correr (segurar)"],
	["leve", "Ataque leve"], ["pesado", "Ataque pesado"], ["defender", "Defender e aparar"], ["esquivar", "Esquivar"], ["curar", "Curar"], ["interagir", "Interagir"],
	["passo", "Passo Fantasma"], ["poder", "Usar poder"], ["trocar", "Trocar poder"], ["andar", "Andar devagar"], ["pausar", "Pausar"]]
const PADRAO := {
	"esquerda": ["k65", "k4194319", "b13", "a0-"], "direita": ["k68", "k4194321", "b14", "a0+"], "cima": ["k87", "k4194320", "b11", "a1-"], "baixo": ["k83", "k4194322", "b12", "a1+"],
	"pular": ["k32", "b0"], "correr": [], "leve": ["k74", "m1", "b2"], "pesado": ["k75", "m2", "b3"], "defender": ["k76", "b9"], "esquivar": ["k4194325", "k73", "b1"],
	"curar": ["k81", "k82", "b7", "a4+"], "interagir": ["k69", "a5+"], "passo": ["k85", "k67", "b10"], "poder": ["k70", "b8"], "trocar": ["k4194306", "k71", "b4"],
	"andar": ["k4194326"], "pausar": ["k80", "b6"]}
const FIXAS := {
	"confirmar": ["k4194309", "k4194310", "k32", "k69", "k74", "b0"], "voltar": ["k4194305", "k4194308", "b1"], "tela_cheia": ["k4194342"],
	"menu_esquerda": ["k4194319", "b13", "a0-"], "menu_direita": ["k4194321", "b14", "a0+"], "menu_cima": ["k4194320", "b11", "a1-"], "menu_baixo": ["k4194322", "b12", "a1+"]}
const TECLA := {KEY_SPACE: "ESPAÇO", KEY_SHIFT: "SHIFT", KEY_CTRL: "CTRL", KEY_ALT: "ALT", KEY_TAB: "TAB", KEY_ENTER: "ENTER", KEY_KP_ENTER: "ENTER (num)", KEY_BACKSPACE: "BACKSPACE", KEY_ESCAPE: "ESC",
	KEY_LEFT: "SETA ESQ.", KEY_RIGHT: "SETA DIR.", KEY_UP: "SETA CIMA", KEY_DOWN: "SETA BAIXO", KEY_CAPSLOCK: "CAPS", KEY_DELETE: "DEL", KEY_INSERT: "INS", KEY_HOME: "HOME", KEY_END: "END", KEY_PAGEUP: "PG CIMA", KEY_PAGEDOWN: "PG BAIXO"}
const RATO := {1: "MOUSE ESQ.", 2: "MOUSE DIR.", 3: "MOUSE MEIO", 4: "RODA CIMA", 5: "RODA BAIXO", 8: "MOUSE 4", 9: "MOUSE 5"}
const BOTAO := {0: "A", 1: "B", 2: "X", 3: "Y", 4: "VIEW", 5: "GUIA", 6: "MENU", 7: "L3", 8: "R3", 9: "LB", 10: "RB", 11: "CRUZ CIMA", 12: "CRUZ BAIXO", 13: "CRUZ ESQ.", 14: "CRUZ DIR."}
const EIXO := {"a0-": "ANALÓGICO ESQ.", "a0+": "ANALÓGICO DIR.", "a1-": "ANALÓGICO CIMA", "a1+": "ANALÓGICO BAIXO", "a2-": "ANALÓG. 2 ESQ.", "a2+": "ANALÓG. 2 DIR.", "a3-": "ANALÓG. 2 CIMA", "a3+": "ANALÓG. 2 BAIXO", "a4+": "LT", "a5+": "RT"}
static var no_controle := false      # o que o jogador usou por ultimo decide que nome aparece nas dicas

static func viu(e: InputEvent) -> void:
	if e is InputEventKey or e is InputEventMouseButton:
		no_controle = false
	elif e is InputEventJoypadButton or (e is InputEventJoypadMotion and absf(e.axis_value) > 0.5):
		no_controle = true

static func de(a: String) -> Array:
	return Jogo.cfg.teclas.get(a, PADRAO.get(a, []))

static func do_controle(c: String) -> bool:
	return c[0] == "b" or c[0] == "a"

static func evento(c: String) -> InputEvent:
	match c[0]:
		"k":
			var e := InputEventKey.new()
			e.physical_keycode = int(c.substr(1)) as Key
			return e
		"m":
			var e := InputEventMouseButton.new()
			e.button_index = int(c.substr(1)) as MouseButton
			return e
		"b":
			var e := InputEventJoypadButton.new()
			e.device = -1
			e.button_index = int(c.substr(1)) as JoyButton
			return e
	var e := InputEventJoypadMotion.new()
	e.device = -1
	e.axis = int(c.substr(1, 1)) as JoyAxis
	e.axis_value = -1.0 if c.ends_with("-") else 1.0
	return e

## Codigo do que foi apertado ("" se nao serve para um controle).
static func codigo(e: InputEvent) -> String:
	if e is InputEventKey and e.pressed and not e.echo:
		return "k%d" % (e.physical_keycode if e.physical_keycode != 0 else e.keycode)
	if e is InputEventMouseButton and e.pressed:
		return "m%d" % e.button_index
	if e is InputEventJoypadButton and e.pressed:
		return "b%d" % e.button_index
	if e is InputEventJoypadMotion and absf(e.axis_value) > 0.6:
		return "a%d%s" % [e.axis, "+" if e.axis_value > 0.0 else "-"]
	return ""

static func aplica() -> void:
	for grupo in [PADRAO, FIXAS]:
		for a in grupo:
			if not InputMap.has_action(a):
				InputMap.add_action(a, 0.4)
			if Input.is_action_pressed(a):
				Input.action_release(a)
			InputMap.action_erase_events(a)
			for c in (de(a) if grupo == PADRAO else FIXAS[a]):
				InputMap.action_add_event(a, evento(c))
	InputMap.action_add_event("pausar", evento("k4194305"))      # ESC sempre pausa

## Confirmar nos menus. ENTER e A valem sempre; J, E e ESPACO so quando o jogador nao os usa para andar.
static func confirma(e: InputEvent) -> bool:
	if not e.is_action_pressed("confirmar") or e.is_echo():
		return false
	if e is InputEventKey and not e.physical_keycode in [KEY_ENTER, KEY_KP_ENTER]:
		for a in ["esquerda", "direita", "cima", "baixo"]:
			if e.is_action(a):
				return false
	return true

## Nome da acao que ficaria sem nenhuma tecla se "a" pegasse c, ou "". Correr (dois toques) e andar devagar podem ficar vazias.
static func orfa(a: String, c: String) -> String:
	var pad := do_controle(c)
	if not nomes(a, pad).is_empty():      # tem uma antiga para dar em troca
		return ""
	for par in ACOES:
		if par[0] != a and not par[0] in ["correr", "andar"] and de(par[0]).filter(func(x): return do_controle(x) == pad) == [c]:
			return par[1]
	return ""

## Troca a primeira entrada (de teclado/mouse ou do controle) da acao. Quem usava essa tecla fica com a antiga: nada fica sem tecla por acidente.
## Devolve a acao que cedeu a tecla, ou "".
static func troca(a: String, c: String) -> String:
	var pad := do_controle(c)
	var meu := de(a).duplicate()
	var velho := ""
	for x in meu:
		if do_controle(x) == pad:
			velho = x
			break
	if velho == c:
		return ""
	var cedeu := ""
	for par in ACOES:
		var o: String = par[0]
		if o == a or not c in de(o):
			continue
		var dela := de(o).duplicate()
		var i := dela.find(c)
		dela.remove_at(i)
		if velho != "" and dela.filter(func(x): return do_controle(x) == pad).is_empty():
			dela.insert(i, velho)
		Jogo.cfg.teclas[o] = dela
		cedeu = o
	meu.erase(c)
	if velho != "":
		meu[meu.find(velho)] = c
	else:
		meu.append(c)
	Jogo.cfg.teclas[a] = meu
	aplica()
	return cedeu

static func restaura() -> void:
	Jogo.cfg.teclas = {}
	aplica()

static func nome_de(c: String) -> String:
	match c[0]:
		"k":
			var k := int(c.substr(1))
			if TECLA.has(k):
				return TECLA[k]
			var v := DisplayServer.keyboard_get_keycode_from_physical(k as Key) if DisplayServer.get_name() != "headless" and not OS.has_feature("web") else k
			var s := OS.get_keycode_string((v if v != 0 else k) as Key).to_upper()
			return s if s != "" else "TECLA %d" % k
		"m":
			return RATO.get(int(c.substr(1)), "MOUSE " + c.substr(1))
		"b":
			return BOTAO.get(int(c.substr(1)), "BOTÃO " + c.substr(1))
	return EIXO.get(c, "EIXO " + c.substr(1))

static func nomes(a: String, pad: bool) -> Array:
	return de(a).filter(func(c): return do_controle(c) == pad).map(nome_de)

## Nome curto da tecla de uma acao no aparelho em uso.
static func nome(a: String) -> String:
	var n := nomes(a, no_controle)
	if n.is_empty():
		n = nomes(a, not no_controle)
	return n[0] if not n.is_empty() else "—"

## Troca {pular}, {leve}... pelo nome da tecla de verdade.
static func texto(s: String) -> String:
	if not "{" in s:
		return s
	s = s.replace("{mover}", "ANALÓGICO" if no_controle else " / ".join([nome("esquerda"), nome("direita")]))
	for a in PADRAO:
		s = s.replace("{%s}" % a, nome(a))
	return s.replace("{confirmar}", "A" if no_controle else "ENTER").replace("{voltar}", "B" if no_controle else "ESC")
