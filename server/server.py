#!/usr/bin/env python3
"""
See-See OpenClaw · 本地日志文件 HTTP 服务
用法：python3 server/server.py [日志文件路径] [端口]
默认：/tmp/open_claw_message.log，端口 3001
"""

import json
import os
import sys
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse

LOG_PATH = sys.argv[1] if len(sys.argv) > 1 else '/tmp/open_claw_message.log'
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 3001


class LogHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print(f'  {self.address_string()} - {fmt % args}')

    def send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.end_headers()

    def do_GET(self):
        path = urlparse(self.path).path

        if path == '/api/health':
            self._respond(200, {'status': 'ok', 'logPath': LOG_PATH})

        elif path == '/api/log':
            if not os.path.exists(LOG_PATH):
                self._respond(404, {'error': f'Log file not found: {LOG_PATH}'})
                return
            try:
                with open(LOG_PATH, 'r', encoding='utf-8') as f:
                    content = f.read()
                self._respond(200, {'data': content, 'path': LOG_PATH, 'size': len(content)})
            except Exception as e:
                self._respond(500, {'error': str(e)})

        else:
            self._respond(404, {'error': 'Not found'})

    def _respond(self, status: int, body: dict):
        data = json.dumps(body).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_cors_headers()
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    server = HTTPServer(('localhost', PORT), LogHandler)
    print(f'🦀 See-See OpenClaw Server')
    print(f'   监听地址：http://localhost:{PORT}')
    print(f'   日志文件：{LOG_PATH}')
    print(f'   接口：GET /api/log  |  GET /api/health')
    print()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n已停止')
