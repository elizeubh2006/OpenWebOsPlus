import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

class Panel(unittest.TestCase):
    def setUp(self):
        pw = sync_playwright().start()
        self.addCleanup(pw.stop)
        browser = pw.chromium.launch()
        self.addCleanup(browser.close)
        self.p = browser.new_page()
        self.p.route('https://**/*', lambda route: route.abort())
        self.p.goto((Path(__file__).resolve().parents[1]/'web/index.html').as_uri())

    def configure(self):
        self.p.click('#settings')
        self.p.fill('#place','Demo')
        self.p.select_option('#source','YouTube')
        self.assertIn('source: "YouTube"',self.p.locator('textarea').input_value())
        self.p.click('form button:first-of-type')

    def test_navigation(self):
        self.p.keyboard.press('ArrowRight')
        self.p.keyboard.press('Enter')
        expect(self.p.locator('#tip')).to_contain_text('Netflix')
        self.p.keyboard.press('ArrowRight')
        self.p.keyboard.press('Enter')
        expect(self.p.locator('#tip')).to_contain_text('LG Content Store')

    def test_offline(self):
        self.configure()
        expect(self.p.locator('#weather')).to_contain_text('indisponível')
        self.p.reload()
        self.p.click('#settings')
        expect(self.p.locator('#source')).to_have_value('YouTube')

    def test_weather(self):
        self.p.route('**/v1/search?**',lambda r:r.fulfill(json={'results':[dict(name='Demo',latitude=1,longitude=1)]},headers={'Access-Control-Allow-Origin':'*'}))
        self.p.route('**/v1/forecast?**',lambda r:r.fulfill(json={'current':{'temperature_2m':22},'daily':{'temperature_2m_min':[18],'temperature_2m_max':[25]}},headers={'Access-Control-Allow-Origin':'*'}))
        self.configure()
        expect(self.p.locator('#weather')).to_have_text('22 °C · Hoje 18° a 25°')
