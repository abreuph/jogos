class_name Combate
## Regras comuns de golpe: consulta de area, hitstop, tremor e efeitos.
const C_TERRENO := 1
const C_PLATAFORMA := 2
const C_CORPO := 4
const C_FERIDO_UIRA := 8
const C_FERIDO_INIMIGO := 16
const C_BARREIRA := 32

## Devolve os donos (nos com `recebe`) atingidos por um retangulo global.
static func alvos(no: Node2D, r: Rect2, camada: int) -> Array:
	var f := RectangleShape2D.new()
	f.size = r.size
	var q := PhysicsShapeQueryParameters2D.new()
	q.shape = f
	q.transform = Transform2D(0.0, r.get_center())
	q.collision_mask = camada
	q.collide_with_areas = true
	q.collide_with_bodies = false
	var out := []
	for h in no.get_world_2d().direct_space_state.intersect_shape(q, 16):
		var d: Node = h.collider.get_meta("dono")
		if d and not d in out:
			out.append(d)
	return out

## Ha parede ou barreira entre os dois? So conta se peito, cabeca e meio do corpo estiverem tapados (degrau e teto nao protegem).
static func tapado(no: Node2D, alvo: Node2D) -> bool:
	var de := no.global_position
	var para := alvo.global_position
	for r in [[de + Vector2(0, -44), para + Vector2(0, -44)], [de + Vector2(0, -80), para + Vector2(0, -80)], [no.centro(), alvo.centro()]]:
		var q := PhysicsRayQueryParameters2D.create(r[0], r[1], C_TERRENO | C_BARREIRA)
		if no.get_world_2d().direct_space_state.intersect_ray(q).is_empty():
			return false
	return true

static func area_ferida(dono: Node2D, tam: Vector2, centro: Vector2, camada: int) -> Area2D:
	var a := Area2D.new()
	a.collision_layer = camada
	a.collision_mask = 0
	a.monitoring = false
	a.set_meta("dono", dono)
	var c := CollisionShape2D.new()
	var f := RectangleShape2D.new()
	f.size = tam
	c.shape = f
	c.position = centro
	a.add_child(c)
	dono.add_child(a)
	return a

static func corpo(dono: Node2D, tam: Vector2) -> void:
	var c := CollisionShape2D.new()
	var f := RectangleShape2D.new()
	f.size = tam
	c.shape = f
	c.position = Vector2(0, -tam.y * 0.5)
	dono.add_child(c)
