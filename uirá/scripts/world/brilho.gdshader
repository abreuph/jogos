shader_type canvas_item;
// Clarao de dano, dissolucao na morte e transparencia de fantasma.
uniform float branco : hint_range(0.0, 1.0) = 0.0;
uniform float some : hint_range(0.0, 1.0) = 0.0;
uniform vec4 tinta : source_color = vec4(1.0, 1.0, 1.0, 0.0);
uniform vec4 clarao : source_color = vec4(0.85, 1.0, 0.9, 1.0);
uniform float chao = 1000000.0;      // abaixo desta altura o corpo esta dentro da terra ou da agua
varying float wy;
varying vec4 cor;      // em fragment() COLOR ja vem multiplicado pela textura: guarda aqui so o modulate
void vertex() { cor = COLOR; wy = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).y; }
void fragment() {
	if (wy > chao) { discard; }
	vec4 c = texture(TEXTURE, UV);
	vec2 p = floor(UV / TEXTURE_PIXEL_SIZE / 2.0);
	float n = fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
	if (some > 0.0 && n < some) { discard; }
	c.rgb = mix(c.rgb, clarao.rgb, branco * 0.85);
	c.rgb = mix(c.rgb, tinta.rgb, tinta.a);
	if (some > 0.0 && n < some + 0.12) { c.rgb = vec3(0.4, 1.0, 0.65); }
	COLOR = c * cor;
}
