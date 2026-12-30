extends Node
## Estado global: progresso, salvamento seguro, configuracoes e entradas.

const VERSAO := 3
const ARQ := "user://uira_%d.save"
const CFG := "user://config.cfg"

signal mudou
signal aviso(texto: String)

var dados: Dictionary = {}
var espaco := 1
var cfg := {"musica": 0.7, "efeitos": 0.8, "tremor": 1.0, "flashes": 1.0, "tela_cheia": false, "texto": 1.0}
var teste := false

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_entradas()
	_le_cfg()
	novo()

func novo() -> void:
	dados = {"versao": VERSAO, "tempo": 0.0, "mortes": 0, "essencia": 0, "nivel": 1,
		"atributos": {"vitalidade": 0, "forca": 0, "resistencia": 0, "espirito": 0},
		"frascos": 3, "santuario": "", "santuarios": [], "poderes": [], "armadura": [],
		"feitos": {}, "memorias": [], "bestiario": {}, "perdida": {}, "mapa": "mindu", "chegou_por": "", "ativo": ""}

var _reg := {}
func regioes() -> Dictionary:
	if _reg.is_empty():
		_reg = JSON.parse_string(FileAccess.get_file_as_string("res://resources/regioes.json"))
	return _reg

## Textos (nomes, bestiario, memorias, dicas) de todas as regioes juntos.
var _txt := {}
func textos(qual: String) -> Dictionary:
	if _txt.is_empty():
		for r in regioes().ordem:
			var c := "res://resources/dialogos/%s.json" % r
			if not FileAccess.file_exists(c):
				continue
			var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(c))
			for k in ["nomes", "bestiario", "memorias", "dicas"]:
				_txt[k] = _txt.get(k, {}).merged(d.get(k, {}))
	return _txt[qual]

func mapa_de(r: String) -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string("res://resources/mapas/%s.json" % r))

# --- progresso ---
func feito(id: String) -> bool:
	return dados.feitos.has(id)

func marca(id: String) -> void:
	dados.feitos[id] = true
	mudou.emit()

func tem_poder(p: String) -> bool:
	return p in dados.poderes

func tem_peca(p: String) -> bool:
	return p in dados.armadura

func frascos_max() -> int:
	var n := 3
	for k in dados.feitos:
		if k.begins_with("frasco_"):
			n += 1
	return n

func ganha_essencia(n: int) -> void:
	dados.essencia += n
	mudou.emit()

func custo_nivel() -> int:
	return int(60 * pow(1.28, dados.nivel - 1))

func evolui(atr: String) -> bool:
	var c := custo_nivel()
	if dados.essencia < c:
		return false
	dados.essencia -= c
	dados.nivel += 1
	dados.atributos[atr] += 1
	mudou.emit()
	return true

func vida_max() -> float:
	return 100.0 + 14.0 * dados.atributos.vitalidade
func folego_max() -> float:
	return 100.0 + 9.0 * dados.atributos.resistencia
func energia_max() -> float:
	return 60.0 + 10.0 * dados.atributos.espirito
func dano_mult() -> float:
	return (1.0 + 0.11 * dados.atributos.forca) * (1.12 if feito("lanca_forjada") else 1.0)
func crit_mult() -> float:
	return 1.2 if tem_peca("ombreiras") else 1.0
func poder_mult() -> float:
	return 1.25 if tem_peca("bracadeiras") else 1.0
## Duas pecas da armadura reduzem o dano; quatro fazem o folego voltar mais depressa.
func defesa_mult() -> float:
	return (0.95 if tem_peca("elmo") else 1.0) * (0.95 if dados.armadura.size() >= 2 else 1.0)
func folego_mult() -> float:
	return 1.2 if dados.armadura.size() >= 4 else 1.0
## Poderes que se usam com a mesma tecla.
func ativos() -> Array:
	return dados.poderes.filter(func(p): return p in ["chama", "reflexo"])
func poder_ativo() -> String:
	var a := ativos()
	return "" if a.is_empty() else (dados.ativo if dados.ativo in a else a[0])

# --- salvamento: grava num temporario, confere, guarda o anterior como .bak ---
func salva() -> bool:
	if teste:
		return true
	var alvo := ARQ % espaco
	var tmp := alvo + ".tmp"
	var texto := JSON.stringify(dados)
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if f == null:
		aviso.emit("Não consegui salvar o jogo!")
		return false
	f.store_string(JSON.stringify({"soma": texto.md5_text(), "dados": texto}))
	f.close()
	if _le(tmp).is_empty():
		aviso.emit("Não consegui salvar o jogo!")
		return false
	if not _le(alvo).is_empty():      # um arquivo estragado nunca substitui a copia boa
		DirAccess.copy_absolute(alvo, alvo + ".bak")
	return DirAccess.rename_absolute(tmp, alvo) == OK

func _le(caminho: String) -> Dictionary:
	if not FileAccess.file_exists(caminho):
		return {}
	var v: Variant = JSON.parse_string(FileAccess.get_file_as_string(caminho))
	if not (v is Dictionary) or not v.has("dados") or str(v.dados).md5_text() != v.get("soma", ""):
		return {}
	var d: Variant = JSON.parse_string(v.dados)
	return d if d is Dictionary else {}

func espia(n: int) -> Dictionary:
	var d := _le(ARQ % n)
	return d if not d.is_empty() else _le((ARQ % n) + ".bak")

## Existe arquivo no espaco, mas nem ele nem a copia podem ser lidos.
func estragado(n: int) -> bool:
	return FileAccess.file_exists(ARQ % n) and espia(n).is_empty()

