import json
from typing import Callable

from fastapi import Request, Response
from fastapi.routing import APIRoute


class EnvelopeRoute(APIRoute):
    def get_route_handler(self) -> Callable:
        original_route_handler = super().get_route_handler()

        async def custom_route_handler(request: Request) -> Response:
            response = await original_route_handler(request)

            if response.status_code == 204 or not response.body:
                return response

            if response.headers.get("content-type", "").split(";")[0] != "application/json":
                return response

            data = json.loads(response.body)
            payload = json.dumps({"success": True, "data": data}).encode("utf-8")

            response.body = payload
            response.headers["content-length"] = str(len(payload))

            return response

        return custom_route_handler
