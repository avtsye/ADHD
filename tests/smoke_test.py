from html.parser import HTMLParser
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]

class AppParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.assets = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            if attrs["id"] in self.ids:
                raise AssertionError(f"Duplicate HTML id: {attrs['id']}")
            self.ids.add(attrs["id"])
        for key in ("src", "href"):
            value = attrs.get(key, "")
            if value and not value.startswith(("http://", "https://", "#", "mailto:")):
                self.assets.append(value)

html = (ROOT / "index.html").read_text(encoding="utf-8")
parser = AppParser()
parser.feed(html)
parser.close()

required_ids = {
    "welcome", "consent", "assessment", "report", "childTest", "adultAssessment", "adultContent", "adultBeginBtn", "beginBtn", "childBeginBtn",
    "consentCheck", "consentContinue", "stageContent", "stageNext",
    "stageBack", "reportContent", "printReport", "copyReport", "saveParentReport",
    "childAge", "installApp", "startChildFromReport"
}
missing = required_ids - parser.ids
assert not missing, f"Missing required HTML ids: {sorted(missing)}"

for asset in parser.assets:
    if asset.startswith(("data:", "javascript:")):
        continue
    path = asset.split("?", 1)[0]
    if path and not (ROOT / path).exists():
        raise AssertionError(f"Missing local asset: {path}")

manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
assert manifest["lang"] == "he" and manifest["dir"] == "rtl"
assert manifest["display"] == "standalone"
assert (ROOT / manifest["icons"][0]["src"]).exists()

app_js = (ROOT / "app.js").read_text(encoding="utf-8")
assert "function buildReport" in app_js\nassert "item-response-details" in app_js
assert "function renderChildResults" in app_js
assert "function runSignalTask" in app_js
assert "function runSwitchTask" in app_js
assert "function runMemoryTask" in app_js
assert "function renderObserverForm" in app_js
assert "omissions" in app_js and "commissions" in app_js
assert "אינן מתוקפות קלינית" in app_js
assert "משימה 1 מתוך 4" in app_js
assert "adultPermission" in app_js and "childWilling" in app_js
assert "לא מתוקפות קלינית" in html or "אינן מתוקפות קלינית" in app_js
assert "לא כלי אבחוני" in html
assert "function escapeHtml" in app_js
assert "register(\"sw.js\")" in app_js
assert "localStorage" not in app_js
assert "fetch(" not in app_js
assert (ROOT / "sw.js").exists()
assert "CACHE_NAME" in (ROOT / "sw.js").read_text(encoding="utf-8")
assert "childTest" in html and "משימות מובנות לילדים" in html
assert "הילד/ה" in html
assert "download-cta" not in html
assert "archive/refs/heads/main.zip" not in html
assert "class=\"clinical-warning\"" in html\nassert "אינה אבחון רפואי" in html\nassert "adult.js" in html
assert "vault.js" in html
assert "vaultOpen" in html and "vaultScreen" in html
vault_js = (ROOT / "vault.js").read_text(encoding="utf-8")
assert "AES-GCM" in vault_js and "PBKDF2" in vault_js
assert "keshev:draft" in app_js and "restoreDraft" in app_js
assert "KeshevVault" in app_js and "adultSave" in (ROOT / "adult.js").read_text(encoding="utf-8")
adult_js = (ROOT / "adult.js").read_text(encoding="utf-8")
assert "18 ומעלה" in adult_js
assert "function report" in adult_js\nassert "item-response-details" in adult_js\nassert "אזהרה: זה אינו אבחון רפואי" in adult_js
assert "אינו כלי אבחוני" in adult_js
assert "localStorage" not in adult_js
assert "fetch(" not in adult_js
assert (ROOT / "desktop" / "KeshevDesktop.csproj").exists()
assert (ROOT / "desktop" / "MainForm.cs").exists()
assert "EmbeddedResource" in (ROOT / "desktop" / "KeshevDesktop.csproj").read_text(encoding="utf-8")
assert "KeshevDesktop.Web.vault.js" in (ROOT / "desktop" / "KeshevDesktop.csproj").read_text(encoding="utf-8")
assert '["vault.js"]' in (ROOT / "desktop" / "MainForm.cs").read_text(encoding="utf-8")
assert (ROOT / ".github" / "workflows" / "windows-exe.yml").exists()

css = (ROOT / "styles.css").read_text(encoding="utf-8")
assert "@import" not in css, "The app should not require external fonts."
assert "fonts.googleapis.com" not in css
assert "max-width:800px" in css, "Responsive mobile layout is expected."

print("Smoke checks passed.")
