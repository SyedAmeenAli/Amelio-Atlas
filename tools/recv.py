import http.server,os,sys
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
class H(http.server.BaseHTTPRequestHandler):
    def _c(s):
        s.send_header('Access-Control-Allow-Origin','*');s.send_header('Access-Control-Allow-Headers','*');s.send_header('Access-Control-Allow-Methods','POST,OPTIONS')
    def do_OPTIONS(s):
        s.send_response(204);s._c();s.end_headers()
    def do_POST(s):
        n=int(s.headers['Content-Length']);d=s.rfile.read(n);name=os.path.basename(s.path.strip('/'))
        open(os.path.join(OUT,name),'wb').write(d);s.send_response(200);s._c();s.end_headers();s.wfile.write(b'ok')
    def log_message(*a):pass
http.server.HTTPServer(('127.0.0.1',8765),H).serve_forever()
