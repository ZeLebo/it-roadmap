import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / 'tests' / 'fixtures'

class ITLab(unittest.TestCase):
    def run_cli(self, cwd, args, commands):
        return subprocess.run([sys.executable,*args],input=commands,capture_output=True,text=True,cwd=cwd,check=True).stdout

    def test_examples_are_exactly_in_lessons(self):
        for book,names in [('python',['basic.py','cli.py']),('project',['model.py','store.py','__main__.py']),('final',['report.py']),('design',['style.css']),('run',['pyproject.toml'])]:
            source=(ROOT/'books'/f'{book}.html').read_text()
            data=json.loads(re.search(r'<script id="book-data" type="application/json">(.*?)</script>',source,re.S).group(1))
            blocks=[b.get('code','') for b in data['topics'][0]['blocks']]
            for name in names:
                self.assertIn((FIXTURES/name).read_text().strip(),blocks)

    def test_python_to_package_to_oop_to_report(self):
        with tempfile.TemporaryDirectory() as root:
            root=Path(root)
            shutil.copyfile(FIXTURES/'cli.py',root/'main.py')
            output=self.run_cli(root,['main.py'],'add Хлеб\nadd <b>Тест</b>\ndone 2\ndone 0\ndone x\nlist\nexit\n')
            self.assertIn('2 <b>Тест</b> готово',output)
            self.assertEqual(output.count('Введите существующий номер'),2)
            saved=json.loads((root/'tasks.json').read_text())
            self.assertFalse(saved[0]['done']);self.assertTrue(saved[1]['done'])
            package=root/'task_lab';package.mkdir();(package/'__init__.py').touch()
            (root/'main.py').rename(package/'__main__.py')
            output=self.run_cli(root,['-m','task_lab'],'list\nexit\n')
            self.assertIn('2 <b>Тест</b> готово',output)
            for name in ['model.py','store.py','__main__.py','report.py']:
                shutil.copyfile(FIXTURES/name,package/name)
            output=self.run_cli(root,['-m','task_lab'],'list\ndone 0\nexit\n')
            self.assertIn('2 <b>Тест</b> готово',output)
            self.assertEqual(json.loads((root/'tasks.json').read_text()), saved)
            output=self.run_cli(root,['-m','task_lab.report'],'')
            self.assertIn('report/index.html',output)
            report=(root/'report/index.html').read_text()
            self.assertIn('&lt;b&gt;Тест&lt;/b&gt;',report);self.assertNotIn('<b>Тест</b>',report)
            (root/'tasks.json').unlink()
            self.run_cli(root,['-m','task_lab.report'],'')
            self.assertIn('Пока нет задач',(root/'report/index.html').read_text())
            (root/'tasks.json').write_text('broken')
            result=subprocess.run([sys.executable,'-m','task_lab'],input='exit\n',text=True,cwd=root,capture_output=True)
            self.assertNotEqual(result.returncode,0)
            self.assertEqual((root/'tasks.json').read_text(),'broken')
if __name__=='__main__':unittest.main()
