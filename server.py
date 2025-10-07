import http.server
import socketserver

PORT = 8000

class MyHttpRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/':
            self.path = 'index.html'
        return http.server.SimpleHTTPRequestHandler.do_GET(self)

handler = MyHttpRequestHandler

with socketserver.TCPServer(("", PORT), handler) as httpd:
    print(f"服务器启动于端口 {PORT}...")
    print("请在浏览器中访问: http://localhost:8000")
    print("按 Ctrl+C 停止服务器。")
    httpd.serve_forever()