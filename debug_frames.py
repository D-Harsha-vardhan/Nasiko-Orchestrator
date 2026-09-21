import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        # Capture console messages from all frames
        def handle_console(msg):
            print(f"[{msg.type}] {msg.text}")

        page.on("console", handle_console)
        page.on("pageerror", lambda err: print(f"[pageerror] {err}"))

        print("Navigating to dashboard...")
        await page.goto("http://127.0.0.1:8080/")
        await page.wait_for_load_state("networkidle")

        print("Clicking AI Advisor...")
        # Evaluate to click it
        await page.evaluate("""
            document.querySelector('[data-action="ai-advisor"]').click();
        """)
        await asyncio.sleep(3)

        print("Clicking chat bubble...")
        await page.evaluate("""
            const iframe = document.getElementById('chat-embed-iframe');
            if (iframe) {
                iframe.contentWindow.postMessage({ type: 'open-chat' }, '*');
            } else {
                const bubble = document.getElementById('chat-embed-bubble');
                if (bubble) bubble.click();
            }
        """)
        await asyncio.sleep(5)
        
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
