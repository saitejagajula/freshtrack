import base64
import httpx
import asyncio

async def test_extract():
    with open("bill.jpg", "rb") as f:
        image_base64 = base64.b64encode(f.read()).decode("utf-8")

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:8000/api/extract",
            json={"image_base64": image_base64},
            timeout=30.0
        )
        print(response.json())

asyncio.run(test_extract())