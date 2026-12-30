shader_type canvas_item;
// Agua rasa das arenas: superficie que ondula, corpo que tinge as pernas, reflexo do que esta acima e espuma na crista.
uniform sampler2D tela : hint_screen_texture, repeat_disable, filter_nearest;
uniform float h[74];
uniform float nivel = 12.0;
uniform vec2 tam = vec2(1152.0, 96.0);
uniform vec4 cor : source_color = vec4(0.10, 0.34, 0.40, 1.0);
uniform vec4 luz : source_color = vec4(0.65, 0.95, 1.0, 1.0);
uniform float t = 0.0;
void fragment() {
	vec2 p = vec2(UV.x * tam.x, (1.0 - UV.y) * tam.y);
	float esc = 1.0 / max(abs(dFdy(p.y)), 0.0001);      // pontos da tela por ponto do mundo
	p = floor(p * 0.5) * 2.0;
	float c = clamp(p.x / tam.x * 73.0, 0.0, 72.99);
	int i = int(c);
	float sup = nivel + mix(h[i], h[i + 1], fract(c)) + sin(p.x * 0.035 + t * 1.9) * 1.6 + sin(p.x * 0.013 - t * 1.1) * 1.4;
	float dep = sup - p.y;
	if (dep < 0.0) { discard; }
	vec2 tr = vec2(sin(p.y * 0.55 + t * 3.0) * (1.0 + dep * 0.10) * esc * SCREEN_PIXEL_SIZE.x, 0.0);
	vec3 fundo = textureLod(tela, SCREEN_UV + tr, 0.0).rgb;
	vec3 ref = textureLod(tela, vec2(SCREEN_UV.x, SCREEN_UV.y - 2.0 * dep * 1.9 * esc * SCREEN_PIXEL_SIZE.y) + tr * 1.6, 0.0).rgb;
	vec3 o = mix(fundo, cor.rgb, 0.42 + min(dep * 0.007, 0.22));
	o = mix(o, ref * mix(vec3(1.0), luz.rgb, 0.35) * 1.15, 0.42);
	float r = sin(p.x * 0.05 + t * 1.3 + p.y * 0.5) * sin(p.x * 0.021 - t * 0.7);      // riscos de luz
	o += luz.rgb * step(0.80, r) * step(4.0, dep) * 0.22;
	float inc = abs(h[i + 1] - h[i]);
	o = mix(o, luz.rgb, step(dep, 2.1) * (0.62 + min(inc * 0.12, 0.38)));
	o = mix(o, luz.rgb, step(dep, 5.0) * step(2.2, inc) * 0.45);
	COLOR = vec4(o, 1.0);
}
