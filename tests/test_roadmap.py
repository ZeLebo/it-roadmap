import json
import re
import unittest
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
BOOKS = ['start','python','run','git','networks','ssh','project','design','ai','final']

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(); self.tags=[]; self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag,dict(attrs)))

class Roadmap(unittest.TestCase):
    def setUp(self):
        self.source=(ROOT/'index.html').read_text(); self.page=Page(ROOT/'index.html')
    def test_map_stages_and_checks(self):
        stations=[a for tag,a in self.page.tags if tag=='button' and 'stage-node' in a.get('class','').split()]
        self.assertEqual([a.get('data-nav') for a in stations], [f'{i:02}' for i in range(10)])
        checks=[a['id'] for tag,a in self.page.tags if tag=='input' and a.get('type')=='checkbox']
        self.assertGreaterEqual(len(checks), 26); self.assertEqual(len(checks),len(set(checks)))
    def test_book_links_open_lessons(self):
        links=[a.get('href') for tag,a in self.page.tags if tag=='a' and 'book-open' in a.get('class','').split()]
        self.assertEqual(links,[f'books/{b}.html#t-{b}' for b in BOOKS])
        for b in BOOKS:
            s=(ROOT/'books'/f'{b}.html').read_text()
            data=json.loads(re.search(r'<script id="book-data" type="application/json">(.*?)</script>',s,re.S).group(1))
            self.assertIn(b,[t['id'] for t in data['topics']])
            self.assertIn('../assets/reader.css',s); self.assertNotIn('eli5',data['levels'])
    def test_reader_has_no_text_to_speech(self):
        for name in BOOKS:
            source=(ROOT/'books'/f'{name}.html').read_text()
            self.assertNotRegex(source, r'\b(?:speechSynthesis|SpeechSynthesisUtterance|listenBtn|F\.listen|voicebar|listenbtn)\b', msg=name)

    def test_lesson_navigation(self):
        for index,name in enumerate(BOOKS):
            source=(ROOT/'books'/f'{name}.html').read_text()
            data=json.loads(re.search(r'<script id="book-data" type="application/json">(.*?)</script>',source,re.S).group(1))
            next_url=f'{BOOKS[index+1]}.html#t-{BOOKS[index+1]}' if index+1<len(BOOKS) else '../index.html#s09'
            self.assertEqual(data['meta'].get('nextLesson',{}).get('href'),next_url,msg=name)
            self.assertIn('Следующий урок',source)
            self.assertIn('BOOK.meta.nextLesson',source)

    def test_course_sidebar_and_fixed_palette(self):
        for name in BOOKS:
            source=(ROOT/'books'/f'{name}.html').read_text()
            data=json.loads(re.search(r'<script id="book-data" type="application/json">(.*?)</script>',source,re.S).group(1))
            self.assertEqual([x['id'] for x in data['meta'].get('courseLessons',[])], BOOKS, msg=name)
            self.assertIn('BOOK.meta.courseLessons',source)
            self.assertNotIn("store.set('look'",source)
            self.assertNotIn("store.set('theme'",source)
            self.assertIn("r.setAttribute('data-look', 'modern')",source)
            self.assertIn("r.setAttribute('data-theme', 'light')",source)
            self.assertFalse(data['features'].get('flashcards',True))
            self.assertTrue(all(not t.get('flashcards') for t in data['topics']))

    def test_further_reading(self):
        for name in BOOKS:
            source=(ROOT/'books'/f'{name}.html').read_text()
            data=json.loads(re.search(r'<script id="book-data" type="application/json">(.*?)</script>',source,re.S).group(1))
            resources=data['topics'][0].get('furtherReading',[])
            self.assertGreaterEqual(len(resources),3,msg=name)
            self.assertEqual(len(resources),len({r['url'] for r in resources}),msg=name)
            self.assertTrue(all(r['url'].startswith('https://') and r['title'] and r['guide'] and r['lang'] in ('RU','EN') for r in resources),msg=name)
            self.assertIn('a-reading',source)
            self.assertIn('Читать дальше',source)

    def test_no_friend_directed_assignments(self):
        pattern=r'\b(?:покажи другу|попроси друга|друг может|друг должен|друг сможет)\b'
        self.assertNotRegex(self.source.lower(),pattern)
        for p in (ROOT/'books').glob('*.html'):
            self.assertNotRegex(p.read_text().lower(),pattern,msg=p.name)

if __name__=='__main__':unittest.main()
