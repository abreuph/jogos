class_name Estilo
const OURO := Color(0.86, 0.72, 0.42)
const CLARO := Color(0.92, 0.89, 0.78)
const FRACO := Color(0.62, 0.62, 0.54)
const VERDE := Color(0.36, 0.95, 0.6)
const ESCURO := Color(0.035, 0.05, 0.05, 0.93)
static var _f: FontVariation

static func fonte() -> Font:
	if _f == null:
		_f = FontVariation.new()
		_f.base_font = load("res://assets/fonts/cormorant-garamond.woff2")
		_f.variation_opentype = {"wght": 700}
	return _f

static func rotulo(txt: String, tam: int, cor := CLARO, meio := false) -> Label:
	var l := Label.new()
	l.text = txt
	l.add_theme_font_override("font", fonte())
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_color", cor)
	l.add_theme_color_override("font_outline_color", Color(0.01, 0.02, 0.02, 0.9))
	l.add_theme_constant_override("outline_size", 5)
	l.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	if meio:
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	return l

## Moldura de madeira escura com fio dourado e cantos verdes.
static func moldura(c: CanvasItem, r: Rect2, a := 1.0) -> void:
	c.draw_rect(r, Color(ESCURO, ESCURO.a * a))
	c.draw_rect(r, Color(0.2, 0.14, 0.08, a), false, 5.0)
	c.draw_rect(r.grow(-3), Color(OURO, 0.75 * a), false, 1.0)
	for p in [r.position, r.position + Vector2(r.size.x, 0), r.end, r.position + Vector2(0, r.size.y)]:
		c.draw_colored_polygon(PackedVector2Array([p + Vector2(0, -7), p + Vector2(7, 0), p + Vector2(0, 7), p + Vector2(-7, 0)]), Color(OURO, a))
		c.draw_rect(Rect2(p - Vector2(2, 2), Vector2(4, 4)), Color(VERDE, a))
