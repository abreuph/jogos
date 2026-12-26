class_name Taina
extends Node2D
## Espirito guia: segue Uira e muda de cor perto da corrupcao.
var uira: Uira
var t := 0.0
var spr: AnimatedSprite2D

func _ready() -> void:
	add_child(Util.halo(Color(0.3, 0.9, 0.5, 0.35), 90))
	spr = Folha.cria("taina")
	spr.material = Util.aditivo()
	add_child(spr)
	spr.play("voa")
	add_child(Util.luz(Color(0.5, 1, 0.65), 240, 0.6))

func _process(d: float) -> void:
	t += d
	var alvo := uira.global_position + Vector2(-uira.lado * 46, -116 + sin(t * 2.1) * 9)
	var v := alvo - global_position
	if v.length() > 900:
		global_position = alvo
	global_position += v * (1.0 - exp(-3.2 * d))
	var quer := signf(v.x) if absf(v.x) > 26 else uira.lado
	spr.scale.x = quer
	rotation = clampf(v.x * 0.002, -0.25, 0.25)
