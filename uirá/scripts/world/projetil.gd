class_name Projetil
extends Node2D
## Projetil espiritual e raizes que brotam do chao.
var tipo := ""
var vel := Vector2.ZERO
var dano := 10.0
var do_uira := false
var t := 0.0
var bateu: Array = []
var espera := 0.7        # aviso antes da raiz brotar
var spr: Sprite2D

func setup(tp: String, onde: Vector2, v: Vector2, dn: float, amigo := false) -> void:
	tipo = tp
	position = onde
	vel = v
	dano = dn
	do_uira = amigo
	z_index = 12

func _ready() -> void:
	if tipo == "raiz":
		spr = Sprite2D.new()
		spr.texture = load("res://assets/environments/lanca_raiz.png")
		spr.centered = false
		spr.offset = Vector2(-spr.texture.get_width() * 0.5, -spr.texture.get_height() + 4)
		spr.scale = Vector2(1, 0)
		add_child(spr)
	else:
		add_child(Util.halo(Color(0.3, 1, 0.6), 120))
		add_child(Util.luz(Color(0.4, 1, 0.65), 260))

func _physics_process(d: float) -> void:
	t += d
	queue_redraw()
	if tipo == "raiz":
		if t < espera:
			return
		if t - d < espera:
			Som.toca("raiz", -5.0)
		var k := minf((t - espera) / 0.09, 1.0) * (1.0 - clampf((t - espera - 0.55) / 0.25, 0, 1))
		spr.scale.y = k
		if t < espera + 0.4:
			_bate(Rect2(global_position + Vector2(-20, -86), Vector2(40, 86)))
		if t > espera + 0.85:
			queue_free()
		return
	position += vel * d
	_bate(Rect2(global_position - Vector2(26, 12), Vector2(52, 24)))
	if t > 0.75:
		queue_free()

func _bate(r: Rect2) -> void:
	for o in Combate.alvos(self, r, Combate.C_FERIDO_INIMIGO if do_uira else Combate.C_FERIDO_UIRA):
		if o in bateu:
			continue
		bateu.append(o)
		if do_uira:
			o.recebe(dano * Jogo.dano_mult(), 16.0, self)
		else:
			o.recebe_golpe(dano, self, {"indefensavel": true})

func _draw() -> void:
	if tipo == "raiz":
		if t < espera:
			var k := t / espera
			draw_rect(Rect2(-22 * k, -3, 44 * k, 3), Color(1, 0.25, 0.15, 0.4 + 0.5 * absf(sin(t * 22))))
			for i in 4:
				draw_rect(Rect2((randf() - 0.5) * 40, -randf() * 18, 2, 2), Color(0.6, 0.4, 0.25, k))
	else:
		var s := signf(vel.x)
		draw_colored_polygon(PackedVector2Array([Vector2(34 * s, 0), Vector2(-4 * s, -8), Vector2(-60 * s, 0), Vector2(-4 * s, 8)]), Color(0.6, 1, 0.8, 0.9 - t))
