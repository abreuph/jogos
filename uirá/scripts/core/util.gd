class_name Util
static var _b := {}
static var _ad: CanvasItemMaterial

static func brilho(n := 128) -> Texture2D:
	if not _b.has(n):
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.35, 0.7, 1.0])
		g.colors = PackedColorArray([Color.WHITE, Color(0.55, 0.55, 0.55), Color(0.14, 0.14, 0.14), Color.BLACK])
		var t := GradientTexture2D.new()
		t.gradient = g
		t.fill = GradientTexture2D.FILL_RADIAL
		t.fill_from = Vector2(0.5, 0.5)
		t.fill_to = Vector2(1.0, 0.5)
		t.width = n
		t.height = n
		_b[n] = t
	return _b[n]

static func aditivo() -> CanvasItemMaterial:
	if _ad == null:
		_ad = CanvasItemMaterial.new()
		_ad.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		_ad.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	return _ad

static func halo(cor: Color, tam: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = brilho(128)
	s.material = aditivo()
	s.modulate = cor
	s.scale = Vector2.ONE * tam / 128.0
	return s

static func luz(cor: Color, tam: float, forca := 0.8) -> PointLight2D:
	var l := PointLight2D.new()
	l.texture = brilho(256)
	l.color = cor
	l.texture_scale = tam / 256.0
	l.energy = forca
	return l

static var _tex := {}
## Guarda a textura em memoria: load() dentro de _draw() solta a textura antes de ela ser desenhada.
static func tex(caminho: String) -> Texture2D:
	if not _tex.has(caminho):
		_tex[caminho] = load(caminho)
	return _tex[caminho]
