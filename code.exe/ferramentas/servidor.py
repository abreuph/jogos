"""Serve o jogo. So neste computador: python ferramentas/servidor.py | Para os computadores da mesma rede (Wi-Fi de casa): python ferramentas/servidor.py --rede
Aguenta varias pessoas abrindo ao mesmo tempo; o servidor simples do Python recusa parte dos arquivos nessa hora."""
import functools, socket, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent; REDE = '--rede' in sys.argv; PORTA = next((int(a) for a in sys.argv[1:] if a.isdigit()), 8066)
class Servidor(ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True; allow_reuse_address = False
class Pedido(SimpleHTTPRequestHandler):
    def send_head(self):      # para fora vai so o jogo, nada das ferramentas nem dos documentos
        limpo = Path(self.translate_path(self.path)).resolve()
        if REDE and limpo not in (RAIZ, RAIZ / 'index.html') and not any(p in limpo.parents for p in (RAIZ / 'js', RAIZ / 'assets')): self.send_error(404); return None
        return super().send_head()
    def log_message(self, *a): pass
def meu_ip():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try: s.connect(('192.0.2.1', 9)); return s.getsockname()[0]      # nao manda nada: so descobre por qual endereco este computador sai
        except OSError: return '127.0.0.1'
if __name__ == '__main__':
    s = Servidor(('0.0.0.0' if REDE else '127.0.0.1', PORTA), functools.partial(Pedido, directory=str(RAIZ)))
    print(f'Abra: http://{meu_ip() if REDE else "localhost"}:{PORTA}/  (Ctrl+C para parar)', flush=True)
    try: s.serve_forever()
    except KeyboardInterrupt: pass
