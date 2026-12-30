class_name Vfx
## Pecas dos efeitos: quadros com o shader dos poderes e particulas em pixel art. Nada aqui causa dano.

enum { COLUNA, ORBE, ARCO, ANEL, ONDA, SOPRO, MARCA, GARRA }
const MATERIAS := {"fogo": 0, "agua": 1, "magia": 2, "mata": 3, "terra": 4}
static var _branco: ImageTexture
static var _ruido: Texture2D
static var _shader: Shader

## Que materia combina com a cor, quando quem lanca nao diz.
static func materia_de(cor: Color) -> String:
	if cor.r > cor.b + 0.25:
		return "fogo" if cor.r > cor.g else "mata"
	if cor.g > cor.b + 0.1 and cor.g > cor.r:
		return "mata"
	return "magia"

static func _cores(m: ShaderMaterial, cor: Color, materia: String) -> void:
	var h := cor.h
	var b := Color.from_hsv(fposmod(h - (0.055 if materia == "fogo" and cor.r > cor.b else (-0.05 if materia in ["agua", "fogo"] else 0.06)), 1.0), minf(cor.s * 1.25, 1.0), 0.62 if materia != "agua" else 0.50)
	m.set_shader_parameter("borda", b)
	m.set_shader_parameter("meio", Color(cor, 1))
	m.set_shader_parameter("nucleo", (Color.from_hsv(fposmod(h + (0.05 if materia == "fogo" and cor.r > cor.b else 0.0), 1.0), cor.s * 0.35, 1.0)))

static func quadro(modo: int, tam: Vector2, cor: Color, materia := "") -> Sprite2D:
	if _branco == null:
		var i := Image.create(4, 4, false, Image.FORMAT_RGBA8)
		i.fill(Color.WHITE)
		_branco = ImageTexture.create_from_image(i)
		_ruido = load("res://assets/vfx/ruido.png")
		_shader = load("res://scripts/world/poder.gdshader")
	if materia == "":
		materia = materia_de(cor)
	var s := Sprite2D.new()
	s.texture = _branco
	s.scale = tam / 4.0
	var m := ShaderMaterial.new()
	m.shader = _shader
	m.set_shader_parameter("modo", modo)
	m.set_shader_parameter("materia", MATERIAS.get(materia, 2))
	m.set_shader_parameter("px", (tam / 2.0).ceil())
	m.set_shader_parameter("ruido", _ruido)
	m.set_shader_parameter("t", randf() * 10.0)
	_cores(m, cor, materia)
	s.material = m
	return s

static func pinta(s: Sprite2D, cor: Color, materia := "") -> void:
	_cores(s.material, cor, materia if materia != "" else materia_de(cor))

static func poe(s: Sprite2D, nome: String, v: Variant) -> void:
	(s.material as ShaderMaterial).set_shader_parameter(nome, v)

static func particulas(img: String, cor: Color, n: int, vida: float, soma := true) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.texture = load("res://assets/vfx/%s.png" % img)
	p.amount = maxi(n, 1)
	p.lifetime = vida
	p.color = cor
	p.local_coords = false
	p.lifetime_randomness = 0.5
	p.spread = 180.0
	p.gravity = Vector2.ZERO
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if soma:
		p.material = Util.aditivo()
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.25, 1.0])
	g.colors = PackedColorArray([Color(1.6, 1.6, 1.6, 1), Color(1, 1, 1, 0.95), Color(0.7, 0.5, 0.6, 0)])
	p.color_ramp = g
	return p

## Brasas que sobem sem parar em volta de quem queima.
static func brasas(cor: Color, n: int, ext: Vector2) -> CPUParticles2D:
	var p := particulas("brasa", cor, n, 0.9)
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = ext
	p.direction = Vector2.UP
	p.spread = 35.0
	p.gravity = Vector2(0, -120)
	p.initial_velocity_min = 15.0
	p.initial_velocity_max = 60.0
	p.scale_amount_min = 0.5
	p.scale_amount_max = 1.1
	return p