func carrega(n: int) -> bool:
	var d := espia(n)
	if d.is_empty():
		return false
	espaco = n
	novo()
	for k in d:
		dados[k] = d[k]
	for k in ["mortes", "essencia", "nivel", "frascos"]:
		dados[k] = int(dados[k])
	for k in dados.atributos:
		dados.atributos[k] = int(dados.atributos[k])
	if feito("curupira") and not tem_poder("passo"):      # arquivos antigos podiam vencer o chefe sem receber o poder
		dados.poderes.append("passo")
	if int(dados.versao) < 2 and dados.perdida.has("x"):      # o parque cresceu em 29/12: a essencia caida acompanha o lugar onde ficou
		var x: float = dados.perdida.x / 32.0
		dados.perdida.x += (32.0 if x >= 40.0 else 0.0) * 32.0 + (56.0 if x >= 149.0 else 0.0) * 32.0
	dados.versao = VERSAO
	return true

func apaga(n: int) -> void:
	for s in ["", ".bak", ".tmp"]:
		var p: String = (ARQ % n) + s
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(p)

# --- configuracoes ---
func _le_cfg() -> void:
	var c := ConfigFile.new()
	if c.load(CFG) == OK:
		for k in cfg:
			cfg[k] = c.get_value("geral", k, cfg[k])
	aplica_cfg()

func salva_cfg() -> void:
	var c := ConfigFile.new()
	for k in cfg:
		c.set_value("geral", k, cfg[k])
	c.save(CFG)
	aplica_cfg()

func aplica_cfg() -> void:
	if DisplayServer.get_name() != "headless":
		var m := DisplayServer.WINDOW_MODE_FULLSCREEN if cfg.tela_cheia else DisplayServer.WINDOW_MODE_WINDOWED
		if DisplayServer.window_get_mode() != m:
			DisplayServer.window_set_mode(m)

func _unhandled_key_input(e: InputEvent) -> void:
	if e.is_action_pressed("tela_cheia"):
		cfg.tela_cheia = not cfg.tela_cheia
		salva_cfg()

var _eixo_preso := {}

## Aperto unico: o analogico e os gatilhos mandam varios eventos por empurrao, e so o primeiro conta.
func apertou(e: InputEvent, a: String) -> bool:
	if not e.is_action_pressed(a):
		return false
	if not e is InputEventJoypadMotion:
		return true
	if not Input.is_action_just_pressed(a) or _eixo_preso.has(a):
		return false
	_eixo_preso[a] = true
	return true

func _process(_d: float) -> void:
	for a in _eixo_preso.keys():      # so vale de novo depois de o eixo voltar bem abaixo do ponto de apertar
		if Input.get_action_raw_strength(a) < 0.25:
			_eixo_preso.erase(a)

# --- entradas: teclado, mouse e controle ---
func _entradas() -> void:
	var t := {
		"esquerda": [KEY_A, KEY_LEFT], "direita": [KEY_D, KEY_RIGHT], "cima": [KEY_W, KEY_UP], "baixo": [KEY_S, KEY_DOWN],
		"pular": [KEY_SPACE], "leve": [KEY_J], "pesado": [KEY_K], "defender": [KEY_L], "esquivar": [KEY_SHIFT, KEY_I],
		"passo": [KEY_U, KEY_C], "curar": [KEY_Q, KEY_R], "interagir": [KEY_E], "andar": [KEY_CTRL], "poder": [KEY_F], "trocar": [KEY_TAB, KEY_G],
		"pausar": [KEY_ESCAPE, KEY_P], "confirmar": [KEY_ENTER, KEY_SPACE, KEY_E, KEY_J], "voltar": [KEY_ESCAPE, KEY_BACKSPACE], "tela_cheia": [KEY_F11]}
	var b := {
		"esquerda": JOY_BUTTON_DPAD_LEFT, "direita": JOY_BUTTON_DPAD_RIGHT, "cima": JOY_BUTTON_DPAD_UP, "baixo": JOY_BUTTON_DPAD_DOWN,
		"pular": JOY_BUTTON_A, "leve": JOY_BUTTON_X, "pesado": JOY_BUTTON_Y, "defender": JOY_BUTTON_LEFT_SHOULDER, "esquivar": JOY_BUTTON_B,
		"passo": JOY_BUTTON_RIGHT_SHOULDER, "curar": JOY_BUTTON_LEFT_STICK, "poder": JOY_BUTTON_RIGHT_STICK, "trocar": JOY_BUTTON_BACK, "pausar": JOY_BUTTON_START,
		"confirmar": JOY_BUTTON_A, "voltar": JOY_BUTTON_B}
	for a in t:
		if not InputMap.has_action(a):
			InputMap.add_action(a, 0.4)
		for k in t[a]:
			var e := InputEventKey.new()
			e.physical_keycode = k
			InputMap.action_add_event(a, e)
		if b.has(a):
			var j := InputEventJoypadButton.new()
			j.button_index = b[a]
			InputMap.action_add_event(a, j)
	for par in [["leve", MOUSE_BUTTON_LEFT], ["pesado", MOUSE_BUTTON_RIGHT]]:
		var m := InputEventMouseButton.new()
		m.button_index = par[1]
		InputMap.action_add_event(par[0], m)
	for par in [["esquerda", JOY_AXIS_LEFT_X, -1.0], ["direita", JOY_AXIS_LEFT_X, 1.0], ["cima", JOY_AXIS_LEFT_Y, -1.0], ["baixo", JOY_AXIS_LEFT_Y, 1.0], ["curar", JOY_AXIS_TRIGGER_LEFT, 1.0], ["interagir", JOY_AXIS_TRIGGER_RIGHT, 1.0]]:
		var m := InputEventJoypadMotion.new()
		m.axis = par[1]
		m.axis_value = par[2]
		InputMap.action_add_event(par[0], m)
