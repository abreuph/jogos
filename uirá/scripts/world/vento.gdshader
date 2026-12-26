shader_type canvas_item;
uniform float forca = 1.5;
uniform float fase = 0.0;
varying vec4 cor;      // em fragment() COLOR ja vem multiplicado pela textura: guarda aqui so o modulate
void vertex() { cor = COLOR; }
void fragment() {
	float k = pow(1.0 - UV.y, 1.5);
	float o = sin(TIME * 1.3 + fase + UV.y * 5.0) + 0.5 * sin(TIME * 2.7 + fase * 2.0 + UV.y * 11.0);
	vec2 uv = UV + vec2(floor(o * forca * k + 0.5) * TEXTURE_PIXEL_SIZE.x, 0.0);
	COLOR = (uv.x < 0.0 || uv.x > 1.0) ? vec4(0.0) : texture(TEXTURE, uv) * cor;
}
