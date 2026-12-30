extends Node
## Fluxo do jogo: menu -> abertura -> mapa (uma regiao emenda na outra) -> balanco.
var atual: Node

func _ready() -> void:
	vai("menu")

func vai(p: String) -> void:
	Engine.time_scale = 1.0
	get_tree().paused = false
	if atual:
		atual.queue_free()
		atual = null
	match p:
		"mapa":
			var m := Mapa.new()
			m.sair.connect(vai, CONNECT_DEFERRED)
			atual = m
		_:
			var t := Telas.new()
			t.modo = p
			t.sair.connect(vai, CONNECT_DEFERRED)
			atual = t
	add_child(atual)
