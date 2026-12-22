"""Устная репетиция по TICKETS.md с показом актуальных строк проекта."""
import random
import re
import sys
from pathlib import Path


def cards():
    text = Path('TICKETS.md').read_text()
    result = {}
    for block in re.split(r'<a id="q\d+"></a>', text)[1:]:
        title, links, question, _, plan = block.strip().split('\n\n', 4)
        number = int(title.split('.')[0][3:])
        filename, line = re.search(r'\x60([\w./-]+):(\d+)\x60', links).groups()
        location = Path(filename)
        assert location.parent in (Path('.'), Path('kube')) and location.is_file()
        code = location.read_text().splitlines()
        index = int(line)
        assert 0 < index <= len(code)
        snippet = '\n'.join(f'{"→" if n == index else " "} {n:3} {code[n-1]}'
                            for n in range(max(1,index-2), min(len(code),index+3)+1))
        answer = plan.split('</details>')[0].strip().replace('**','')
        assert 'На защите.' in answer
        result[number] = (title[3:],filename,snippet,question.strip('*'),answer)
    assert sorted(result)==list(range(1,61))
    return result


if __name__ == '__main__':
    bank = cards()
    if sys.argv[1:] == ['test']:
        print('Все 60 билетов связаны с доступными строками')
        sys.exit()
    queue = [int(x) for x in sys.argv[1:]] or random.sample(list(bank), 5)
    if not set(queue) <= bank.keys():
        sys.exit('Укажи номера от 1 до 60 через пробел')
    repeat = []
    for n in queue:
        title, filename, snippet, question, answer = bank[n]
        print('\n' + title)
        if input('Ответь за минуту. Enter — вопрос по строке, q — выйти. ') == 'q':
            break
        print(f'\n{filename}\n{snippet}\n\n{question}')
        input('Объясни строку и способ проверки. Enter — сверить. ')
        print('\n'+answer)
        if input('\nEnter — дальше, минус — повторить позже. ') == '-':
            repeat.append(n)
    if repeat:
        print('Повторить: ./stand drill', *repeat)
