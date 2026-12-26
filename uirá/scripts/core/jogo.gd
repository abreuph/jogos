extends Node
## Estado global: progresso, salvamento seguro, configuracoes e entradas.

const VERSAO := 1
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
		"feitos": {}, "memorias": [], "bestiario": {}, "perdida": {}}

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
	return 1.0 + 0.11 * dados.atributos.forca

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
	if FileAccess.file_exists(alvo):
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

# --- entradas: teclado, mouse e controle ---
func _entradas() -> void:
	var t := {
		"esquerda": [KEY_A, KEY_LEFT], "direita": [KEY_D, KEY_RIGHT], "cima": [KEY_W, KEY_UP], "baixo": [KEY_S, KEY_DOWN],
		"pular": [KEY_SPACE], "leve": [KEY_J], "pesado": [KEY_K], "defender": [KEY_L], "esquivar": [KEY_SHIFT, KEY_I],
		"passo": [KEY_U, KEY_C], "curar": [KEY_Q, KEY_R], "interagir": [KEY_E], "andar": [KEY_CTRL],
		"pausar": [KEY_ESCAPE, KEY_P], "confirmar": [KEY_ENTER, KEY_SPACE, KEY_E, KEY_J], "voltar": [KEY_ESCAPE, KEY_BACKSPACE], "tela_cheia": [KEY_F11]}
	var b := {
		"esquerda": JOY_BUTTON_DPAD_LEFT, "direita": JOY_BUTTON_DPAD_RIGHT, "cima": JOY_BUTTON_DPAD_UP, "baixo": JOY_BUTTON_DPAD_DOWN,
		"pular": JOY_BUTTON_A, "leve": JOY_BUTTON_X, "pesado": JOY_BUTTON_Y, "defender": JOY_BUTTON_LEFT_SHOULDER, "esquivar": JOY_BUTTON_B,
		"passo": JOY_BUTTON_RIGHT_SHOULDER, "curar": JOY_BUTTON_LEFT_STICK, "interagir": JOY_BUTTON_RIGHT_STICK, "pausar": JOY_BUTTON_START,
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
