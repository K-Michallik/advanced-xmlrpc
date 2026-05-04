"""Advanced XML-RPC Server — Simulated Vision Pick Planner"""

import argparse
import sys
from xmlrpc.server import SimpleXMLRPCRequestHandler, SimpleXMLRPCServer
from socketserver import ThreadingMixIn

from planner.planner import Planner

parser = argparse.ArgumentParser(
    description="Start the Advanced XML-RPC pick-planner server"
)
parser.add_argument("--ip", default="0.0.0.0", help="Bind address (default: 0.0.0.0)")
parser.add_argument("--port", default=12345, type=int, help="Port (default: 12345)")


class RequestHandler(SimpleXMLRPCRequestHandler):
    # Allow requests to the root path and the specific XML-RPC path for use with a devUrl.
    rpc_paths = ("/", "/krmi/advanced-xmlrpc/advanced-xmlrpc-backend/xmlrpc/")


class MultithreadedSimpleXMLRPCServer(ThreadingMixIn, SimpleXMLRPCServer):
    pass


def main(args):
    server = MultithreadedSimpleXMLRPCServer(
        (args.ip, args.port), requestHandler=RequestHandler, allow_none=True
    )
    server.RequestHandlerClass.protocol_version = "HTTP/1.1"

    planner = Planner()
    server.register_function(planner.plan_pick, "plan_pick")
    server.register_function(planner.get_status, "get_status")

    try:
        print(f"Advanced XML-RPC server listening on {args.ip}:{args.port}")
        server.serve_forever()
    except KeyboardInterrupt:
        print("Shutting down server")
        server.server_close()
        sys.exit(0)


if __name__ == "__main__":
    main(parser.parse_args())
