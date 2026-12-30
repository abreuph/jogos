shader_type canvas_item;
// Corpo de serpente. COLOR: r = posicao ao longo do corpo (1 = cabeca), g = luz (0 = contorno), b = altura do ponto (0.5 = piso), a = opacidade.
uniform float chama = 0.43;      // fracao de cima da textura ocupada pelo fogo
uniform float carga = -1.0;      // onda de brilho que sobe antes do sopro
uniform float brilho = 0.0;
uniform float branco = 0.0;
uniform vec4 tom : source_color = vec4(1.0);
uniform vec4 fogo : source_color = vec4(1.0, 0.6, 0.2, 1.0);
varying vec4 cor;
void vertex() { cor = COLOR; }
void fragment() {
	if (cor.b < 0.48) { discard; }
	if (cor.g < 0.02) {
		COLOR = vec4(0.03, 0.015, 0.02, cor.a);
	} else {
		vec2 u = UV;
		float alto = clamp((chama - u.y) / chama, 0.0, 1.0);
		u.x += alto * (0.030 * sin(TIME * 9.0 + UV.x * 40.0) + 0.018 * sin(TIME * 15.0 - UV.x * 63.0));
		u.y += alto * 0.10 * sin(TIME * 11.0 + UV.x * 31.0);
		vec4 c = texture(TEXTURE, vec2(u.x, clamp(u.y, 0.01, 0.99)));
		float quente = smoothstep(0.35, 0.75, max(c.r, c.b) - c.g * 0.35) * step(0.05, c.a);
		c.rgb *= mix(cor.g, 1.0, quente * 0.65);      // a lava tem luz propria; a escama recebe sombra
		float p = 0.5 + 0.5 * sin(TIME * 3.0 + UV.x * 5.0);
		c.rgb *= 1.0 + quente * (0.25 * p + brilho * 0.6);
		float on = exp(-pow((cor.r - carga) * 9.0, 2.0)) * step(0.0, carga);
		c.rgb = mix(c.rgb, fogo.rgb * 1.5, on * (0.25 + 0.6 * quente) * c.a);
		c.rgb = mix(c.rgb, vec3(0.85, 1.0, 0.9), branco * 0.8);
		c.a *= cor.a;
		COLOR = c;
	}
	COLOR *= tom;
}
