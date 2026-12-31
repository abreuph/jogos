class_name Folha
## Monta SpriteFrames a partir do atlas + metadados gerados por tools/arte/monta.py.
static var _cache := {}

static func meta(nome: String) -> Dictionary:
	if not _cache.has(nome):
		var m: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/spritesheets/%s.json" % nome))
		var tex: Texture2D = load("res://assets/spritesheets/%s.png" % nome)
		var sf := SpriteFrames.new()
		sf.remove_animation("default")
		var cw := int(m.celula[0]); var ch := int(m.celula[1]); var col := int(m.colunas)
		for a in m.anims:
			sf.add_animation(a)
			sf.set_animation_speed(a, 60.0)
			sf.set_animation_loop(a, m.anims[a].loop)
			for q in m.anims[a].quadros:
				var at := AtlasTexture.new()
				at.atlas = tex
				var i := int(q[0])
				at.region = Rect2((i % col) * cw, (i / col) * ch, cw, ch)
				sf.add_frame(a, at, float(q[1]))
		if m.has("larguras"):      # quanto o desenho ocupa em cada quadro (tools/larguras.py)
			var l := {}
			for a in m.anims:
				l[a] = m.anims[a].quadros.map(func(q): return m.larguras[int(q[0])])
			sf.set_meta("larguras", l)
		m["frames"] = sf
		_cache[nome] = m
	return _cache[nome]

static func cria(nome: String) -> AnimatedSprite2D:
	var m := meta(nome)
	var s := AnimatedSprite2D.new()
	s.sprite_frames = m.frames
	s.centered = false
	s.offset = Vector2(-m.pivo[0], -m.pivo[1])
	return s
