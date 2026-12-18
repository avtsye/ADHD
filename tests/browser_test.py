from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        external = []
        page.on("request", lambda req: external.append(req.url) if not req.url.startswith(base) else None)
        page.goto(base + "/index.html")
        assert page.locator("html").get_attribute("dir") == "rtl"
        page.get_by_role("button", name="שאלון להורים").click()
        page.locator("#consentCheck").check()
        page.get_by_role("button", name="המשך לשאלון").click()
        assert page.locator(".question-card").count() == 16
        page.get_by_role("button", name="המשך", exact=True).click()
        assert "נותרו" in page.locator("#toast").inner_text()
        for i in range(16):
            page.locator(f'.answer[data-q="{i}"][data-v="2"]').click()
        page.get_by_role("button", name="המשך", exact=True).click()
        page.locator("#homeExample").fill("דוגמה לבדיקת שמירה\nשורה שנייה")
        page.get_by_role("button", name="המשך", exact=True).click()
        page.locator("#durationSelect").select_option(label="יותר מחצי שנה")
        page.locator("#impactSelect").select_option(label="מפריעה לעיתים")
        page.get_by_role("button", name="הצגת הסיכום").click()
        assert page.get_by_role("heading", name="דוח תצפית על הילד/ה").is_visible()\n        assert page.locator("#reportContent .item-response-details").count() >= 1
        assert page.locator("#reportContent img").count() == 0
        page.get_by_role("button", name="שמירת המפגש בתיק").click()
        page.locator("#vaultPassword").fill("test-password-123")
        page.get_by_role("button", name="יצירה").click()
        page.locator("#vaultProfileName").fill("תיק בדיקה")
        page.get_by_role("button", name="יצירת תיק").click()
        assert "מפגש תצפית" in page.locator("#vaultSessions").inner_text()
        page.get_by_role("button", name="חזרה לדף הראשי").click()
        page.locator("#restartReport").click()
        page.get_by_role("button", name="שאלון להורים").click()
        page.locator("#consentCheck").check()
        page.get_by_role("button", name="המשך לשאלון").click()
        page.locator('.answer[data-q="0"][data-v="1"]').click()
        page.get_by_role("button", name="התיקים והמפגשים שלי").click()
        assert page.get_by_role("button", name="המשך מטיוטה שמורה").is_visible()
        page.get_by_role("button", name="המשך מטיוטה שמורה").click()
        page.locator("#consentCheck").check()
        page.get_by_role("button", name="המשך לשאלון").click()
        assert page.locator("#stageTitle").inner_text() == "שאלון תצפית להורה"
        page.get_by_role("button", name="התיקים והמפגשים שלי").click()
        stored = page.evaluate("localStorage.getItem('keshev-vault-v1')")
        assert "תיק בדיקה" not in stored and "מפגש תצפית" not in stored
        page.get_by_role("button", name="נעילה").click()
        page.locator("#vaultPassword").fill("test-password-123")
        page.get_by_role("button", name="פתיחה").click()
        assert "מפגש תצפית" in page.locator("#vaultSessions").inner_text()
        async_download = page.expect_download()
        with async_download as download_info:
            page.get_by_role("button", name="ייצוא גיבוי מוצפן").click()
        download = download_info.value
        assert download.suggested_filename.endswith(".json")
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(base + "/index.html")
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        page.get_by_role("button", name="משימות מובנות לילד/ה").click()
        assert page.locator("#childStart").is_disabled()
        page.locator("#childAgeSelect").select_option(label="7–9")
        page.locator("#adultPermission").check()
        assert page.locator("#childStart").is_disabled()
        page.locator("#childWilling").check()
        assert page.locator("#childStart").is_enabled()
        page.get_by_role("button", name="התחלת המפגש").click()
        assert "משימה 1 מתוך 4" in page.locator("#childTitle").inner_text()
        page.locator("#stopChild").click()
        page.locator("#exitStopped").click()
        page.get_by_role("button", name="מסלול מבוגרים").click()
        page.locator("#adultAgeConfirm").check()
        page.locator("#adultConsent").check()
        page.get_by_role("button", name="התחלת השאלון").click()
        for i in range(18):
            page.locator(f'.adult-question .answer[data-q="{i}"][data-v="2"]').click()
            if i in (5, 11):
                page.locator("#adultNext").click()
        page.locator("#adultNext").click()
        page.locator("#adultExamples").fill("דוגמה לתהליך בדיקה")
        page.get_by_role("button", name="הפקת סיכום").click()
        assert page.get_by_role("heading", name="סיכום אישי — מבוגרים").is_visible()\n        assert page.locator("#adultContent .clinical-warning").is_visible()\n        assert page.locator("#adultContent .item-response-details").count() == 3
        page.get_by_role("button", name="שמירת המפגש בתיק").click()
        page.locator("#vaultPassword").fill("test-password-123")
        page.get_by_role("button", name="פתיחה").click()
        assert "מפגש תיעוד עצמי" in page.locator("#vaultSessions").inner_text()
        picks = page.locator(".compare-session")
        assert picks.count() == 2
        picks.nth(0).check()
        assert page.locator("#vaultCompare").is_disabled()
        picks.nth(1).check()
        assert page.locator("#vaultCompare").is_enabled()
        page.locator("#vaultCompare").click()
        assert "השוואת שני מפגשים" in page.locator("#vaultRecord").inner_text()
        assert not external, f"Unexpected external requests: {external}"
        browser.close()
finally:
    server.shutdown()
print("Browser end-to-end checks passed.")
