using System.Reflection;
using System.Text;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace KeshevDesktop;

public sealed class MainForm : Form
{
    private const string AppOrigin = "https://keshev.local";
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill };
    private readonly Dictionary<string, (string Resource, string Mime)> assets = new()
    {
        ["index.html"] = ("KeshevDesktop.Web.index.html", "text/html; charset=utf-8"),
        ["styles.css"] = ("KeshevDesktop.Web.styles.css", "text/css; charset=utf-8"),
        ["app.js"] = ("KeshevDesktop.Web.app.js", "text/javascript; charset=utf-8"),
        ["adult.js"] = ("KeshevDesktop.Web.adult.js", "text/javascript; charset=utf-8"),
        ["vault.js"] = ("KeshevDesktop.Web.vault.js", "text/javascript; charset=utf-8"),
        ["vault.js"] = ("KeshevDesktop.Web.vault.js", "text/javascript; charset=utf-8"),
        ["manifest.webmanifest"] = ("KeshevDesktop.Web.manifest.webmanifest", "application/manifest+json"),
        ["sw.js"] = ("KeshevDesktop.Web.sw.js", "text/javascript; charset=utf-8"),
        ["icon.svg"] = ("KeshevDesktop.Web.icon.svg", "image/svg+xml")
    };

    public MainForm()
    {
        Text = "מפת הקשב";
        Width = 1180;
        Height = 820;
        MinimumSize = new Size(760, 600);
        StartPosition = FormStartPosition.CenterScreen;
        RightToLeft = RightToLeft.No;
        Controls.Add(browser);
        Shown += async (_, _) => await InitializeBrowserAsync();
    }

    private async Task InitializeBrowserAsync()
    {
        try
        {
            var profile = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Keshev", "WebView2");
            Directory.CreateDirectory(profile);

            var environment = await CoreWebView2Environment.CreateAsync(
                browserExecutableFolder: null,
                userDataFolder: profile);

            await browser.EnsureCoreWebView2Async(environment);
            var core = browser.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = true;
            core.Settings.IsBuiltInErrorPageEnabled = false;
            core.AddWebResourceRequestedFilter(
                AppOrigin + "/*",
                CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += ServeEmbeddedAsset;
            core.NavigationStarting += (_, e) =>
            {
                if (!e.Uri.StartsWith(AppOrigin + "/", StringComparison.OrdinalIgnoreCase))
                    e.Cancel = true;
            };
            core.Navigate(AppOrigin + "/index.html");
        }
        catch (Exception ex)
        {
            Controls.Clear();
            var message = new Label
            {
                Dock = DockStyle.Fill,
                TextAlign = ContentAlignment.MiddleCenter,
                Padding = new Padding(36),
                Font = new Font("Segoe UI", 12),
                Text = "לא ניתן להפעיל את רכיב WebView2.\r\n\r\n" +
                       "יש לוודא ש־Microsoft Edge WebView2 Runtime מותקן במחשב.\r\n\r\n" +
                       "פרטי השגיאה: " + ex.Message
            };
            Controls.Add(message);
        }
    }

    private void ServeEmbeddedAsset(object? sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        try
        {
            var uri = new Uri(e.Request.Uri);
            var name = Uri.UnescapeDataString(uri.AbsolutePath.Trim('/'));
            if (string.IsNullOrWhiteSpace(name))
                name = "index.html";

            if (!assets.TryGetValue(name, out var asset))
            {
                e.Response = browser.CoreWebView2.Environment.CreateWebResourceResponse(
                    new MemoryStream(Encoding.UTF8.GetBytes("Not found")),
                    404, "Not Found", "Content-Type: text/plain; charset=utf-8");
                return;
            }

            using var source = Assembly.GetExecutingAssembly().GetManifestResourceStream(asset.Resource);
            if (source is null)
                throw new InvalidOperationException("Embedded resource missing: " + asset.Resource);

            var output = new MemoryStream();
            source.CopyTo(output);
            output.Position = 0;
            e.Response = browser.CoreWebView2.Environment.CreateWebResourceResponse(
                output, 200, "OK", "Content-Type: " + asset.Mime + "\r\nCache-Control: no-store");
        }
        catch
        {
            e.Response = browser.CoreWebView2.Environment.CreateWebResourceResponse(
                new MemoryStream(), 500, "Internal Server Error", "Content-Type: text/plain");
        }
    }
}
