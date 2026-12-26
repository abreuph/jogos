extends Node
## Som original sintetizado por tools/arte/sons.py. Musicas em ciclo com troca suave.
var _sons := {}
var _vozes: Array[AudioStreamPlayer] = []
var _mus: AudioStreamPlayer
var _amb: AudioStreamPlayer
var _qual := ""
var _qamb := ""

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 14:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_vozes.append(p)
	_mus = AudioStreamPlayer.new()
	add_child(_mus)
	_amb = AudioStreamPlayer.new()
	add_child(_amb)

func _pega(n: String) -> AudioStream:
	if not _sons.has(n):
		var c := "res://assets/audio/%s.wav" % n
		_sons[n] = load(c) if ResourceLoader.exists(c) else null
		if _sons[n] == null:
			push_warning("som ausente: " + n)
	return _sons[n]

func toca(n: String, db := 0.0, tom := 0.0) -> void:
	var s := _pega(n)
	if s == null:
		return
	for p in _vozes:
		if not p.playing:
			p.stream = s
			p.volume_db = db + linear_to_db(maxf(0.001, Jogo.cfg.efeitos))
			p.pitch_scale = tom if tom > 0.0 else randf_range(0.95, 1.06)
			p.play()
			return

func musica(n: String) -> void:
	if n == _qual:
		return
	_qual = n
	var t := create_tween()
	t.tween_property(_mus, "volume_db", -50.0, 0.5)
	t.tween_callback(func():
		_mus.stop()
		if _qual != "":
			_mus.stream = _laco("mus_" + _qual)
			_mus.volume_db = _vol()
			_mus.play())

func _laco(n: String) -> AudioStream:
	var s := _pega(n)
	if s is AudioStreamWAV:
		s.loop_mode = AudioStreamWAV.LOOP_FORWARD
		s.loop_begin = 0
		s.loop_end = int(s.get_length() * s.mix_rate)
	return s

func _vol() -> float:
	return linear_to_db(maxf(0.001, Jogo.cfg.musica)) - 5.0

func ambiente(n: String) -> void:
	if n == _qamb:
		return
	_qamb = n
	if n == "":
		_amb.stop()
		return
	_amb.stream = _laco("amb_" + n)
	_amb.volume_db = linear_to_db(maxf(0.001, Jogo.cfg.efeitos)) - 13.0
	_amb.play()

func atualiza() -> void:
	_mus.volume_db = _vol()
	_amb.volume_db = linear_to_db(maxf(0.001, Jogo.cfg.efeitos)) - 13.0