## Estouro unico: sai em todas as direcoes (ou para cima) e some sozinho.
static func jorro(pai: Node, onde: Vector2, img: String, cor: Color, n: int, vel: float, op := {}) -> CPUParticles2D:
	var p := particulas(img, cor, n, op.get("vida", 0.6), op.get("soma", true))
	p.position = onde
	p.z_index = op.get("z", 31)
	p.one_shot = true
	p.explosiveness = 0.92
	p.direction = op.get("dir", Vector2.UP)
	p.spread = op.get("abre", 180.0)
	p.gravity = Vector2(0, op.get("g", 0.0))
	p.initial_velocity_min = vel * 0.35
	p.initial_velocity_max = vel
	p.damping_min = op.get("freio", 0.0)
	p.damping_max = op.get("freio", 0.0) * 1.5
	p.scale_amount_min = op.get("tam", 1.0) * 0.6
	p.scale_amount_max = op.get("tam", 1.0) * 1.3
	p.angle_max = op.get("gira", 0.0)
	p.angular_velocity_max = op.get("gira", 0.0)
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = op.get("ext", Vector2(4, 4))
	pai.add_child(p)
	p.emitting = true
	p.finished.connect(p.queue_free)
	return p

## Espirro de agua: gotas que caem e espuma.
static func espirro(pai: Node, onde: Vector2, f := 1.0) -> void:
	jorro(pai, onde, "gota", Color(0.65, 0.93, 1), int(16 * f) + 4, 190.0 + 90.0 * f, {"dir": Vector2.UP, "abre": 48.0, "g": 720.0, "vida": 0.75, "ext": Vector2(14 * f + 4, 2)})
	jorro(pai, onde, "fumaca", Color(0.75, 0.95, 1, 0.55), int(5 * f) + 2, 50.0, {"abre": 85.0, "vida": 0.5, "ext": Vector2(20 * f, 2), "freio": 60.0})

## Pancada no chao: anel deitado, pedras que saltam, poeira e o que mais a materia pedir.
static func impacto(pai: Node, onde: Vector2, cor: Color, f := 1.0, materia := "") -> void:
	Efeito.solta(pai, onde + Vector2(0, -3), "onda_chao", {"tam": 120.0 * f, "cor": cor, "dur": 0.38, "materia": materia})
	Efeito.solta(pai, onde, "poeira", {"tam": 90.0 * f, "dur": 0.5})
	jorro(pai, onde, "brasa", Color(0.36, 0.31, 0.26), int(14 * f), 420.0, {"dir": Vector2.UP, "abre": 48.0, "g": 1100.0, "vida": 0.8, "tam": 1.9, "soma": false, "ext": Vector2(34 * f, 2), "z": 12})
	jorro(pai, onde, "brasa", cor, int(18 * f), 330.0, {"dir": Vector2.UP, "abre": 70.0, "g": 380.0, "vida": 0.6, "ext": Vector2(40 * f, 2)})

## Redemoinho de folhas: quem some na mata ou volta dela.
static func folhas(pai: Node, onde: Vector2, cor := Color(0.42, 0.62, 0.24), n := 22) -> void:
	for i in 2:
		var p := jorro(pai, onde + Vector2(0, -20 + i * 30), "folha", cor.lerp(Color(0.85, 0.45, 0.12), i * 0.6), n / 2, 170.0, {"vida": 0.9, "freio": 120.0, "g": 60.0, "soma": false, "gira": 420.0, "tam": 1.3, "ext": Vector2(22, 34)})
		p.orbit_velocity_min = 0.35
		p.orbit_velocity_max = 0.9
	jorro(pai, onde, "fumaca", Color(0.25, 0.34, 0.2, 0.5), 7, 70.0, {"vida": 0.6, "freio": 60.0, "soma": false, "ext": Vector2(16, 34)})
