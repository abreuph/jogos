shader_type canvas_item;
render_mode unshaded, blend_premul_alpha;
// Todos os poderes saem daqui: ruido que corre, tres cores e degraus de pixel art.
// modo: 0 coluna, 1 orbe com cauda, 2 arco de corte, 3 anel, 4 onda, 5 sopro/raio reto, 6 marca no chao
uniform int modo = 0;
uniform int materia = 0;         // 0 fogo, 1 agua, 2 magia, 3 espirito da mata, 4 terra
uniform vec4 borda : source_color = vec4(0.6, 0.1, 0.0, 1.0);
uniform vec4 meio : source_color = vec4(1.0, 0.5, 0.1, 1.0);
uniform vec4 nucleo : source_color = vec4(1.0, 0.95, 0.7, 1.0);
uniform float k = 1.0;           // crescimento ou progresso
uniform float forca = 1.0;       // some no fim
uniform float t = 0.0;
uniform vec2 px = vec2(48.0, 48.0);
uniform sampler2D ruido : repeat_enable, filter_nearest;
float r(vec2 p) { return texture(ruido, p).r; }
void fragment() {
	vec2 u = (floor(UV * px) + 0.5) / px;
	vec2 c = u - 0.5;
	float v = 0.0;      // 0 fora, 1 miolo
	if (modo == 0) {
		float h = (1.0 - u.y) / max(k, 0.02);
		float x = abs(c.x) * 2.0;
		if (materia == 1) {      // geiser: fios que sobem e espuma no alto
			float fio = r(vec2(u.x * 1.3, u.y * 0.35 + t * 1.5));
			float larg = 0.52 + 0.12 * sin(h * 9.0 - t * 14.0) + 0.40 * smoothstep(0.72, 1.0, h);
			v = (1.0 - x / larg) * 0.9 + (fio - 0.45) * 0.9;
			v -= smoothstep(0.80, 1.02, h + (r(vec2(u.x * 2.0, t * 0.9)) - 0.5) * 0.35) * 1.5;
			v += smoothstep(0.62, 0.9, h) * 0.35 * step(0.45, fio);
			v += smoothstep(0.14, 0.0, h) * 0.5;
		} else {
			float n = r(vec2(u.x * 0.9 + sin(t * 2.0) * 0.05, u.y * 0.55 + t * 1.1));
			float m = r(vec2(u.x * 2.1 + 0.3, u.y * 1.3 + t * 1.9));
			x += (n - 0.5) * 0.5 * h;
			v = 1.12 - x * (0.95 + h * 0.75) - h * 0.78 + (n * 0.6 + m * 0.4 - 0.5) * (0.35 + h * 1.1);
		}
		v *= step(0.02, k);
	} else if (modo == 1) {      // cabeca em x = 0.74, cauda para tras
		vec2 q = vec2((u.x - 0.74) * px.x / px.y, c.y);
		float d = length(q) * 2.0;
		float giro = r(vec2(atan(q.y, q.x) * 0.16 + t * 0.5, d * 0.35 - t * 0.9));
		float bola = 1.35 - d * 2.3 + (giro - 0.5) * 0.45;
		float tr = clamp((0.74 - u.x) / 0.72, 0.0, 1.0);
		float n = r(vec2(u.x * 0.9 + t * 1.8, u.y * 0.8));
		float cauda = (1.0 - tr) * 0.95 - abs(c.y + (n - 0.5) * 0.22 * tr) * (3.4 + tr * 5.0) + (n - 0.5) * 0.9;
		cauda *= step(u.x, 0.76);
		v = max(bola, cauda * 0.8);
		if (materia == 1) { v = max(v, 0.62 * smoothstep(0.05, 0.0, abs(d - 0.52)) + 0.4 * step(d, 0.5)); }
	} else if (modo == 2) {      // meia-lua: rastro que se desfaz do comeco para a ponta
		vec2 q = c * 2.0;
		float d = length(q);
		float a = atan(q.y, q.x);
		float s = (a + 1.45) / 2.9;      // 0 em cima, 1 embaixo
		float ab = smoothstep(0.0, 0.05, s) * smoothstep(1.0, 0.95, s);
		float cab = clamp(k * 2.2, 0.0, 1.0);
		float esp = 0.42 * sin(clamp(s, 0.0, 1.0) * 3.1416) * (1.0 - k * 0.65);
		float fio = r(vec2(d * 1.1, s * 0.35 - t * 0.8));
		v = (1.0 - abs(d - (0.93 - esp * 0.5)) / max(esp * 0.5, 0.01)) * 1.1;
		v += smoothstep(0.86, 0.94, d) * 0.5 * step(d, 0.95) + (fio - 0.55) * (0.5 + k * 1.8);
		v *= ab * step(s, cab) * smoothstep(-0.9, 0.15, s - (k - 0.45) * 1.9);
	} else if (modo == 3) {
		float d = length(c) * 2.0;
		float a = atan(c.y, c.x) / 6.2832;
		float n = r(vec2(a * 2.0, d * 0.5 - t * 0.5));
		float raio = 0.86 * sqrt(k);
		float esp = (materia == 3 ? mix(4.0, 2.0, k) : mix(13.0, 4.0, k)) / px.y;
		v = 1.15 - abs(d - raio) / esp + (n - 0.5) * (0.6 + 1.6 * k);
		v *= smoothstep(1.0, 0.94, d);
		v = max(v, (0.40 - (raio - d) * 1.6) * step(d, raio) * (1.0 - k) + (n - 0.6) * 0.5 * step(d, raio));
	} else if (modo == 4) {      // onda que anda para a direita
		float h = 1.0 - u.y;
		float perfil = smoothstep(0.02, 0.70, u.x) * smoothstep(1.0, 0.80, u.x);
		perfil *= 0.90 + 0.08 * sin(t * 13.0 + u.x * 9.0);
		if (materia == 1) {
			float crista = smoothstep(0.55, 0.95, u.x) * 0.10;
			float n = r(vec2(u.x * 0.8 - t * 0.9, u.y * 0.9 + t * 0.25));
			v = (perfil * k - h + crista) * 3.2 + (n - 0.5) * 0.55;
			float oco = length((u - vec2(0.90, 0.52)) * vec2(1.0, 0.9));      // a crista enrola
			v -= smoothstep(0.20, 0.10, oco) * 1.6;
			v = min(v, 0.62) + smoothstep(0.16, 0.0, abs(perfil * k - h)) * 0.5 * step(0.42, n) + step(0.72, n) * 0.25;
		} else {
			float n = r(vec2(u.x * 0.7 + t * 1.3, u.y * 0.7 + t * 1.2));
			v = (perfil * k - h) * 2.4 + (n - 0.5) * 1.3 * (0.35 + h);
		}
	} else if (modo == 5) {
		float y = abs(c.y) * 2.0;
		float n = r(vec2(u.x * 1.2 - t * 2.6, u.y * 0.6));
		v = 1.1 - y * 1.25 / max(k, 0.05) + (n - 0.5) * 0.8;
		v *= smoothstep(0.0, 0.04, u.x) * smoothstep(1.0, 0.86, u.x + (n - 0.5) * 0.2);
	} else if (modo == 7) {      // garras: tres riscos paralelos, o de fora na frente
		vec2 q = c * 2.0;
		float a = atan(q.y, q.x);
		float s = (a + 0.95) / 1.9;
		float d = length(q);
		for (int i = 0; i < 3; i++) {
			float at = float(i) * 0.07;
			float si = s + at;
			float ra = 0.93 - float(i) * 0.125 + 0.05 * sin(s * 3.0);
			float corpo = sin(clamp(si, 0.0, 1.0) * 3.1416);
			float e = 0.050 * corpo * (1.0 - k * 0.75);
			float cab = clamp(k * 2.6, 0.0, 1.0);
			float n = r(vec2(d * 1.4, s * 0.5 - t));
			float w = (1.0 - abs(d - ra) / max(e, 0.004)) * 1.25 + (n - 0.5) * k * 1.6;
			w *= step(si, cab) * step(0.0, si) * smoothstep(-0.7, 0.2, si - (k - 0.4) * 1.9);
			v = max(v, w);
		}
	} else {                     // marca no chao: elipse que fecha conforme o golpe chega
		vec2 q = vec2(c.x, c.y * 1.0) * 2.0;
		float d = length(q);
		float n = r(vec2(atan(q.y, q.x) * 0.32 + t * 0.12, d * 0.4 - t * 0.4));
		v = 0.75 - abs(d - 0.86) * 9.0;
		v = max(v, 0.70 - abs(d - mix(0.80, 0.08, k)) * 11.0);
		v = max(v, (0.30 + 0.35 * k) * step(d, 0.86) * step(0.45, n));
		v *= 0.75 + 0.35 * sin(t * (12.0 + 14.0 * k));
	}
	v *= forca;
	v = floor(clamp(v, 0.0, 1.0) * 6.0 + 0.35) / 6.0;
	vec3 cor = mix(borda.rgb, meio.rgb, smoothstep(0.12, 0.50, v));
	cor = mix(cor, nucleo.rgb, smoothstep(0.50, 0.92, v));
	float a = smoothstep(0.05, 0.34, v);
	float opaco = materia == 1 ? 0.88 : (materia == 4 ? 0.95 : 0.62);      // fogo e magia somam luz; agua e terra cobrem
	COLOR = vec4(cor * a, a * opaco) * COLOR.a;
}
