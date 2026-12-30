class_name Eco
extends Node2D
## Reflexo Espiritual: copia parada de Uira. Os inimigos o atacam no lugar dele; some com o tempo ou depois de tres golpes.
var mundo: Node
var lado := 1.0
var estado := "livre"
var velocity := Vector2.ZERO
var vida := 3
var t := 0.0
var spr: AnimatedSprite2D

func _ready() -> void:
	spr = Folha.cria("uira")
	spr.play("defende")
	spr.scale.x = lado
	spr.modulate = Color(0.75, 0.6, 1.0, 0.75)
	spr.material = Util.aditivo()
	z_index = 5
	add_child(spr)
	add_child(Util.luz(Color(0.8, 0.6, 1), 220, 0.7))
	Combate.area_ferida(self, Vector2(28, 80), Vector2(0, -42), Combate.C_FERIDO_UIRA)

func _physics_process(d: float) -> void:
	t += d
	var chao: float = mundo.chao_abaixo(position.x, position.y - 8.0)
	if chao < INF and position.y < chao - 1.0:
		position.y = minf(position.y + 500.0 * d, chao - 1.0)
	spr.modulate.a = 0.6 + 0.15 * sin(t * 9.0)
	if t > 6.0:
		acaba()

func centro() -> Vector2:
	return global_position + Vector2(0, -44)

func recebe_golpe(_dano: float, _de: Node2D, _op := {}) -> String:
	if estado == "morto":
		return "nada"
	vida -= 1
	Efeito.solta(get_parent(), centro(), "faisca", {"tam": 50.0, "cor": Color(0.8, 0.6, 1)})
	if vida <= 0:
		acaba()
	return "dano"

func acaba() -> void:
	if estado == "morto":
		return
	estado = "morto"
	Efeito.solta(get_parent(), centro(), "essencia", {"tam": 70.0, "cor": Color(0.8, 0.6, 1)})
	queue_free()
