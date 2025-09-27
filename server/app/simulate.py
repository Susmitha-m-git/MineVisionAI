"""
server/app/simulate.py

- SampleProvider: cycles images in server/app/samples/
- CLI WebSocket client: connects to ws://localhost:8000/ws/stream and prints message stats
"""
import asyncio
import glob
import os
from typing import List, Optional

import websockets


class SampleProvider:
    def __init__(self, samples_dir: str):
        self.samples_dir = samples_dir
        self._images = self._discover_samples(samples_dir)
        self._idx = 0

    def _discover_samples(self, root: str) -> List[str]:
        patterns = ["*.jpg", "*.jpeg", "*.png", "*.bmp"]
        files: List[str] = []
        for p in patterns:
            files.extend(glob.glob(os.path.join(root, p)))
        files.sort()
        return files

    async def get_next_image_bytes(self) -> Optional[bytes]:
        if not self._images:
            return None
        path = self._images[self._idx]
        self._idx = (self._idx + 1) % len(self._images)
        with open(path, "rb") as f:
            return f.read()


async def ws_client(uri: str = "ws://localhost:8000/ws/stream"):
    async with websockets.connect(uri, max_size=None) as ws:
        count = 0
        while True:
            msg = await ws.recv()
            count += 1
            print(f"[client] message #{count} received; length={len(msg)}")


if __name__ == "__main__":
    try:
        asyncio.run(ws_client())
    except KeyboardInterrupt:
        print("Client stopped.")


