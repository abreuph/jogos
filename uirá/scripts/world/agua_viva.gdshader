shader_type canvas_item;
// Agua rasa das arenas: superficie que ondula, corpo que tinge as pernas, reflexo do que esta acima e espuma na crista.
uniform sampler2D tela : hint_screen_texture, repeat_disable, filter_nearest;
uniform float h[74];
uniform float nivel = 12.0;
uniform vec2 tam = vec2(1152.0, 96.0);
uniform vec4 cor : source_color = vec4(0.10, 0.34, 0.40, 1.0);
uniform vec4 luz : source_color = vec4(0.65, 0.95, 1.0, 1.0);
uniform float t = 0.0;
uniform float funda = 0.0;
void fragment() {
	vec2 p = vec2(UV.x * tam.x, (1.0 - UV.y) * tam.y);
	float esc = 1.0 / max(abs(dFdy(p.y)), 0.0001);      // pontos da tela por ponto do mundo
	p = floor(p * 0.5) * 2.0;
	float c = clamp(p.x / tam.x * 73.0, 0.0, 72.99);
	int i = int(c);
	float sup = nivel + mix(h[i], h[i + 1], fract(c)) + sin(p.x * 0.035 + t * 1.9) * 1.6 + sin(p.x * 0.013 - t * 1.1) * 1.4;
	float dep = sup - p.y;
	if (dep < 0.0) { discard; }
	vec2 tr = vec2(sin(p.y * (funda > 0.5 ? 0.13 : 0.55) + t * 3.0) * (funda > 0.5 ? 1.3 : 1.0 + dep * 0.10) * esc * SCREEN_PIXEL_SIZE.x, 0.0);
	vec3 fundo = textureLod(tela, SCREEN_UV + tr, 0.0).rgb;
	vec3 ref = textureLod(tela, vec2(SCREEN_UV.x, SCREEN_UV.y - 2.0 * dep * 1.9 * esc * SCREEN_PIXEL_SIZE.y) + tr * 1.6, 0.0).rgb;
	float k = dep / nivel;
	vec3 o;
	if (funda > 0.5) {
		// o que esta dentro continua visivel; a cor pesa com a profundidade e a luz desce em feixes
		o = mix(fundo * mix(vec3(0.92, 1.12, 1.10), vec3(0.55, 0.80, 0.86), k), cor.rgb * mix(1.35, 0.55, k), 0.24 + 0.34 * k);
		float feixe = sin((p.x + dep * 0.55) * 0.023 + t * 0.22) + sin((p.x + dep * 0.50) * 0.051 - t * 0.31) + 0.6 * sin((p.x + dep * 0.6) * 0.11 + t * 0.4);
		o += luz.rgb * smoothstep(0.9, 2.2, feixe) * (1.0 - k) * 0.20;
		float ca = abs(sin(p.x * 0.043 + sin(p.y * 0.06 + t * 0.8) * 1.7 + t * 0.5)) * abs(sin(p.x * 0.029 - p.y * 0.05 - t * 0.6));      // rede de luz perto da superficie e no leito
		o += luz.rgb * step(0.86, ca) * (max(0.0, 1.0 - dep / 60.0) * 0.16 + smoothstep(0.82, 1.0, k) * 0.12);
		o = mix(o, ref * luz.rgb, 0.34 * max(0.0, 1.0 - dep / 26.0));
	} else {
		o = mix(fundo, cor.rgb, 0.42 + min(dep * 0.007, 0.22));
		o = mix(o, ref * mix(vec3(1.0), luz.rgb, 0.35) * 1.15, 0.42);
	}
	float r = sin(p.x * 0.05 + t * 1.3 + p.y * 0.5) * sin(p.x * 0.021 - t * 0.7);      // riscos de luz
	o += luz.rgb * step(0.80, r) * step(4.0, dep) * 0.22 * (funda > 0.5 ? step(dep, 16.0) : 1.0);
	float inc = abs(h[i + 1] - h[i]);
	o = mix(o, luz.rgb, step(dep, 2.1) * (0.62 + min(inc * 0.12, 0.38)));
	o = mix(o, luz.rgb, step(dep, 5.0) * step(2.2, inc) * 0.45);
	COLOR = vec4(o, 1.0);
}
